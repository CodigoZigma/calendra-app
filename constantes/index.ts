export const DAYS_OF_WEEK = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export const DIAS_DE_LA_SEMANA = [
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
  "domingo",
] as const;

export const PrivateNavLinks = [
  {
    imgURL: "/assets/events.svg",
    route: "/eventos",
    label: "Mis Eventos",
  },
  {
    imgURL: "/assets/schedule.svg",
    route: "/cronogramas",
    label: "Mi Horario",
  },
  {
    imgURL: "/assets/public.svg",
    route: "/programador",
    label: "Perfil Público",
  },
] as const;
