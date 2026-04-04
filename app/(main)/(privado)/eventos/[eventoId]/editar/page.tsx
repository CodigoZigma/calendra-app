import FormularioEventos from "@/componentes/formularios/FormularioEventos";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/componentes/ui/card";
import { obtenerEvento } from "@/dal/DAL-Esquema";
import { EventoT } from "@/prisma/generated/zod";
import { auth } from "@clerk/nextjs/server";

// The default exported async function for the EditEventPage
const EditarEvento = async ({
  params, // Extracting the eventId from the URL params
}: {
  params: Promise<{ eventoId: string }>;
}) => {
  // Get the current authenticated user and handle the redirect if the user is not logged in
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn(); // If no userId, redirect to sign-in

  const { eventoId } = await params;
  // Fetch the event from the database using the eventId and the logged-in user's ID
  const evento: EventoT | undefined = await obtenerEvento(userId, eventoId);

  if (!evento) return <h1>Evento no encontrado</h1>;

  // Render the page with a card layout, displaying the "Edit Event" form
  return (
    <Card className="max-w-md mx-auto border-4 border-blue-100 shadow-2xl shadow-accent-foreground">
      <CardHeader>
        <CardTitle>Editar Evento</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Render the EventForm with the event details, passing the event data as props */}
        <FormularioEventos
          evento={{ ...evento, descripcion: evento.descripcion || undefined }} // If description is null, pass undefined
        />
      </CardContent>
    </Card>
  );
};

export default EditarEvento;
