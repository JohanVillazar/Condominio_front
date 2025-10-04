import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, User, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReservationsDetails from "@/components/admin/ReservationsDetails";

const SellerReservations = ({ sellerEmail }) => {
  const [reservations, setReservations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchReservations = async () => {
      setLoading(true);
      setError("");
      try {
        const token = sessionStorage.getItem("token") || localStorage.getItem("token");
        const res = await fetch("http://localhost:4000/api/reservation/reservations-get", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();

        const all = Array.isArray(data) ? data : [];
        const mine = sellerEmail
          ? all.filter((r) => r?.comercial?.email === sellerEmail || r?.comercialEmail === sellerEmail)
          : [];

        setReservations(mine);
      } catch (e) {
        console.error("Error cargando reservas del vendedor:", e);
        setError("No se pudieron cargar las reservas del vendedor.");
      } finally {
        setLoading(false);
      }
    };

    if (sellerEmail) {
      fetchReservations();
    }
  }, [sellerEmail]);

  const getStatusColor = (estado) => {
  switch (estado) {
    case "Pagada":
      return "bg-green-100 text-green-700 border-green-300";
    case "Parcial":
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
    case "Pendiente":
      return "bg-red-100 text-red-700 border-red-300";
    default:
      return "bg-gray-100 text-gray-600 border-gray-300";
  }
};

if (loading) {
  return <div className="text-gray-600">Cargando reservas del vendedor...</div>;
}

if (error) {
  return <div className="text-red-600">{error}</div>;
}
return (
  <div className="space-y-6">
    {/* Encabezado */}
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-between"
    >
      <div></div>
      <input
        type="text"
        placeholder="Buscar por documento o código"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="px-3 py-2 bg-white border border-gray-300 rounded-md 
                   text-gray-700 placeholder-gray-400 focus:outline-none 
                   focus:ring-2 focus:ring-orange-400 text-sm"
      />
    </motion.div>

    {/* Tabla */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white rounded-lg shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-50">
            <tr>
              {["Código", "Cliente", "Excursión", "Personas", "Precio", "Pago", "Gestión"].map((head, i) => (
                <th
                  key={i}
                  className="px-3 py-2 text-left text-gray-800 font-semibold border-b border-gray-200"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reservations
              .filter(
                (r) =>
                  !searchTerm ||
                  r.documento?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  r.codigo_reserva?.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((res, index) => (
                <motion.tr
                  key={res.id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: 0.03 * index }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-3 py-2 border-b border-gray-200 font-mono text-gray-900">
                    {res.codigo_reserva}
                  </td>
                  <td className="px-3 py-2 border-b border-gray-200">
                    <p className="text-gray-900 font-medium">{res.nombreCliente}</p>
                    <p className="text-gray-500 text-xs">{res.documento}</p>
                  </td>
                  <td className="px-3 py-2 border-b border-gray-200">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 text-orange-500 mr-1" />
                      <span className="text-gray-800 truncate max-w-[160px]">
                        {res.Excursion?.nombre}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center border-b border-gray-200 text-gray-800">
                    <div className="flex items-center justify-center">
                      <User className="w-4 h-4 text-orange-500 mr-1" />
                      {1 + (res.acompanantes?.length || 0)}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right border-b border-gray-200 text-green-600 font-semibold">
                    <div className="flex items-center justify-end">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {Number(res.precioBase || 0).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center border-b border-gray-200">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                        res.estadoPago
                      )}`}
                    >
                      {res.estadoPago}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-center border-b border-gray-200">
                    <Button
                      onClick={() => setSelected(res)}
                      size="sm"
                      className="border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 text-xs px-2 py-1"
                    >
                      Ver Detalles
                    </Button>
                  </td>
                </motion.tr>
              ))}
          </tbody>
        </table>
      </div>
    </motion.div>

    {selected && (
      <ReservationsDetails reserva={selected} onClose={() => setSelected(null)} />
    )}
  </div>
);};

export default SellerReservations;
