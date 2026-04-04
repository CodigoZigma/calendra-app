import { z } from "zod";
import { timeToFloat } from "@/lib/utils";
import { startOfDay } from "date-fns";
import { DIAS_DE_LA_SEMANA } from "@/constantes";
/////////////////////////////////////////
// HELPER FUNCTIONS
/////////////////////////////////////////

/////////////////////////////////////////
// ENUMS
/////////////////////////////////////////

export const TransactionIsolationLevelSchema = z.enum([
  "ReadUncommitted",
  "ReadCommitted",
  "RepeatableRead",
  "Serializable",
]);

export const EventosScalarFieldEnumSchema = z.enum([
  "id",
  "nombre",
  "descripcion",
  "duracionEnMinutos",
  "clerkIdUsuario",
  "estaActivo",
  "creadoEn",
  "actualizadoEn",
]);

export const HorarioScalarFieldEnumSchema = z.enum([
  "id",
  "zonaHoraria",
  "clerkIdUsuario",
  "creadoEn",
  "actualizadoEn",
]);

export const HorarioDisponibleScalarFieldEnumSchema = z.enum([
  "id",
  "horarioId",
  "inicioTiempo",
  "finTiempo",
  "dia",
]);

export const SortOrderSchema = z.enum(["asc", "desc"]);

export const QueryModeSchema = z.enum(["default", "insensitive"]);

export const NullsOrderSchema = z.enum(["first", "last"]);

export const DiaSchema = z.enum([
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
  "domingo",
]);

export type DiaType = `${z.infer<typeof DiaSchema>}`;

/////////////////////////////////////////
// MODELS
/////////////////////////////////////////

/////////////////////////////////////////
// EVENTOS SCHEMA
/////////////////////////////////////////

export const EventosSchema = z.object({
  id: z.uuid(),
  nombre: z.string().min(1, { message: "Requerido" }),
  descripcion: z.string().nullish(),
  duracionEnMinutos: z //.coerce daña el tipo de dato
    .number()
    .int()
    .positive({ message: "La duración debe ser mayor que cero" })
    .max(720, {
      message: "La duración debe ser menor a 12 horas (720 minutos)",
    }),
  // omitted: clerkIdUsuario: z.string(),
  estaActivo: z.boolean(),
  // omitted: creadoEn: z.date(),
  // omitted: actualizadoEn: z.date(),
});

export const EventosInputSchema = EventosSchema.omit({
  id: true,
});

export type EventoT = z.infer<typeof EventosSchema>;
export type EventoInputT = Omit<EventoT, "id">;
export type EventoPublicoT = Omit<EventoT, "estaActivo"> & { estaActivo: true };
/////////////////////////////////////////
// HORARIO SCHEMA
/////////////////////////////////////////

export const HorarioSchema = z.object({
  id: z.uuid(),
  zonaHoraria: z.string(),
  clerkIdUsuario: z.string(),
  creadoEn: z.date(),
  actualizadoEn: z.date(),
});

export type Horario = z.infer<typeof HorarioSchema>;

/////////////////////////////////////////
// HORARIO DISPONIBLE SCHEMA
/////////////////////////////////////////

export const HorarioDisponibleSchema = z.object({
  dia: DiaSchema,
  id: z.uuid(),
  horarioId: z.uuid(),
  inicioTiempo: z.string(),
  finTiempo: z.string(),
});

export type HorarioDisponibleT = z.infer<typeof HorarioDisponibleSchema>;

export const HorarioDisponibleInputSchema = HorarioDisponibleSchema.omit({
  id: true,
  horarioId: true,
});

export type HorarioDisponibleInputT = z.infer<
  typeof HorarioDisponibleInputSchema
>;

export const CronogramaEsquema = z.object({
  zonaHoraria: z.string().min(1, "Requerido"), // The timezone must be a string and cannot be empty
  horariosDisponibles: z // The 'availabilities' field is an array
    .array(
      // The array contains objects with specific properties
      z.object({
        dia: z.enum(DIAS_DE_LA_SEMANA), // 'dayOfWeek' must be one of the days from the DAYS_OF_WEEK_IN_ORDER array
        inicioTiempo: z // 'startTime' must be a string that matches the HH:MM format (24-hour time)
          .string()
          .regex(
            /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, // Regex pattern to match the time format
            "La hora debe estar en el formato HH:MM" // Custom error message if the time doesn't match the pattern

            // ✅ Valid Examples:
            // 00:00

            // 09:15

            // 14:30

            // 23:59

            // ❌ Invalid Examples:
            // 9:15 (hour must be two digits)

            // 24:00 (24 is not valid in 24-hour format)

            // 12:60 (minutes can't be 60)

            // 03:5 (minutes must be two digits)
          ),
        finTiempo: z // 'endTime' follows the same validation as 'startTime'
          .string()
          .regex(
            /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, // Regex pattern to match the time format
            "La hora debe estar en el formato HH:MM" // Custom error message
          ),
      })
    )

    //This ensures users can’t submit overlapping or backward time ranges — like 2:00–1:00pm, or two blocks on the same day that conflict.
    .superRefine((horariosDisponibles, ctx) => {
      // Custom refinement function to add additional validation
      horariosDisponibles.forEach((horariosDisponible, index) => {
        // Loop through each availability in the array
        const overlaps = horariosDisponibles.some((a, i) => {
          // Check if there are any time overlaps with other availabilities
          return (
            i !== index && // Ensure it's not comparing the same item to itself
            // In other words, both i and index refer to the same item in the availabilities array. We don't want to compare an item with itself when checking for overlaps, because any time range will always "overlap" with itself — which would cause a false positive.
            a.dia === horariosDisponible.dia && // Check if it's the same day of the week
            // If a.dayOfWeek === availability.dayOfWeek is true, it means that the two availability entries being compared are for the same day of the week—for example, both are on Monday.
            // This is important because we're only concerned with overlapping times on the same day. If they're on different days (like Monday and Tuesday), it doesn't matter if their times overlap.
            //that’s the whole purpose of this check.
            // The idea is: when a user adds or edits their availability (like “Monday from 9:00 to 11:00”), we want to make sure they're not accidentally creating another overlapping slot on the same day (like “Monday from 10:30 to 12:00”).
            timeToFloat(a.inicioTiempo) <
              timeToFloat(horariosDisponible.finTiempo) && // Check if the start time of one is before the end time of another
            timeToFloat(a.finTiempo) >
              timeToFloat(horariosDisponible.inicioTiempo) // Check if the end time of one is after the start time of another
          );
        });
        //The some() function here is being used to check if any availability in the list overlaps with the one currently being edited (at index)
        // some() loops through the availabilities array.
        // For each availability a, it checks:
        // It's not the same item (avoids comparing with itself).
        // It's on the same day.
        // The time ranges overlap.
        // If any availability passes all these checks, some() returns true.

        if (overlaps) {
          // If there is an overlap, add a validation issue
          ctx.addIssue({
            code: "custom", // Custom validation error code
            message: "El horario disponible se sobrepone a otro", // Custom error message
            path: [index, "inicioTiempo"], // ⬅️ This attaches error to startTime field
          });
        }

        if (
          timeToFloat(horariosDisponible.inicioTiempo) >=
          timeToFloat(horariosDisponible.finTiempo) // Check if start time is greater than or equal to end time
        ) {
          ctx.addIssue({
            code: "custom", // Custom validation error code
            message: "La hora final debe ser mayor a la hora inicial", // Custom error message
            path: [index, "finTiempo"], // ⬅️ This attaches error to endTime field
          });
        }
      });
    }),
});

export type CronogramaEsquemaT = z.infer<typeof CronogramaEsquema>;

const EncuentrosEsquema = z.object({
  // 'startTime' must be a valid date and can't be in the past
  inicioTiempo: z.date().min(new Date()),

  // 'guestEmail' must be a valid email and is required
  emailInvitado: z.email().min(1, "Requerido."),

  // 'guestName' must be a non-empty string
  nombreInvitado: z.string().min(1, "Requerido."),

  // 'guestNotes' is optional
  notasInvitado: z.string().optional(),

  // 'timezone' must be a non-empty string (e.g., "UTC", "America/New_York", etc.)
  zonaHoraria: z.string().min(1, "Requerido."),
});

// Schema for validating the meeting form input
export const EncuentrosEsquemaFormulario = EncuentrosEsquema.extend({
  // 'date' must be a valid date and must be today or later
  fecha: z
    .date()
    .min(startOfDay(new Date()), "Debe ser hoy o una fecha futura."),
});
// Combine it with the shared base schema fields

// Schema for handling a meeting action, like saving it to the database
export const AccionesEncuentrosEsquema = EncuentrosEsquema.extend({
  // 'eventId' is required and must be a non-empty string
  eventoId: z.string().min(1, "Required"),

  // 'clerkUserId' is required and must be a non-empty string
  clerkIdUsuario: z.string().min(1, "Required"),
});
// Combine with the base schema to include time, guest info, and timezone

export type EncuentrosEsquemaFormularioT = z.infer<
  typeof EncuentrosEsquemaFormulario
>;

export type EncuentrosEsquemaT = z.infer<typeof EncuentrosEsquema>;
export type AccionesEncuentrosEsquemaT = z.infer<
  typeof AccionesEncuentrosEsquema
>;
