import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import React from "react";
export default function ReservationsDetails({ reserva, onClose }) {
  if (!reserva) return null; // Evita errores si no hay reserva seleccionada

  const formatDate = (iso) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  // Calcular total abonado
  const totalAbonado =
    reserva.abonos?.reduce((acc, a) => acc + parseFloat(a.monto), 0) || 0;

  // Calcular saldo pendiente
  const saldoPendiente = parseFloat(reserva.precioBase) - totalAbonado;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-gray-900/90 text-white rounded-xl shadow-lg w-full max-w-3xl overflow-hidden"
      >
        {/* --- CONTENIDO SCROLLEABLE --- */}
        <div className="max-h-[80vh] overflow-y-auto p-6">
          <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
            <h2 className="text-2xl font-bold">
              Reserva {reserva.codigo_reserva}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white text-xl"
            >
              Cerrar
            </button>
          </div>

          {/* Cliente */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Cliente</h3>
            <p>
              {reserva.nombreCliente} ({reserva.tipoDocmento}{" "}
              {reserva.documento})
            </p>
            <p>Teléfono: {reserva.telefono}</p>
          </div>



              {/* Acompañantes */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Acompañantes</h3>
            {reserva.acompanantes?.length > 0 ? (
              <ul className="list-disc list-inside">
                {reserva.acompanantes.map((a) => (
                  <li key={a.id}>
                    {a.nombre} ({a.documento})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">Sin acompañantes</p>
            )}
          </div>

          {/* Acomodaciones */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Acomodaciones</h3>
            {reserva.acomodaciones && reserva.acomodaciones.length > 0 ? (
              <div className="space-y-3">
                {reserva.acomodaciones.map((a) => (
                  <div
                    key={a.id}
                    className="border border-white/10 rounded p-3 bg-gray-800/40"
                  >
                    <p><strong>Tipo:</strong> {a.tipo}</p>
                    <p><strong>Nomenclatura:</strong> {a.nomenclatura}</p>
                    <p><strong>Capacidad:</strong> {a.capacidad}</p>
                    <p><strong>Estado:</strong> {a.estado}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">Sin acomodaciones registradas</p>
            )}
          </div>

      

          {/* Abonos */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Abonos</h3>
            {reserva.abonos?.length > 0 ? (
              <ul className="space-y-2">
                {reserva.abonos.map((a) => (
                  <li
                    key={a.id}
                    className="border border-white/10 p-3 rounded"
                  >
                    <p>
                      Monto: ${parseFloat(a.monto).toLocaleString("es-CO")}
                    </p>
                    <p>Método: {a.metodoPago}</p>
                    <p>Referencia: {a.referencia}</p>
                    <p>Observaciones: {a.observaciones}</p>
                    <p className="text-sm text-green-400">
                      Fecha de pago: {formatDate(a.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">Sin abonos registrados</p>
            )}
          </div>

          {/* Resumen financiero */}
          <div className="mt-6 p-4 bg-gray-800/50 rounded-lg space-y-2">
            <p className="text-lg">
              <span className="font-semibold">Precio de la reserva:</span>{" "}
              <span className="text-cyan-400">
                ${parseFloat(reserva.precioBase).toLocaleString("es-CO")}
              </span>
            </p>
            <p className="text-lg">
              <span className="font-semibold">Total abonado:</span>{" "}
              <span className="text-green-400">
                ${totalAbonado.toLocaleString("es-CO")}
              </span>
            </p>
            <p className="text-lg">
              <span className="font-semibold">Saldo pendiente:</span>{" "}
              <span className="text-red-400">
                ${saldoPendiente.toLocaleString("es-CO")}
              </span>
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

