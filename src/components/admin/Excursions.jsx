// ExcursionList.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import ExcursionCupos from "../Pages/ExcursionCupos"; // 👈 Tabla original

const ExcursionList = () => {
  const [excursiones, setExcursiones] = useState([]);
  const [selectedExcursion, setSelectedExcursion] = useState(null);

  useEffect(() => {
    const fetchExcursiones = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await axios.get(
          "http://localhost:4000/api/excursions/excursion-rerserve",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setExcursiones(res.data.excursiones);
      } catch (err) {
        console.error("Error al obtener excursiones:", err);
      }
    };
    fetchExcursiones();
  }, []);

  // 🔹 Construir filas asegurando SIEMPRE 1 fila por cada cupo (40 si hay 40 cupos)
  const buildCupos = (exc) => {
    if (!exc) return [];
    const cupos = Array.isArray(exc.cupos) ? exc.cupos : [];

    // 🔹 Clave robusta para identificar una reserva
    const getReservaKey = (res) => {
      if (!res) return null;

      const code =
        res?.codigo_reserva ??
        res?.codigoReserva ??
        res?.id ??
        res?._id ??
        null;

      const doc = (res?.documento ?? res?.cedula ?? res?.dni ?? "")
        .toString()
        .trim();

      const name = (res?.nombreCliente ?? "")
        .toString()
        .trim()
        .toUpperCase();

      const phone = (res?.telefono ?? "")
        .toString()
        .replace(/\D/g, "");

      if (code) return String(code);
      if (doc) return `DOC:${doc}`;
      if (name && phone) return `NAMEPHONE:${name}-${phone}`;
      if (name) return `NAME:${name}`;
      return null;
    };

    // 🔹 Estado por reserva para repartir titular + acompañantes entre sus cupos
    const reservaState = new Map();

    const normName = (v) => (v ?? "").toString().trim();
    const normPhone = (v) => (v ?? "").toString().replace(/\D/g, "");
    const normDoc = (o) =>
      (o?.documento ?? o?.cedula ?? o?.dni ?? o?.id ?? o?.identificacion ?? "")
        .toString()
        .trim();

    const normalizeAcompanante = (a) => ({
      nombre: a?.nombre ?? a?.name ?? a?.fullName ?? "-",
      documento: normDoc(a) || "-",
      telefono: normPhone(a?.telefono) || "-",
    });

    const initReservaState = (reserva) => {
  const titular = {
    nombre: normName(reserva?.nombreCliente) || "-",
    documento: normDoc(reserva) || "-",
    telefono: normPhone(reserva?.telefono) || "-",
    precio: reserva?.precioBase ?? null,
    saldoPendiente: reserva?.saldoPendiente ?? null, 
    estadoPago: reserva?.estadoPago || "-",
  };

  const acomp = Array.isArray(reserva?.acompanantes)
    ? reserva.acompanantes.map(normalizeAcompanante)
    : [];
  return { key: getReservaKey(reserva), queue: [titular, ...acomp], index: 0 };
};



    const getReservaState = (reserva) => {
      const key = getReservaKey(reserva);
      let state = reservaState.get(key);
      if (!state) {
        state = initReservaState(reserva);
        reservaState.set(key, state);
      }
      return state;
    };

    const rows = cupos.map((cupo, idx) => {
      const numero = idx + 1; // índice fijo 1..N
      const acomodacion = `${cupo?.tipo ?? "-"} (${cupo?.nomenclatura ?? "-"})`;

      // Caso: Cupo ocupado
      if (cupo?.ocupada) {
        // Con reserva asociada: usar datos de reserva
        if (cupo?.reserva) {
          const state = getReservaState(cupo.reserva);
          const person = state.queue[state.index] || null;
          const personIndex = state.index;
          state.index += 1;

          const isTitular = personIndex === 0;

          return {
            numero,
            codigoReserva: isTitular ? (cupo.reserva.codigo_reserva || "-") : "-",
            cliente: person?.nombre || "Reservado",
            documento: person?.documento || "-",
            telefono: isTitular
              ? (cupo.reserva.telefono || person?.telefono || "-")
              : (person?.telefono || "-"),
            precio: isTitular ? (cupo.reserva.precioBase ?? null) : null,
            saldoPendiente: isTitular ? (cupo.reserva.saldoPendiente ?? null) : null, // ✅ corregido
            estadoPago: isTitular ? (cupo.reserva.estadoPago || "-") : "-",
            acomodacion,
            acompanantes: [],
            estadoAcomodacion: "ocupado",
            rol: isTitular ? "titular" : "acompanante",
          };
          
        }
        // Ocupado sin objeto reserva (evitar perder la fila)
        return {
          numero,
          codigoReserva: "-",
          cliente: "Reservado",
          documento: "-",
          telefono: "-",
          precio: null,
          saldo: null,
          estadoPago: "-",
          acomodacion,
          acompanantes: [],
          estadoAcomodacion: "ocupado",
        };
      }

      // Caso: Cupo no ocupado
      const estado = cupo?.estado || "activo";
      const isActivo = estado === "activo";

      return {
        numero,
        codigoReserva: "-",
        cliente: isActivo ? "Disponible" : estado.charAt(0).toUpperCase() + estado.slice(1),
        documento: "-",
        telefono: "-",
        precio: null,
        saldo: null,
        estadoPago: "-",
        acomodacion,
        acompanantes: [],
        estadoAcomodacion: estado,
      };
    });

    return rows;
  };


  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Excursiones</h2>

      {/* 🔹 Grid de cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {excursiones.map((exc) => (
          <div
            key={exc.id}
            className="bg-[#095A8E] border border-black/10 text-black rounded-xl p-4 shadow-md"
          >
            <h3 className="text-lg font-semibold">{exc.nombre}</h3>
            <p className="text-sm text-gray-400">{exc.destino}</p>
            <p className="text-sm text-gray-300 mt-1">
              Cupos: {exc.cupos.filter((c) => c.ocupada).length}/{exc.cupos.length}
            </p>
            <p className="text-sm text-teal-300 mt-1 font-medium">
              Precio:{" "}
              {exc.precioBase
                ? Number(exc.precioBase).toLocaleString("es-CO", {
                    style: "currency",
                    currency: "COP",
                    minimumFractionDigits: 0,
                  })
                : "No disponible"}
            </p>

            {/* Botón abrir modal */}
            <Button
              onClick={() => setSelectedExcursion(exc)}
              className="mt-3 w-full rounded-xl border-2 border-black-400 
             bg-[#DF5D17] text-black font-semibold
             hover:[#DFDFDF]"
            >
              Disponibilidad
            </Button>

       
          </div>
        ))}
      </div>

      {/* 🔹 Modal con tabla */}
      <AnimatePresence>
  {selectedExcursion && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={() => setSelectedExcursion(null)}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white text-gray-900 rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto 
                   border-2 border-orange-500 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Título */}
        <h3 className="text-2xl font-bold mb-2 flex items-center gap-2 text-[#DFDFDF]-600">
          {selectedExcursion.nombre} → {selectedExcursion.destino}
        </h3>

        {/* Subtítulo */}
        <p className="text-sm text-gray-700 font-medium mb-4 border-b border-orange-300 pb-2">
          {selectedExcursion.fechaInicio?.split("T")[0]} -{" "}
          {selectedExcursion.fechaFin?.split("T")[0]} |{" "}
          {selectedExcursion.duracionDias} días | Cupos:{" "}
          {selectedExcursion.cupos.filter((c) => c.ocupada).length}/
          {selectedExcursion.cupos.length}
        </p>

        {/* Tabla */}
        <div className="border border-orange-400 rounded-lg overflow-hidden">
          <ExcursionCupos cupos={buildCupos(selectedExcursion)} />
        </div>

        {/* Botón cerrar */}
        <div className="flex justify-end mt-4">
          <Button
            onClick={() => setSelectedExcursion(null)}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-lg shadow"
          >
            Cerrar
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>

    </div>
  );
};

export default ExcursionList;

