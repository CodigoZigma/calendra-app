// This code defines a **Next.js server component** that displays a success page after a user books an event. It takes in URL parameters (`clerkUserId` and `eventId`) and a query parameter (`startTime`), then queries the database for a matching active event. If no event is found, it shows a 404 page. Otherwise, it fetches the user's details from Clerk, formats the provided `startTime` into a readable format, and displays a confirmation message indicating the event name, the user's full name, and the scheduled time. It also informs the user that an email confirmation will be sent, signaling that the booking was successful.

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/componentes/ui/card";
import { formatDateTime } from "@/lib/formateadores";
import { obtenerEvento } from "@/dal/DAL-Esquema";
import { clerkClient } from "@clerk/nextjs/server";
import { AlertTriangle } from "lucide-react";

// The default async function to render the success page
export default async function SuccessPage({
  params,
  searchParams,
}: {
  // Define expected route parameters and search parameters
  params: Promise<{ clerkIdusuario: string; eventoId: string }>;
  searchParams: Promise<{ inicioTiempo: string }>;
}) {
  const { clerkIdusuario, eventoId } = await params;
  const { inicioTiempo } = await searchParams;
  // Query the database to find the specific active event that matches the user and event ID
  const evento = await obtenerEvento(clerkIdusuario, eventoId);
  // If event doesn't exist, show a 404 page
  if (!evento)
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md flex items-center gap-2 text-sm max-w-md mx-auto mt-6">
        <AlertTriangle className="w-5 h-5" />
        <span>Este evento ya no existe.</span>
      </div>
    );

  // Fetch the user details from Clerk based on the user ID
  const client = await clerkClient();
  const usuarioCalendario = await client.users.getUser(clerkIdusuario);

  // Convert the received start time string to a JavaScript Date object
  const fechaInicioTiempo = new Date(inicioTiempo);

  // Render the success message with event and user details
  return (
    <Card className="max-w-xl mx-auto border-8 border-blue-200 shadow-2xl shadow-accent-foreground">
      <CardHeader>
        <CardTitle>
          ✅Exitosamente agendado el {evento.nombre} con{" "}
          {usuarioCalendario.fullName}
        </CardTitle>
        {/* Format and display the booking date/time */}
        <CardDescription>{formatDateTime(fechaInicioTiempo)}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Inform the user that a confirmation email is on its way */}
        Recibiras un correo de confirmación. Puedes cerrar exitosamente esta
        página.
      </CardContent>
    </Card>
  );
}
