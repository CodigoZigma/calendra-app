import { obtenerEvento } from "@/dal/DAL-Esquema";
import { AlertTriangle } from "lucide-react";
import {
  addYears,
  eachMinuteOfInterval,
  endOfDay,
  roundToNearestMinutes,
} from "date-fns";
import { obtenerHorariosValidosPorCronograma } from "@/dal/DAL-Cronograma";
import SinEspaciosAgenda from "@/componentes/SinEspaciosAgenda";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/componentes/ui/card";
import { clerkClient } from "@clerk/nextjs/server";
import FormularioEnncuentro from "@/componentes/formularios/FormularioEncuentros";

export default async function BookingPage({
  params,
}: {
  params: Promise<{ clerkUserId: string; eventId: string }>;
}) {
  const { clerkUserId, eventId } = await params;

  // Fetch the event details from the database using the provided user and event IDs
  const evento = await obtenerEvento(clerkUserId, eventId);
  // If event doesn't exist, show a 404 page
  if (!evento)
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md flex items-center gap-2 text-sm max-w-md mx-auto mt-6">
        <AlertTriangle className="w-5 h-5" />
        <span>Este evento ya no existe.</span>
      </div>
    );

  // Get the full user object from Clerk
  const client = await clerkClient();
  const calendarioUsuario = await client.users.getUser(clerkUserId);

  // Define a date range from now (rounded up to the nearest 15 minutes) to 1 year later
  const startDate = roundToNearestMinutes(new Date(), {
    nearestTo: 15,
    roundingMethod: "ceil",
  });

  const endDate = endOfDay(addYears(startDate, 1)); // Set range to 1 year ahead

  // Generate valid available time slots for the event using the custom scheduler logic
  const tiemposValidos = await obtenerHorariosValidosPorCronograma(
    eachMinuteOfInterval({ start: startDate, end: endDate }, { step: 15 }),
    evento
  );

  // If no valid time slots are available, show a message and an option to pick another event
  if (tiemposValidos.length === 0) {
    return (
      <SinEspaciosAgenda
        evento={evento}
        calendarioUsuario={calendarioUsuario}
      />
    );
  }

  // Render the booking form with the list of valid available times
  return (
    <Card className="max-w-4xl mx-auto border-8 border-blue-200 shadow-2xl shadow-accent-foreground">
      <CardHeader>
        <CardTitle>
          Agenda {evento.nombre} con {calendarioUsuario.fullName}
        </CardTitle>
        {evento.descripcion && (
          <CardDescription>{evento.descripcion}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <FormularioEnncuentro
          tiemposValidos={tiemposValidos}
          eventoId={evento.id}
          clerkIdUsuario={clerkUserId}
        />
      </CardContent>
    </Card>
  );
}
