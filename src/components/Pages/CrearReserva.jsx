import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import axios from "axios";

const CrearReserva = () => {
  const [excursiones, setExcursiones] = useState([]);
  const [selectedExcursion, setSelectedExcursion] = useState(null);

  useEffect(() => {
    const fetchExcursiones = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await axios.get("http://localhost:4000/api/excursions/excursion-rerserve", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setExcursiones(res.data.excursiones || []);
      } catch (err) {
        console.error("Error al obtener excursiones:", err);
      }
    };
    fetchExcursiones();
  }, []);

  return (
    <div className="p-6">
      {!selectedExcursion ? (
        <>
          <h2 className="text-2xl font-bold mb-4 text-white">
            Selecciona una Excursión
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {excursiones.map((exc) => (
              <div
                key={exc.id}
                className="bg-slate-800 p-4 rounded-xl border border-white/10 shadow hover:shadow-lg transition cursor-pointer"
                onClick={() => setSelectedExcursion(exc)}
              >
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  🚌 {exc.nombre}
                </h3>
                <p className="text-gray-300">{exc.destino}</p>
                <p className="text-sm text-gray-400">
                  {exc.fechaInicio?.split("T")[0]} → {exc.fechaFin?.split("T")[0]}
                </p>
                <p className="mt-1 text-teal-300 font-medium">
                  Cupos: {exc.cupos.filter((c) => c.ocupada).length}/
                  {exc.cupos.length}
                </p>
                <p className="text-sm text-yellow-400">
                  Precio:{" "}
                  {exc.precioBase?.toLocaleString("es-CO", {
                    style: "currency",
                    currency: "COP",
                    minimumFractionDigits: 0,
                  })}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        // 🔹 Aquí renderizas tu formulario actual de reservas
        <ReservaForm excursion={selectedExcursion} onBack={() => setSelectedExcursion(null)} />
      )}
    </div>
  );
};

export default CrearReserva;
