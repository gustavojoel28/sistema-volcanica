-- CreateTable
CREATE TABLE "RegistroPago" (
    "id" SERIAL NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "metodoPago" TEXT NOT NULL,
    "numeroOperacion" TEXT,
    "remitente" TEXT,
    "fechaHora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "origen" TEXT NOT NULL DEFAULT 'MANUAL',
    "entregaId" INTEGER,

    CONSTRAINT "RegistroPago_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RegistroPago_numeroOperacion_key" ON "RegistroPago"("numeroOperacion");

-- CreateIndex
CREATE UNIQUE INDEX "RegistroPago_entregaId_key" ON "RegistroPago"("entregaId");

-- AddForeignKey
ALTER TABLE "RegistroPago" ADD CONSTRAINT "RegistroPago_entregaId_fkey" FOREIGN KEY ("entregaId") REFERENCES "Entrega"("id") ON DELETE SET NULL ON UPDATE CASCADE;
