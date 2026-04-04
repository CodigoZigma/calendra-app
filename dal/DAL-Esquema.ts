"use server";
import prisma from "@/lib/prisma";
import {
  EventoInputT,
  EventoPublicoT,
  EventosInputSchema,
  EventosSchema,
  EventoT,
} from "@/prisma/generated/zod";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const EventoDTO = (usuario: EventoT & { clerkIdUsuario: string }) => {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    descripcion: usuario.descripcion,
    duracionEnMinutos: usuario.duracionEnMinutos,
    estaActivo: usuario.estaActivo,
    clerkIdUsuario: usuario.clerkIdUsuario,
  };
};

export const crearEvento = async (datos: EventoInputT | FormData) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Usuario no autenticado.");
  }

  const { success, data } = EventosInputSchema.safeParse(datos);
  //console.log("Datos recibidos en crearEvento:", error);

  if (!success) {
    throw new Error("Datos de evento inválidos.");
  }

  try {
    const evento = await prisma.eventos.create({
      data: {
        ...data,
        clerkIdUsuario: userId,
      },
    });
    if (!evento) {
      throw new Error("El usuario pudo crear el evento.");
    }
    revalidatePath("/eventos");
    return EventoDTO(evento);
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Fallo al crear el Evento: ${error.message}`);
    }
    throw new Error(`Fallo al crear el evento: ${String(error)}`);
  }
};

export const actualizarEvento = async (datos: EventoT | FormData) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Usuario no autenticado.");
  }

  const { success, data } = EventosSchema.safeParse(datos);

  if (!success) {
    throw new Error("Datos de evento inválidos.");
  }

  try {
    const evento = await prisma.eventos.update({
      where: { id: data.id, clerkIdUsuario: userId },
      data: {
        ...data,
        clerkIdUsuario: userId,
      },
    });

    // If no event was updated (either not found or not owned by the user), throw an error
    if (!evento) {
      throw new Error(
        "Evento no encontrado o el usuario no está autorizado para actualizar este evento."
      );
    }
    revalidatePath("/eventos");
    return EventoDTO(evento);
  } catch (error: unknown) {
    // If any error occurs, throw a new error with a readable message
    if (error instanceof Error) {
      throw new Error(`Fallo al actualizar el usuario ${error.message}`);
    }
    throw new Error(`Fallo al actualizar el usuario ${String(error)}`);
  }
};

export const borrarEvento = async (id: string) => {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Usuario no autenticado.");
  }

  try {
    const evento = await prisma.eventos.delete({
      where: { id: id, clerkIdUsuario: userId },
    });
    if (!evento) {
      throw new Error(
        "Evento no encontrado o el usuario no está autorizado para eliminar este evento."
      );
    }
    revalidatePath("/eventos");
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Fallo al eliminar el usuario: ${error.message}`);
    }
    throw new Error(`Fallo al eliminar el usuario: ${String(error)}`);
  }
};

export const obtenerEvento = async (
  clerkIdUsuario: string,
  eventoId: string
) => {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Usuario no autenticado.");
  }

  try {
    const evento = await prisma.eventos.findUnique({
      where: { clerkIdUsuario: clerkIdUsuario, id: eventoId },
    });

    return evento ? EventoDTO(evento) : undefined;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Fallo al obtener el evento: ${error.message}`);
    }
    throw new Error(`Fallo al obtener el evento: ${String(error)}`);
  }
};

// Async function to fetch all events (active and inactive) for a specific user
export const obtenerEventos = async (clerkIdUsuario: string) => {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Usuario no autenticado.");
  }
  try {
    const eventos = await prisma.eventos.findMany({
      where: { clerkIdUsuario: clerkIdUsuario },
      orderBy: { nombre: "asc" }, // Order by name in ascending order
    });
    return eventos.map((evento) => EventoDTO(evento));
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Fallo al obtener los eventos: ${error.message}`);
    }
    throw new Error(`Fallo al obtener los eventos: ${String(error)}`);
  }
};

export const obtenerEventosPublicos = async (clerkIdUsuario: string) => {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Usuario no autenticado.");
  }
  try {
    const eventos = await prisma.eventos.findMany({
      where: { clerkIdUsuario: clerkIdUsuario, estaActivo: true }, // Only fetch active events
      orderBy: { nombre: "asc" }, // Order by name in ascending order
    });

    return eventos.map((evento) => EventoDTO(evento)) as EventoPublicoT[];
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(
        `Fallo al obtener los eventos públicos: ${error.message}`
      );
    }
    throw new Error(`Fallo al obtener los eventos públicos: ${String(error)}`);
  }
};
