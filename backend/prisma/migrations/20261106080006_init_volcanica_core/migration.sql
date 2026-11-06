/*
  Warnings:

  - You are about to drop the column `activo` on the `Cliente` table. All the data in the column will be lost.
  - You are about to drop the column `rutaId` on the `Cliente` table. All the data in the column will be lost.
  - You are about to drop the column `tipo` on the `Cliente` table. All the data in the column will be lost.
  - You are about to drop the column `activo` on the `Usuario` table. All the data in the column will be lost.
  - The `rol` column on the `Usuario` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `Entrega` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Jornada` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RegistroPago` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Ruta` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `updatedAt` to the `Usuario` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'CAJA', 'REPARTIDOR');

-- CreateEnum
CREATE TYPE "EstadoPedido" AS ENUM ('PENDIENTE', 'EN_RUTA', 'ENTREGADO', 'CANCELADO');

-- DropForeignKey
ALTER TABLE "Cliente" DROP CONSTRAINT "Cliente_rutaId_fkey";

-- DropForeignKey
ALTER TABLE "Entrega" DROP CONSTRAINT "Entrega_clienteId_fkey";

-- DropForeignKey
ALTER TABLE "Entrega" DROP CONSTRAINT "Entrega_jornadaId_fkey";

-- DropForeignKey
ALTER TABLE "Jornada" DROP CONSTRAINT "Jornada_usuarioId_fkey";

-- DropForeignKey
ALTER TABLE "RegistroPago" DROP CONSTRAINT "RegistroPago_entregaId_fkey";

-- AlterTable
ALTER TABLE "Cliente" DROP COLUMN "activo",
DROP COLUMN "rutaId",
DROP COLUMN "tipo",
ADD COLUMN     "bidonesPrestados" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "latitud" DOUBLE PRECISION,
ADD COLUMN     "longitud" DOUBLE PRECISION,
ADD COLUMN     "precioEspecial" DOUBLE PRECISION,
ADD COLUMN     "referencia" TEXT,
ALTER COLUMN "direccion" DROP NOT NULL,
ALTER COLUMN "telefono" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Usuario" DROP COLUMN "activo",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "estado" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
DROP COLUMN "rol",
ADD COLUMN     "rol" "Role" NOT NULL DEFAULT 'CAJA';

-- DropTable
DROP TABLE "Entrega";

-- DropTable
DROP TABLE "Jornada";

-- DropTable
DROP TABLE "RegistroPago";

-- DropTable
DROP TABLE "Ruta";

-- DropEnum
DROP TYPE "EstadoJornada";

-- DropEnum
DROP TYPE "Rol";

-- CreateTable
CREATE TABLE "Pedido" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "repartidorId" INTEGER,
    "cantidadBidones" INTEGER NOT NULL DEFAULT 1,
    "total" DECIMAL(10,2) NOT NULL,
    "estado" "EstadoPedido" NOT NULL DEFAULT 'PENDIENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pago" (
    "id" SERIAL NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "metodoPago" TEXT NOT NULL,
    "numeroOperacion" TEXT,
    "remitente" TEXT,
    "origen" TEXT NOT NULL,
    "pedidoId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pago_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pago_numeroOperacion_key" ON "Pago"("numeroOperacion");

-- CreateIndex
CREATE UNIQUE INDEX "Pago_pedidoId_key" ON "Pago"("pedidoId");

-- AddForeignKey
ALTER TABLE "Pedido" ADD CONSTRAINT "Pedido_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pedido" ADD CONSTRAINT "Pedido_repartidorId_fkey" FOREIGN KEY ("repartidorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "Pedido"("id") ON DELETE SET NULL ON UPDATE CASCADE;
