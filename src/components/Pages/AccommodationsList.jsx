import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BedDouble, Users, CheckCircle2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";



export default function AccommodationsList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchAccommodations = async () => {
    try {
      const token = sessionStorage.getItem("token") || localStorage.getItem("token");
      const res = await fetch("http://localhost:4000/api/accomodations/get-all", {
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });
      if (!res.ok) {
        setItems(demoData);
        return;
      }
      const data = await res.json();

      // Detectar formato real de la respuesta
      const raw = Array.isArray(data)
        ? data
        : Array.isArray(data.acomodaciones)
        ? data.acomodaciones
        : [];

      // Filtrar solo disponibles
      const acomodaciones = raw.filter(
        (a) => a.estado?.toLowerCase() === "activo"
      );

      const normalized = acomodaciones.map((a, idx) => ({
        id: a.id || `acc-${idx}`,
        tipo: a.tipo || "Acomodación",
        nomenclatura: a.nomenclatura || "-",
        capacidad: a.capacidad || 0,
        estado: a.estado || "desconocido",
        ubicacion: a.ubicacion || "",
      }));

      setItems(normalized.length > 0 ? normalized : []);
    } catch (e) {
      console.error("Error cargando acomodaciones:", e);
      setItems(demoData);
    } finally {
      setLoading(false);
    }
  };

  fetchAccommodations();
}, []);

  if (loading) {
    return <div className="text-gray-300">Cargando acomodaciones disponibles...</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-white">Acomodaciones Disponibles</h3>

      {items.length === 0 ? (
        <p className="text-gray-400">No hay acomodaciones disponibles en este momento.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((acc, index) => (
            <motion.div
              key={acc.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 * index }}
              className="glass-effect rounded-xl p-5 card-hover"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                    <BedDouble className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">{acc.tipo}</p>
                    <p className="text-sm text-gray-400">{acc.nomenclatura}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-300 border border-green-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                  Disponible
                </span>
              </div>

              {acc.ubicacion ? (
                <div className="flex items-center text-sm text-gray-300 mb-2">
                  <MapPin className="w-4 h-4 text-cyan-400 mr-2" />
                  {acc.ubicacion}
                </div>
              ) : null}

              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center text-gray-300">
                  <Users className="w-4 h-4 text-cyan-400 mr-2" />
                  Capacidad:{" "}
                  <span className="ml-1 text-white font-medium">{acc.capacidad}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
