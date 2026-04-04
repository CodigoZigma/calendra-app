-- CreateEnum
CREATE TYPE "public"."Dia" AS ENUM ('lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo');

-- CreateTable
CREATE TABLE "public"."Eventos" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "duracionEnMinutos" INTEGER NOT NULL,
    "clerkIdUsuario" TEXT NOT NULL,
    "estaActivo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Eventos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Horario" (
    "id" TEXT NOT NULL,
    "zonaHoraria" TEXT NOT NULL,
    "clerkIdUsuario" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Horario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."HorarioDisponible" (
    "id" TEXT NOT NULL,
    "horarioId" TEXT NOT NULL,
    "inicioTiempo" TEXT NOT NULL,
    "finTiempo" TEXT NOT NULL,
    "dia" "public"."Dia" NOT NULL,

    CONSTRAINT "HorarioDisponible_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Eventos_clerkIdUsuario_idx" ON "public"."Eventos"("clerkIdUsuario");

-- CreateIndex
CREATE UNIQUE INDEX "Horario_clerkIdUsuario_key" ON "public"."Horario"("clerkIdUsuario");

-- CreateIndex
CREATE INDEX "HorarioDisponible_horarioId_idx" ON "public"."HorarioDisponible"("horarioId");

-- AddForeignKey
ALTER TABLE "public"."HorarioDisponible" ADD CONSTRAINT "HorarioDisponible_horarioId_fkey" FOREIGN KEY ("horarioId") REFERENCES "public"."Horario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
