"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import api from "@/app/api";
import { formatearRango } from "@/utils/franjaHoraria";

const ENFOCABLES = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';


export default function ModalReasignarReserva({ reserva, onClose, onReasignada }) {
  const id = useId();
  const dialogoRef = useRef(null);
  const cerrarRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const [cocheras, setCocheras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [cocheraId, setCocheraId] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cerrarRef.current?.focus();

    const alTeclear = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (e.key !== "Tab" || !dialogoRef.current) return;
      const enfocables = [...dialogoRef.current.querySelectorAll(ENFOCABLES)];
      if (enfocables.length === 0) return;
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      const dentro = dialogoRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === primero || !dentro)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (document.activeElement === ultimo || !dentro)) {
        e.preventDefault();
        primero.focus();
      }
    };

    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, []);

  useEffect(() => {
    let vigente = true;
    api
      .get(`/api/v1/reservas/${reserva.id}/reasignacion`)
      .then(({ data }) => {
        if (vigente) setCocheras(data ?? []);
      })
      .catch((err) => {
        if (vigente) toast.error(err.response?.data?.message || "No se pudieron cargar las cocheras libres.");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [reserva.id]);

  const reasignar = async () => {
    if (!cocheraId || enviando) return;
    setEnviando(true);
    try {
      await api.post(`/api/v1/reservas/${reserva.id}/reasignar`, { cocheraId });
      toast.success("Reserva reasignada correctamente");
      onReasignada?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "No se pudo reasignar la reserva.");
      setEnviando(false);
    }
  };

  return createPortal(
    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogoRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-titulo`}
        className="modal-acceso ui-card"
      >
        <div className="modal-acceso-cabecera">
          <h2 id={`${id}-titulo`}>Reasignar cochera</h2>
          <button ref={cerrarRef} type="button" className="modal-acceso-x"
            onClick={onClose} aria-label="Cerrar ventana">
            ×
          </button>
        </div>

        <p className="modal-acceso-ayuda">
          Solo se ofrecen cocheras del mismo tipo y sector que esten libres en el horario de la reserva
        </p>

        <div className="amonestacion-contexto">
          <p><strong>{reserva?.visitante?.nombre ?? "Sin nombre"}</strong> — {reserva?.vehiculo?.patente ?? "Sin patente"}</p>
          <p>Cochera actual: {reserva?.cochera?.numero} · {reserva?.cochera?.sector ?? "Sin sector"}</p>
          {reserva?.desde && reserva?.hasta && (
            <p className="amonestacion-franja">{formatearRango(reserva.desde, reserva.hasta)}</p>
          )}
        </div>

        <label className="amonestacion-campo" htmlFor={`${id}-cochera`}>
          <span>Nueva cochera</span>
          <select
            id={`${id}-cochera`}
            className="ui-input"
            value={cocheraId}
            onChange={(e) => setCocheraId(e.target.value)}
            disabled={cargando || cocheras.length === 0}
          >
            <option value="">
              {cargando ? "Cargando cocheras…" : cocheras.length === 0 ? "No hay cocheras libres" : "Elegí una cochera"}
            </option>
            {cocheras.map((cochera) => (
              <option key={cochera.id} value={cochera.id}>{cochera.numero} · {cochera.sector}</option>
            ))}
          </select>
        </label>

        <div className="amonestacion-acciones">
          <button type="button" className="ui-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="ui-primary" onClick={reasignar}
            disabled={!cocheraId || enviando}>
            {enviando ? "Reasignando…" : "Reasignar"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
