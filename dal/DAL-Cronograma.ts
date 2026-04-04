"use server";
import { fromZonedTime } from "date-fns-tz";
import { getCalendarEventTimes } from "@/google/CalendarioGoogle";

import {
  addMinutes,
  areIntervalsOverlapping,
  isFriday,
  isMonday,
  isSaturday,
  isSunday,
  isThursday,
  isTuesday,
  isWednesday,
  isWithinInterval,
  setHours,
  setMinutes,
} from "date-fns";
import { DIAS_DE_LA_SEMANA } from "@/constantes";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  CronogramaEsquema,
  CronogramaEsquemaT,
  HorarioDisponibleInputT,
} from "@/prisma/generated/zod";

const CronogramaDTO = (cronograma: CronogramaEsquemaT) => {
  return {
    zonaHoraria: cronograma.zonaHoraria,
    horariosDisponibles: cronograma.horariosDisponibles.map(
      (disponibilidad) => ({
        dia: disponibilidad.dia,
        inicioTiempo: disponibilidad.inicioTiempo,
        finTiempo: disponibilidad.finTiempo,
      })
    ),
  };
};

export const obtenerCronograma = async (clerkIdUsuario: string) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Usuario no autenticado");
  }

  try {
    const cronograma = await prisma.horario.findFirst({
      where: { clerkIdUsuario },
      include: {
        horariosDisponibles: true, // Include all related available time slots
      },
    });

    return cronograma ? CronogramaDTO(cronograma as CronogramaEsquemaT) : null; // Return the formatted schedule or null if not found
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Fallo al obtener el cronograma: ${error.message}`);
    }
    throw new Error(`Fallo al obtener el cronograma: ${String(error)}`);
  }
};

export const guardarCronograma = async (
  datosFormulario: CronogramaEsquemaT // Accepts unvalidated form data
) => {
  try {
    const { userId } = await auth();

    if (!userId) {
      throw new Error("Usuario no autenticado");
    }

    // Validate the incoming data against the schedule schema
    const { success, data } = CronogramaEsquema.safeParse(datosFormulario);

    // If validation fails or no user is authenticated, throw an error
    if (!success) {
      throw new Error("Datos del cronograma inválidos.");
    }

    // Destructure availabilities and the rest of the schedule data
    const { horariosDisponibles, ...datos } = data;

    console.log("Saving schedule data:", datos, horariosDisponibles);
    const cronograma = await prisma.horario.upsert({
      where: { clerkIdUsuario: userId },
      create: {
        ...datos,
        clerkIdUsuario: userId,
      },
      update: {
        ...datos,
      },
    });

    if (!cronograma) {
      throw new Error("El usuario no pudo crear o actualizar el cronograma.");
    }

    //const borrarHorariosDisponibles =
    await prisma.horarioDisponible.deleteMany({
      where: { horarioId: cronograma.id },
    });

    // if (!borrarHorariosDisponibles) {
    //   throw new Error("No se pudieron eliminar los horarios disponibles.");
    // }

    if (horariosDisponibles.length > 0) {
      const disponibilidades = horariosDisponibles.map((horario) => ({
        ...horario,
        horarioId: cronograma.id,
      }));

      const horarios = await prisma.horarioDisponible.createMany({
        data: disponibilidades,
        skipDuplicates: true, // Skip duplicates if any
      });

      if (!horarios) {
        throw new Error("No se pudieron guardar los horarios disponibles.");
      }
    }

    revalidatePath("/cronogramas");
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Fallo al crear el cronograma: ${error.message}`);
    }
    throw new Error(`Fallo al crear el cronograma: ${String(error)}`);
  }
};

const obtenerHorariosDisponibles = (
  horariosDisponiblesAgrupados: Partial<
    Record<(typeof DIAS_DE_LA_SEMANA)[number], HorarioDisponibleInputT[]>
  >,
  fecha: Date,
  zonaHoraria: string
): { inicio: Date; fin: Date }[] => {
  // Determine the day of the week based on the given date
  const diaDeLaSemana = (() => {
    if (isMonday(fecha)) return DIAS_DE_LA_SEMANA[0];
    if (isTuesday(fecha)) return DIAS_DE_LA_SEMANA[1];
    if (isWednesday(fecha)) return DIAS_DE_LA_SEMANA[2];
    if (isThursday(fecha)) return DIAS_DE_LA_SEMANA[3];
    if (isFriday(fecha)) return DIAS_DE_LA_SEMANA[4];
    if (isSaturday(fecha)) return DIAS_DE_LA_SEMANA[5];
    if (isSunday(fecha)) return DIAS_DE_LA_SEMANA[6];
    return null; // If the date doesn't match any day (highly unlikely), return null
  })();

  // If day of the week is not determined, return an empty array
  if (!diaDeLaSemana) return [];

  // Get the availabilities for the determined day
  const diasDisponibles = horariosDisponiblesAgrupados[diaDeLaSemana];

  // If there are no availabilities for that day, return an empty array
  if (!diasDisponibles) return [];

  // Map each availability time range to a { start: Date, end: Date } object adjusted to the user's timezone
  return diasDisponibles.map(({ inicioTiempo, finTiempo }) => {
    // Parse startTime (e.g., "09:30") into hours and minutes
    const [startHour, startMinute] = inicioTiempo.split(":").map(Number);
    // Parse endTime (e.g., "17:00") into hours and minutes
    const [endHour, endMinute] = finTiempo.split(":").map(Number);

    // Create a start Date object set to the correct hour and minute, then convert it to the given timezone
    const inicio = fromZonedTime(
      setMinutes(setHours(fecha, startHour), startMinute),
      zonaHoraria
    );

    // Create an end Date object set to the correct hour and minute, then convert it to the given timezone
    const fin = fromZonedTime(
      setMinutes(setHours(fecha, endHour), endMinute),
      zonaHoraria
    );

    // Return the availability interval
    return { inicio, fin };
  });
};

export const obtenerHorariosValidosPorCronograma = async (
  timesInOrder: Date[], // All possible time slots to check
  event: { clerkIdUsuario: string; duracionEnMinutos: number } // Event-specific data
): Promise<Date[]> => {
  const { clerkIdUsuario: userId, duracionEnMinutos: duracionEnMinutos } =
    event;

  // Define the start and end of the overall range to check
  const start = timesInOrder[0];
  const end = timesInOrder.at(-1);

  // If start or end is missing, there are no times to check
  if (!start || !end) return [];

  // Fetch the user's saved schedule along with their availabilities
  const cronograma = await obtenerCronograma(userId);

  // If no schedule is found, return an empty list (user has no availabilities)
  if (cronograma == null) return [];

  // Group availabilities by day of the week (e.g., Monday, Tuesday)
  const horariosDisponiblesAgrupados = Object.groupBy(
    cronograma.horariosDisponibles,
    (a) => a.dia
  );

  // Fetch all existing Google Calendar events between start and end
  const eventTimes = await getCalendarEventTimes(userId, {
    start,
    end,
  });

  // Filter and return only valid time slots based on availability and conflicts
  return timesInOrder.filter((intervalDate) => {
    // Get the user's availabilities for the specific day, adjusted to their timezone
    const horariosDisponibles = obtenerHorariosDisponibles(
      horariosDisponiblesAgrupados,
      intervalDate,
      cronograma.zonaHoraria
    );

    // Define the time range for a potential event starting at this interval
    const eventInterval = {
      start: intervalDate, // Proposed start time
      end: addMinutes(intervalDate, duracionEnMinutos), // Proposed end time (start + duration)
    };

    // Keep only the time slots that satisfy two conditions:
    return (
      // 1. This time slot does not overlap with any existing calendar events
      eventTimes.every((eventTime) => {
        return !areIntervalsOverlapping(eventTime, eventInterval);
      }) &&
      // 2. The entire proposed event fits within at least one availability window
      horariosDisponibles
        .map((horario) => ({ start: horario.inicio, end: horario.fin }))
        .some((disponibilidad) => {
          return (
            isWithinInterval(eventInterval.start, disponibilidad) && // Start is inside availability
            isWithinInterval(eventInterval.end, disponibilidad) // End is inside availability
          );
        })
    );
  });
};
