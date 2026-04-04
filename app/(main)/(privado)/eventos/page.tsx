import TarjetaEvento from "@/componentes/tarjetas/TarjetaEvento";
import { Button } from "@/componentes/ui/button";
import { obtenerEventos } from "@/dal/DAL-Esquema";
import { auth } from "@clerk/nextjs/server";
import { CalendarPlus, CalendarRange } from "lucide-react";
import Link from "next/link";

const Eventos = async () => {
  const { userId, redirectToSignIn } = await auth();

  if (!userId) return redirectToSignIn();

  const eventos = await obtenerEventos(userId);

  return (
    <section className="flex flex-col items-center gap-16 animate-fade-in">
      {/* Page title and "New Event" button */}
      <div className="flex gap-4 items-baseline">
        <h1 className="text-4xl xl:text-5xl font-black mb-6">Eventos</h1>
        <Button
          className="bg-blue-500 hover:bg-blue-400 text-white py-6 hover:scale-110 duration-500 border-b-4 border-blue-700 hover:border-blue-500 rounded-2xl shadow-accent-foreground text-2xl font-black"
          asChild
        >
          <Link href="/eventos/nuevo">
            <CalendarPlus className="mr-4 size-7" /> Crear Evento
          </Link>
        </Button>
      </div>

      {/* Show event cards if any exist, otherwise show empty state */}
      {eventos.length > 0 ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 p-10">
          {eventos.map((evento) => (
            <TarjetaEvento key={evento.id} {...evento} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <CalendarRange className="size-16 mx-auto text-black" />
          No tienes eventos. Crea tu primer evento para iniciar.
          <Button
            className="bg-blue-500 hover:bg-blue-400 text-white py-6 hover:scale-110 duration-500 border-b-4 border-blue-700 hover:border-blue-500 rounded-2xl shadow-accent-foreground shadow-2xl text-2xl font-black"
            asChild
          >
            <Link href="/eventos/nuevo">
              <CalendarPlus className="mr-4 size-7" /> Nuevo Evento
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
};

export default Eventos;
