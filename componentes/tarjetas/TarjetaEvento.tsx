import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { formatEventDescription } from "@/lib/formateadores";
import { Button } from "../ui/button";
import Link from "next/link";
import BotonCopiarEvento from "../BotonCopiarEvento";
import { EventoT } from "@/prisma/generated/zod";

// Type definition for event card props
type EventCardProps = EventoT & {
  clerkIdUsuario: string;
};

// Component to display a single event card
const TarjetaEvento = ({
  id,
  estaActivo,
  nombre,
  descripcion,
  duracionEnMinutos,
  clerkIdUsuario,
}: EventCardProps) => {
  return (
    <Card
      className={cn(
        "flex flex-col border-4 border-blue-500/10 shadow-2xl transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110",
        !estaActivo && " bg-accent border-accent"
      )}
    >
      {/* Card header with title and formatted duration */}
      <CardHeader className={cn(!estaActivo && "opacity-50")}>
        <CardTitle>{nombre}</CardTitle>
        <CardDescription>
          {formatEventDescription(duracionEnMinutos)}
        </CardDescription>
      </CardHeader>

      {/* Show event description if available */}
      {descripcion != null && (
        <CardContent className={cn(!estaActivo && "opacity-50")}>
          {descripcion}
        </CardContent>
      )}

      {/* Card footer with copy and edit buttons */}
      <CardFooter className="flex justify-end gap-2 mt-auto">
        {/* Show copy button only if event is active */}
        {estaActivo && (
          <BotonCopiarEvento
            variant="outline"
            eventId={id}
            clerkUserId={clerkIdUsuario}
          />
        )}
        {/* Edit event button */}
        <Button
          className="cursor-pointer hover:scale-105 bg-blue-400 hover:bg-blue-600"
          asChild
        >
          <Link href={`/eventos/${id}/editar`}>Edit</Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TarjetaEvento;
