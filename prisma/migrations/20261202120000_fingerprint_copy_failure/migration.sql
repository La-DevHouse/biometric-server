-- Copias de huella que el equipo no aceptó: no se reintentan por 24 h (2026-12-02).
-- Antes la sincronización reintentaba cada corrida, para siempre: con los equipos
-- llenos (1 000 huellas) eran ~9 000 escrituras diarias por equipo y llenaron el disco.
CREATE TABLE "fingerprint_copy_failure" (
    "id" SERIAL NOT NULL,
    "dev_id" TEXT NOT NULL,
    "device_user_id" TEXT NOT NULL,
    "fingerprint_id" INTEGER NOT NULL,
    "reason" TEXT,
    "failed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "fingerprint_copy_failure_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "fingerprint_copy_failure_dev_id_device_user_id_fingerprint_id_key"
  ON "fingerprint_copy_failure"("dev_id", "device_user_id", "fingerprint_id");
ALTER TABLE "fingerprint_copy_failure" ADD CONSTRAINT "fingerprint_copy_failure_dev_id_fkey"
  FOREIGN KEY ("dev_id") REFERENCES "devices"("dev_id") ON DELETE CASCADE ON UPDATE CASCADE;
