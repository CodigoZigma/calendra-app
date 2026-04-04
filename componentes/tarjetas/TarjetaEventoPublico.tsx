import { formatEventDescription } from "@/lib/formateadores";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/componentes/ui/card";
import Link from "next/link";
import { Button } from "@/componentes/ui/button";

// Type definition for event card props
type TarjetaEventoPublicoProps = {
  id: string;
  nombre: string;
  clerkIdUsuario: string;
  descripcion?: string | null | undefined;
  duracionEnMinutos: number;
};

// Component to display a single event card
const TarjetaEventoPublico = ({
  id,
  nombre,
  descripcion,
  clerkIdUsuario,
  duracionEnMinutos,
}: TarjetaEventoPublicoProps) => {
  return (
    <Card className="flex flex-col border-4 border-blue-500/10 shadow-2xl transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110">
      <CardHeader>
        {/* Card title and description */}
        <CardTitle>{nombre}</CardTitle>
        <CardDescription>
          {formatEventDescription(duracionEnMinutos)}{" "}
          {/* Format and display event duration */}
        </CardDescription>
      </CardHeader>
      {/* Render event description if available */}
      {descripcion && <CardContent>{descripcion}</CardContent>}
      <CardFooter className="flex justify-end gap-2 mt-auto">
        {/* Select button that links to the booking page for the specific event */}
        <Button
          className="cursor-pointer hover:scale-105 bg-blue-400 hover:bg-blue-600"
          asChild
        >
          <Link href={`/programador/${clerkIdUsuario}/${id}`}>Select</Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TarjetaEventoPublico;
