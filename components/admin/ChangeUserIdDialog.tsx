"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Btn } from "@/components/ui/Btn";
import { IconBtn } from "@/components/ui/IconBtn";
import { Icon } from "@/components/ui/icons";
import { Combobox } from "@/components/ui/Combobox";
import { FIELD_INPUT as INPUT, FIELD_LABEL as LABEL } from "@/components/ui/fieldStyles";
import { useOperation } from "./useOperation";
import { changeUserIdAction } from "@/app/admin/actions";

export interface ChangeUserIdCandidate {
  employeeId: number;
  name: string;
  cedula: string; // = el ID nuevo
}

const fmt = (ioTime: string) => `${ioTime.slice(6, 8)}/${ioTime.slice(4, 6)}/${ioTime.slice(0, 4)}`;
const isoDay = (ioTime: string) => `${ioTime.slice(0, 4)}-${ioTime.slice(4, 6)}-${ioTime.slice(6, 8)}`;

/**
 * "Cambiar ID" (solo administradores, lib/operations/changeUserId): un usuario del
 * equipo con un ID que no es la cédula de nadie pasa a la cédula de la persona
 * elegida, con sus huellas, y sus marcaciones pasan a esa persona.
 */
export function ChangeUserIdDialog({
  devId,
  userId,
  userName,
  fingerprints,
  marks,
  candidates,
}: {
  devId: string;
  userId: string;
  userName: string;
  fingerprints: number;
  marks: { count: number; first: string | null; last: string | null };
  candidates: ChangeUserIdCandidate[];
}) {
  const [open, setOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [ack, setAck] = useState(false);
  const { onSubmit, startError, busy } = useOperation(changeUserIdAction, { onStarted: close });
  const chosen = candidates.find((c) => String(c.employeeId) === employeeId);

  function close() {
    setOpen(false);
    setEmployeeId("");
    setAck(false);
  }

  return (
    <>
      <IconBtn icon={Icon.key} label={`Cambiar ID ${userId}…`} onClick={() => setOpen(true)} />
      <Dialog open={open} onClose={close} closable={!busy} title={`Cambiar ID ${userId}`}>
        <form onSubmit={onSubmit} className="flex flex-col gap-3 text-sm">
          <input type="hidden" name="dev_id" value={devId} />
          <input type="hidden" name="user_id" value={userId} />
          <p className="m-0">
            <strong>{userName || "Sin nombre"}</strong> (ID {userId}, {fingerprints} huella{fingerprints === 1 ? "" : "s"}) pasa
            a la cédula de la persona que elija. Así la sincronización la reconoce como empleada y copia sus huellas a los
            demás equipos de su alcance.
          </p>

          {candidates.length === 0 ? (
            <p className="m-0 border border-accent2 p-2">
              No hay a quién asignarlo: solo se puede elegir a alguien con contrato vigente en la empresa de este equipo
              que todavía no esté en el equipo con su cédula.
            </p>
          ) : (
            <div className={LABEL}>
              Persona *
              <Combobox
                name="employee_id"
                required
                ariaLabel="Persona"
                options={candidates.map((c) => ({ value: String(c.employeeId), label: c.name, hint: `Cédula ${c.cedula}` }))}
                value={employeeId}
                onChange={setEmployeeId}
                placeholder="Buscar por nombre o cédula…"
              />
              {chosen && (
                <span className="font-sans text-xs font-normal normal-case tracking-normal text-text/75">
                  Nuevo ID en el equipo: <span className="font-mono">{chosen.cedula}</span>
                </span>
              )}
            </div>
          )}

          {marks.count > 0 && marks.first && marks.last && (
            <label className={LABEL}>
              Asignarle las marcaciones desde
              <input name="marks_from" type="date" className={INPUT} defaultValue={isoDay(marks.first)} min={isoDay(marks.first)} max={isoDay(marks.last)} />
              <span className="font-sans text-xs font-normal normal-case tracking-normal text-text/75">
                El ID {userId} tiene {marks.count} {marks.count === 1 ? "marcación" : "marcaciones"} sin persona, del {fmt(marks.first)} al{" "}
                {fmt(marks.last)}. Si ese ID lo usó otra persona antes, elija desde cuándo es de esta.
              </span>
            </label>
          )}

          <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-xs text-text/80">
            <li>Lee al usuario y guarda una copia de sus huellas en el servidor. Si algo no cuadra, se detiene sin tocar nada.</li>
            <li>Borra el ID {userId} del equipo.</li>
            <li>Crea el ID nuevo y le copia las huellas. Si no se puede crear, restaura el ID {userId} desde la copia.</li>
            <li>Le asigna las marcaciones y recalcula su asistencia.</li>
          </ol>
          <p className="m-0 text-xs text-text/70">
            Puede tardar unos minutos y el equipo tiene que estar en línea. El avance se ve en el panel «Procesando». Mientras
            tanto, esa persona no podrá marcar en este equipo.
          </p>

          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
            Entiendo que el ID {userId} se borra del equipo
          </label>
          {startError && <p className="m-0 text-text">{startError}</p>}
          <Btn type="submit" variant="primary" disabled={busy || !ack || !chosen}>
            {busy ? "Enviando…" : "Cambiar ID"}
          </Btn>
        </form>
      </Dialog>
    </>
  );
}
