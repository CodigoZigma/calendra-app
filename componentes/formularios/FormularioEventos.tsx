"use client";
import {
  EventoInputT,
  EventosInputSchema,
  EventoT,
} from "@/prisma/generated/zod/index";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/componentes/ui/form";
import { Input } from "@/componentes/ui/input";
import { Textarea } from "@/componentes/ui/textarea";
import { Switch } from "@/componentes/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/componentes/ui/alert-dialog";
import { Button } from "../ui/button";
import { useTransition } from "react";
import Link from "next/link";
import { actualizarEvento, crearEvento, borrarEvento } from "@/dal/DAL-Esquema";
import { useRouter } from "next/navigation";

// Constantes de textos en español
const TEXTO_ERROR_ACTUALIZAR =
  "Ocurrió un error mientras se actualizaba el evento";
const TEXTO_ERROR_CREAR = "Ocurrió un error mientras se creaba el evento";
const TEXTO_ERROR_BORRAR = "Ocurrió un error mientras se borraba el evento:";
const TEXTO_NOMBRE_EVENTO = "Nombre del Evento";
const TEXTO_DESCRIPCION_NOMBRE_EVENTO =
  " El nombre que verán los usuarios al reservar";
const TEXTO_DESCRIPCION_EVENTO = "Descripción";
const TEXTO_DESCRIPCION_OPCIONAL = "Descripción opcional del evento";
const TEXTO_DURACION = "Duración";
const TEXTO_DURACION_MINUTOS = "En minutos";
const TEXTO_ACTIVO = "Activo";
const TEXTO_EVENTO_INACTIVO =
  "Los eventos inactivos no serán visibles para reservar";
const TEXTO_ELIMINAR = "Eliminar";
const TEXTO_CANCELAR = "Cancelar";
const TEXTO_GUARDAR = "Guardar";
const TEXTO_CONFIRMAR_ELIMINAR = "¿Estás seguro?";
const TEXTO_ADVERTENCIA_ELIMINAR =
  "Esta acción no se puede deshacer. Esto eliminará permanentemente este evento.";

// Marks this as a Client Component in Next.js

// Component to handle creating/editing/deleting an event
const FormularioEventos = ({ evento }: { evento?: EventoT }) => {
  const [isDeletePending, startDeleteTransition] = useTransition();
  const router = useRouter();

  const form = useForm<EventoInputT | EventoT>({
    resolver: zodResolver(EventosInputSchema),
    defaultValues: evento
      ? { ...evento }
      : {
          estaActivo: true,
          duracionEnMinutos: 30,
          descripcion: "",
          nombre: "",
        },
  });

  //Handle form submission
  async function onSubmit(datosFormulario: EventoInputT | FormData) {
    try {
      if (evento) {
        await actualizarEvento({
          ...(datosFormulario as EventoT | FormData),
          id: evento.id,
        });
      } else {
        await crearEvento(datosFormulario as EventoInputT | FormData);
      }
      router.push("/eventos");
    } catch (error: unknown) {
      // Handle any error that occurs during the action (e.g., network error)
      form.setError("root", {
        message: `${evento ? TEXTO_ERROR_ACTUALIZAR : TEXTO_ERROR_CREAR} ${
          error instanceof Error ? error.message : String(error)
        }`,
      });
    }
  }

  const eliminarEvento = async (id: string) => {
    try {
      // Attempt to delete the event by its ID
      await borrarEvento(id);
      router.push("/eventos");
    } catch (error: unknown) {
      // If something goes wrong, show an error at the root level of the form
      form.setError("root", {
        message: `${TEXTO_ERROR_BORRAR} ${
          error instanceof Error ? error.message : String(error)
        }`,
      });
    }
  };

  //const evento = event ? actualizarEvento.bind(null, event.id) : crearEvento;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        //action={onSubmit}
        className="flex gap-6 flex-col"
      >
        {/* Show root error if any */}
        {form.formState.errors.root && (
          <div className="text-destructive text-sm">
            {form.formState.errors.root.message}
          </div>
        )}

        {/* Event Name Field */}
        <FormField
          control={form.control}
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{TEXTO_NOMBRE_EVENTO}</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>
                {TEXTO_DESCRIPCION_NOMBRE_EVENTO}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Duration Field */}
        <FormField
          control={form.control}
          name="duracionEnMinutos"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{TEXTO_DURACION}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  {...field}
                  onChange={(event) =>
                    field.onChange(Number(event.target.value))
                  }
                />
              </FormControl>
              <FormDescription>{TEXTO_DURACION_MINUTOS}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Optional Description Field */}
        <FormField
          control={form.control}
          name="descripcion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{TEXTO_DESCRIPCION_EVENTO}</FormLabel>
              <FormControl>
                <Textarea
                  className="resize-none h-32"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormDescription>{TEXTO_DESCRIPCION_OPCIONAL}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Toggle for Active Status */}
        <FormField
          control={form.control}
          name="estaActivo"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center gap-2">
                <FormControl>
                  <Switch
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel>{TEXTO_ACTIVO}</FormLabel>
              </div>
              <FormDescription>{TEXTO_EVENTO_INACTIVO}</FormDescription>
            </FormItem>
          )}
        />

        {/* Buttons section: Delete, Cancel, Save */}
        <div className="flex gap-2 justify-end">
          {/* Delete Button (only shows if editing existing event) */}
          {evento && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  className="cursor-pointer hover:scale-105 hover:bg-red-700"
                  variant="destructive"
                  disabled={isDeletePending || form.formState.isSubmitting}
                >
                  {TEXTO_ELIMINAR}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {TEXTO_CONFIRMAR_ELIMINAR}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {TEXTO_ADVERTENCIA_ELIMINAR}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{TEXTO_CANCELAR}</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-500 hover:bg-red-700 cursor-pointer"
                    disabled={isDeletePending || form.formState.isSubmitting}
                    onClick={() => {
                      // Start a React transition to keep the UI responsive during this async operation
                      startDeleteTransition(async () => {
                        await eliminarEvento(evento.id);
                      });
                    }}
                  >
                    {TEXTO_ELIMINAR}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {/* Cancel Button - redirects to events list */}
          <Button
            disabled={isDeletePending || form.formState.isSubmitting}
            type="button"
            asChild
            variant="outline"
          >
            <Link href="/eventos">{TEXTO_CANCELAR}</Link>
          </Button>

          {/* Save Button - submits the form */}
          <Button
            className="cursor-pointer hover:scale-105 bg-blue-400 hover:bg-blue-600"
            disabled={isDeletePending || form.formState.isSubmitting}
            type="submit"
          >
            {TEXTO_GUARDAR}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default FormularioEventos;
