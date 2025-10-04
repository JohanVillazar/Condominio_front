import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  User,
  DollarSign,
  Filter,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import ReservationsDetails from "./ReservationsDetails"; 

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [selected, setSelected] = useState(null);
  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  // ðŸ“¡ Traer reservas
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await fetch(
          "http://localhost:4000/api/reservation/reservations-get",
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        setReservations(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("❌ Error al cargar reservas:", err);
      }
    };
    fetchReservations();
  }, []);

  const getStatusColor = (estado) => {
  switch (estado) {
    case "Pagada":
      return "bg-green-500/40 text-green-700 border-green-600/60 font-semibold";
    case "Parcial":
      return "bg-yellow-400/40 text-yellow-700 border-yellow-600/60 font-semibold";
    case "Pendiente":
      return "bg-[#FA0505]/40 text-red-700 border-red-600/60 font-semibold";
    default:
      return "bg-gray-400/40 text-gray-700 border-gray-600/60 font-semibold";
  }
};
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-black mb-2">Reservas</h1>
          <p className="text-black-300">Lista de Reservas</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-effect rounded-xl overflow-hidden"
      >
        <div className="p-4 border-b border-white/5 flex items-center gap-3">
          <Search className="w-4 h-4 text-orange-400" />
          <input
            type="text"
            placeholder="Buscar por documento o código"
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
            className="w-full bg-[#DFDFDF] border border orange/40 rounded-xl px-3 py-2 text-black placeholder-gray-400 focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
         <thead className="bg-[#DFDFDF]">

  <tr className="border-b border-[#DF5D17]/60">
    <th className="p-2 text-left text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Código
    </th>
    <th className="p-2 text-left text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Cliente
    </th>
    <th className="p-2 text-left text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Destino
    </th>
      <th className="p-2 text-left text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Bus
    </th>
    <th className="p-2 text-center text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Ocupantes
    </th>
    <th className="p-2 text-right text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Precio
    </th>
    <th className="p-2 text-center text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Pago
    </th>
    <th className="p-2 text-left text-gray-900 font-semibold text-sm border-r border-[#DF5D17]/20">
      Comercial
    </th>
    <th className="p-2 text-center text-gray-900 font-semibold text-sm">
      Gestión
    </th>
  </tr>
</thead>


            <tbody>
  {reservations
    .filter(r => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        (r.documento || "").toLowerCase().includes(q) ||
        (r.codigo_reserva || "").toLowerCase().includes(q)
      );
    })
    .slice((page - 1) * pageSize, page * pageSize)
    .map((res, index) => (
      <motion.tr
        key={res.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 * index }}
        className="border-b border-[#DF5D17]/40 hover:bg-gray-100 transition-colors bg-gray-50"
      >
        <td className="p-2 text-gray-900 font-mono text-xs border-r border-[#DF5D17]/20">
          {res.codigo_reserva}
        </td>
        <td className="p-2 border-r border-[#DF5D17]/20">
          <p className="text-gray-900 font-medium text-xs">{res.nombreCliente}</p>
          <p className="text-gray-600 text-xs">{res.documento}</p>
        </td>
        <td className="p-1 border-r border-[#DF5D17]/20">
          <div className="flex items-center">
            <span className="text-gray-900 text-xs">{res.Excursion?.destino}</span>
          </div>
        </td>
           <td className="p-1 border-r border-[#DF5D17]/20">
          <div className="flex items-center">
            <span className="text-gray-900 text-xs">{res.Excursion?.nombre}</span>
          </div>
        </td>
        <td className="p-2 text-center text-gray-900 text-sm border-r border-[#DF5D17]/20">
          <div className="flex items-center justify-center">
            <User className="w-4 h-4 text-[#DF5D17] mr-2" />
            {1 + (res.acompanantes?.length || 0)}
          </div>
        </td>
        <td className="p-2 text-[#22c55e] font-semibold text-right text-sm border-r border-[#DF5D17]/20">
          <div className="flex items-center justify-end">
            <DollarSign className="w-4 h-4 mr-1 text-[#22c55e]" />
            {parseFloat(res.precioBase).toLocaleString()}
          </div>
        </td>
        <td className="p-2 text-center border-r border-[#DF5D17]/20">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
              res.estadoPago
            )}`}
          >
            {res.estadoPago}
          </span>
        </td>
        <td className="p-2 text-gray-800 text-sm border-r border-[#DF5D17]/20">
          {res.comercial?.name} {res.comercial?.lastName}
        </td>
        <td className="p-2 text-center">
          <Button
            onClick={() => setSelected(res)}
            variant="outline"
            size="sm"
            className="border-[#DF5D17]/50 text-[#DF5D17] hover:bg-[#DF5D17]/10"
          >
            Ver Detalles
          </Button>
        </td>
      </motion.tr>
    ))}
</tbody>
          </table>
        </div>
        {/* Pagination controls */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 bg-white/5 rounded-md" disabled={page === 1}>Anterior</button>
            <button onClick={() => setPage(p => Math.min(p + 1, Math.ceil(reservations.length / pageSize)))} className="px-3 py-1 bg-white/5 rounded-md" disabled={page >= Math.ceil(reservations.length / pageSize)}>Siguiente</button>
          </div>

          <div className="text-sm text-gray-300">Página <span className="font-medium text-white">{page}</span> de <span className="font-medium text-white">{Math.max(1, Math.ceil(reservations.length / pageSize))}</span></div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-300">Por página</label>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} className="bg-white/5 rounded-md px-2 py-1 text-white">
              <option value={4}>4</option>
              <option value={8}>8</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Modal de detalles */}
      {selected && (
        <ReservationsDetails
          reserva={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default Reservations;

