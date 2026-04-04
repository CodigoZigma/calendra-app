"use client";

import { DIAS_DE_LA_SEMANA } from "@/constantes";
import { timeToFloat } from "@/lib/utils";
import {
  CronogramaEsquema,
  CronogramaEsquemaT,
  HorarioDisponibleInputT,
} from "@/prisma/generated/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { formatTimezoneOffset } from "@/lib/formateadores";
import { Fragment, useCallback, useMemo } from "react";
import { Button } from "@/componentes//ui/button";
import { Plus, X } from "lucide-react";
import { Input } from "@/componentes//ui/input";
import { toast } from "sonner";
import { guardarCronograma } from "@/dal/DAL-Cronograma";

// Define the Availability type

const FormularioCronograma = ({
  cronograma,
}: {
  cronograma?: {
    zonaHoraria: string;
    horariosDisponibles: HorarioDisponibleInputT[];
  } | null;
}) => {
  // Initialize form with validation schema and default values
  const form = useForm<CronogramaEsquemaT>({
    resolver: zodResolver(CronogramaEsquema),
    defaultValues: {
      zonaHoraria:
        cronograma?.zonaHoraria ??
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      horariosDisponibles: cronograma?.horariosDisponibles.toSorted((a, b) => {
        return timeToFloat(a.inicioTiempo) - timeToFloat(b.inicioTiempo);
      }),
    },
  });

  // Manage dynamic form fields for availability using useFieldArray
  const {
    append: agregarHorarioDisponible, // Add a new availability entry
    remove: quitarHorarioDisponible, // Remove availability entry
    fields: camposHorariosDisponibles, // Current availability fields
  } = useFieldArray({ name: "horariosDisponibles", control: form.control });

  // Group availability fields by day of the week for UI rendering
  const camposHorariosDisponiblesAgrupados = Object.groupBy(
    camposHorariosDisponibles.map((field, index) => ({ ...field, index })),
    (disponibilidad) => disponibilidad.dia
  );

  // Submit handler to save schedule
  async function onSubmit(values: CronogramaEsquemaT) {
    try {
      await guardarCronograma(values);
      toast("Horario guardado exitosamente.", {
        duration: 5000,
        className:
          "!rounded-3xl !py-8 !px-5 !justify-center !text-green-400 !font-black",
      });
    } catch (error: unknown) {
      // Handle any unexpected errors that occur during the schedule saving process
      let message = "Error al guardar el cronograma.";
      if (error instanceof Error) {
        message += error.message;
      }
      form.setError("root", {
        message,
      });
    }
  }

  const obtenerZonaHorarias = useCallback(() => {
    return Intl.supportedValuesOf("timeZone").map((timezone) => (
      <SelectItem key={timezone} value={timezone}>
        {timezone}
        {` (${formatTimezoneOffset(timezone)})`}
      </SelectItem>
    ));
  }, []);

  const zonaHorarias = useMemo(
    () => obtenerZonaHorarias(),
    [obtenerZonaHorarias]
  );

  return (
    <Form {...form}>
      <form
        className="flex gap-6 flex-col"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        {/* Show form-level error if any */}
        {form.formState.errors.root && (
          <div className="text-destructive text-sm">
            {form.formState.errors.root.message}
          </div>
        )}

        {/* Timezone selection */}
        <FormField
          control={form.control}
          name="zonaHoraria"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Zona Horaria</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>{zonaHorarias}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Availability form grid grouped by day */}
        <div className="grid grid-cols-[auto_auto]  gap-y-6">
          {DIAS_DE_LA_SEMANA.map((dia) => (
            <Fragment key={dia}>
              {/* Day label */}
              <div className="capitalize text-sm font-semibold">
                {dia.substring(0, 3)}
              </div>

              {/* Add availability for a specific day */}
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  className="size-6 p-1 cursor-pointer hover:scale-200"
                  variant="outline"
                  onClick={() => {
                    agregarHorarioDisponible({
                      dia,
                      inicioTiempo: "9:00",
                      finTiempo: "17:00",
                    });
                  }}
                >
                  <Plus color="red" />
                </Button>

                {/* Render availability entries for this day */}
                {camposHorariosDisponiblesAgrupados[dia]?.map(
                  (field, labelIndex) => (
                    <div className="flex flex-col gap-1" key={field.id}>
                      <div className="flex gap-2 items-center">
                        {/* Start time input */}
                        <FormField
                          control={form.control}
                          name={`horariosDisponibles.${field.index}.inicioTiempo`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  className="w-24"
                                  aria-label={`${dia} Start Time ${
                                    labelIndex + 1
                                  }`}
                                  {...field}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        -{/* End time input */}
                        <FormField
                          control={form.control}
                          name={`horariosDisponibles.${field.index}.finTiempo`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  className="w-24"
                                  aria-label={`${dia} End Time ${
                                    labelIndex + 1
                                  }`}
                                  {...field}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        {/* Remove availability */}
                        <Button
                          type="button"
                          className="size-6 p-1 cursor-pointer hover:bg-red-900"
                          variant="destructive"
                          onClick={() => quitarHorarioDisponible(field.index)}
                        >
                          <X />
                        </Button>
                      </div>

                      {/* Show field-level validation messages */}
                      <FormMessage>
                        {
                          form.formState.errors.horariosDisponibles?.at?.(
                            field.index
                          )?.root?.message
                        }
                      </FormMessage>
                      <FormMessage>
                        {
                          form.formState.errors.horariosDisponibles?.at?.(
                            field.index
                          )?.inicioTiempo?.message
                        }
                      </FormMessage>
                      <FormMessage>
                        {
                          form.formState.errors.horariosDisponibles?.at?.(
                            field.index
                          )?.finTiempo?.message
                        }
                      </FormMessage>
                    </div>
                  )
                )}
              </div>
            </Fragment>
          ))}
        </div>

        {/* Save button */}
        <div className="flex gap-2 justify-start">
          <Button
            className="cursor-pointer hover:scale-105 bg-blue-400 hover:bg-blue-600"
            disabled={form.formState.isSubmitting}
            type="submit"
          >
            Guardar
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default FormularioCronograma;
