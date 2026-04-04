"use server";
import prisma from "@/lib/prisma";
import { fromZonedTime } from "date-fns-tz";
import { obtenerHorariosValidosPorCronograma } from "@/dal/DAL-Cronograma";
import { crearEventoCalendario } from "@/google/CalendarioGoogle";
import { auth } from "@clerk/nextjs/server";
import {
  AccionesEncuentrosEsquemaT,
  AccionesEncuentrosEsquema,
} from "@/prisma/generated/zod";

//Server action to create a meeting
export const crearEncuentros = async (
  datosFormulario: AccionesEncuentrosEsquemaT // Incoming data, inferred from the meetingActionSchema
) => {
  try {
    const { userId } = await auth();

    if (!userId) {
      throw new Error("Usuario no autenticado");
    }
    // Validate the incoming data against the schema
    const { success, data } =
      AccionesEncuentrosEsquema.safeParse(datosFormulario);

    // If validation fails, throw an error
    if (!success) {
      throw new Error("Datos Incorrectos.");
    }

    const evento = await prisma.eventos.findFirst({
      where: {
        clerkIdUsuario: data.clerkIdUsuario,
        estaActivo: true,
        id: data.eventoId,
      },
    });

    // If no matching event is found, throw an error
    if (!evento) {
      throw new Error("Evento no encontrado.");
    }

    // Interpret the start time as being in the user's timezone and convert it to a UTC Date
    const inicioEnZonaHoraria = fromZonedTime(
      data.inicioTiempo,
      data.zonaHoraria
    );

    // Check if the selected time is valid for the event's availability
    const validTimes = await obtenerHorariosValidosPorCronograma(
      [inicioEnZonaHoraria],
      evento
    );

    // If the selected time is not valid, throw an error
    if (validTimes.length === 0) {
      throw new Error("Selected time is not valid.");
    }

    // Create the Google Calendar event with all necessary details
    await crearEventoCalendario({
      ...data, // guest info, timezone, etc.
      inicioTiempo: inicioEnZonaHoraria, // adjusted to the right timezone
      duracionEnMinutos: evento.duracionEnMinutos, // use duration from the event
      nombreEvento: evento.nombre, // use event name from DB
    });
    return {
      clerkIdUsuario: data.clerkIdUsuario,
      eventoId: data.eventoId,
      inicioTiempo: data.inicioTiempo,
    };
  } catch (error: unknown) {
    // Log the error message (or handle it based on your need)
    if (error instanceof Error) {
      throw new Error(`Fallo al crear el encuentro: ${error.message}`);
    }
    throw new Error(`Fallo al crear el encuentro: ${String(error)}`);
  }
};
