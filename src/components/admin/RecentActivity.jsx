import React from "react";
import useRecentActivity from "@/hooks/useRecentActivity";
import { motion } from "framer-motion";
import { Clock, FileText, DollarSign, Bell,Building } from "lucide-react";


const formatCOP = (value) => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0, // sin decimales
    maximumFractionDigits: 0,
  }).format(value);
};

const RecentActivity = () => {
  const { activities, loading, error, refresh } = useRecentActivity();

  if (loading) {
    return <p className="text-gray-400">⏳ Cargando actividades...</p>;
  }

  if (error) {
    return <p className="text-red-500">❌ Error: {error.message}</p>;
  }

  if (!activities || activities.length === 0) {
    return <p className="text-gray-500">No hay actividades recientes</p>;
  }

  const getIconByType = (tipo) => {
    switch (tipo) {
      case "Reserva":
        return <FileText className="w-5 h-5 text-red-500" />;
      case "Abono":
        return <DollarSign className="w-5 h-5 text-green-600" />;
      case "Acomodacion":
        return <Building className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-orange-500" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl p-6 shadow-lg border border-[#DF5D17]"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-black flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#DF5D17]" />
          Actividad Reciente
        </h2>
        <button
          onClick={refresh}
          className="px-3 py-1 bg-[#DF5D17] text-white rounded-lg text-sm hover:bg-[#c44a10]"
        >
          Actualizar
        </button>
      </div>

      <ul className="space-y-4">
        {activities.map((act) => (
          <li
            key={act.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-white border border-[#DF5D17] hover:bg-orange-50/40 transition"
          >
            <div className="flex-shrink-0">{getIconByType(act.tipo)}</div>
            <div>
              <p className="text-black font-medium text-sm">
                {act.tipo === "Abono"
                  ? act.descripcion.replace(
                      /\$([\d,.]+)/,
                      (_, num) => formatCOP(parseFloat(num.replace(/,/g, "")))
                    )
                  : act.descripcion}
              </p>

              <p className="text-gray-600 text-xs mt-1">
                Por: {act.usuario} •{" "}
                {new Date(act.createdAt).toLocaleString("es-CO", {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </motion.div>
  );
};
export default RecentActivity;
