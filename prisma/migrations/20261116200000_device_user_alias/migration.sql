-- "Cambiar ID" de un usuario del equipo (2026-11-16): equivalencia permanente
-- "en este equipo, el ID X es esta persona". Las marcaciones de ese ID se asignan a
-- la persona (attendance_logs.employee_id) sin reescribir el ID registrado.
CREATE TABLE "device_user_alias" (
    "id" SERIAL NOT NULL,
    "dev_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "employee_id" INTEGER NOT NULL,
    "from_date" DATE,
    "actor_app_user_id" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "device_user_alias_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "device_user_alias_dev_id_user_id_key" ON "device_user_alias"("dev_id", "user_id");
CREATE INDEX "device_user_alias_employee_id_idx" ON "device_user_alias"("employee_id");
ALTER TABLE "device_user_alias" ADD CONSTRAINT "device_user_alias_dev_id_fkey"
  FOREIGN KEY ("dev_id") REFERENCES "devices"("dev_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "device_user_alias" ADD CONSTRAINT "device_user_alias_employee_id_fkey"
  FOREIGN KEY ("employee_id") REFERENCES "employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
