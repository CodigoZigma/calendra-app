import { obtenerEventosPublicos } from "@/dal/DAL-Esquema";
import { EventoPublicoT } from "@/prisma/generated/zod";
import { useUser } from "@clerk/nextjs";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Cargando } from "@/componentes/Cargando";
import { Copy, Eye } from "lucide-react";
import { Button } from "@/componentes/ui/button";
import TarjetaEventoPublico from "@/componentes/tarjetas/TarjetaEventoPublico";

type PerfilPublicoProps = {
  userId: string; // The user ID for the profile
  fullName: string | null; // User's full name
};

const PerfilPublico = ({ userId, fullName }: PerfilPublicoProps) => {
  // State to store events and loading state
  const [eventos, setEventos] = useState<EventoPublicoT[] | null>(null);
  const { user } = useUser();

  const copiarURLPerfil = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/programador/${userId}`
      );
      toast("¡URL del perfil copiada!");
    } catch (error) {
      console.error("Fallo al copiar la URL:", error);
    }
  };

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const eventosPublicos = await obtenerEventosPublicos(userId); // Call the action to get public events
        setEventos(eventosPublicos); // Set the events state
      } catch (error) {
        console.error("Error al obtener los eventos públicos:", error);
        setEventos([]); // Optionally, set an empty array in case of an error
      }
    };

    fetchEvents(); // Fetch events on component mount
  }, [userId]); // Only refetch events when userId changes

  // Render loading component if events are not yet fetched
  if (eventos === null) {
    return (
      <div className="max-w-5xl mx-auto text-center">
        <Cargando />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-5">
      {user?.id === userId && (
        // Info message with Eye icon (for profile owner only)
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 font-bold">
          <Eye className="w-4 h-4" />
          <p>Así es como las personas verán tu perfil público</p>
        </div>
      )}

      {/* Display user's name */}
      <div className="text-4xl md:text-5xl font-black mb-4 text-center">
        {fullName}
      </div>

      {/* Copy Public Profile URL Button */}
      {user?.id === userId && (
        <div className="flex justify-center mb-6">
          <Button
            className="cursor-pointer"
            variant={"outline"}
            onClick={copiarURLPerfil}
          >
            <Copy className="size-4" />
            Copiar URL del perfil público
          </Button>
        </div>
      )}

      {/* Welcome message */}
      <div className="text-muted-foreground mb-6 max-w-sm mx-auto text-center">
        <p className="font-bold text-2xl">¡Tiempo de vernos!🧑‍🤝‍🧑</p>
        <br /> Elige un evento y hagamoslo oficial agendando un tiempo.
      </div>

      {/* Grid of public event cards */}
      {eventos.length === 0 ? (
        <div className="text-center text-muted-foreground">
          No hay eventos públicos disponibles en este momento.
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
          {eventos.map((evento) => (
            // Render a card for each event
            <TarjetaEventoPublico
              key={evento.id}
              clerkIdUsuario={userId}
              {...evento}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PerfilPublico;
