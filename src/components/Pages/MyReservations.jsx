import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, User, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReservationsDetails from "@/components/admin/ReservationsDetails";

const MyReservations = ({ comercialEmail }) => {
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
        const token =
          sessionStorage.getItem("token") || localStorage.getItem("token");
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

        // 📌 Email del comercial logueado (cuando no se pasa prop)
        const userRaw =
          sessionStorage.getItem("user") ||
          localStorage.getItem("user") ||
          "{}";
        const user = JSON.parse(userRaw);
        const loggedEmail = user?.email;

        // 📌 Determinar cuál usar
        const email = comercialEmail || loggedEmail;

        const all = Array.isArray(data) ? data : [];
        const mine = email
          ? all.filter(
              (r) =>
                r?.comercial?.email === email || r?.comercialEmail === email
            )
          : all;

        setReservations(mine);
      } catch (e) {
        console.error("Error cargando reservas:", e);
        setError("No se pudieron cargar las reservas.");
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, [comercialEmail]);

  const getStatusColor = (estado) => {
  switch (estado) {
    case "Pagada":
      return "bg-green-500/20 text-green-600 border border-green-400/30";
    case "Parcial":
      return "bg-yellow-500/20 text-yellow-600 border border-yellow-400/30";
    case "Pendiente":
      return "bg-red-500/20 text-red-600 border border-red-400/30";
    default:
      return "bg-gray-500/20 text-gray-600 border border-gray-400/30";
  }
};

if (loading) {
  return <div className="text-gray-500">Cargando reservas...</div>;
}

if (error) {
  return <div className="text-red-500">{error}</div>;
}

return (
  <div className="space-y-6 bg-white p-6 rounded-lg shadow">
    {/* Encabezado */}
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-between"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          {comercialEmail ? "Reservas del Comercial" : "Mis Reservas"}
        </h2>
        <p className="text-gray-600">
          {comercialEmail
            ? `Listado de reservas de ${comercialEmail}`
            : "Listado de reservas creadas por ti"}
        </p>
      </div>
      <input
        type="text"
        placeholder="Buscar por documento o código"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 text-sm"
      />
    </motion.div>

    {/* Tabla */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white border border-orange-200 rounded-lg overflow-hidden"
    >
      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        <table className="w-full h-full border-collapse text-xs">
          <thead className="bg-gray-100 sticky top-0">
            <tr>
              {["Código", "Cliente", "Excursión", "Personas", "Precio", "Pago", "Gestión"].map((head, i) => (
                <th
                  key={i}
                  className="p-3 text-left text-gray-800 font-semibold text-xs border-b border-gray-200"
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
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index }}
                  className="border-b border-orange-200 hover:bg-orange-50 transition-colors"
                >
                  <td className="p-3 text-gray-800 font-mono text-xs font-medium">
                    {res.codigo_reserva}
                  </td>
                  <td className="p-3">
                    <p className="text-gray-800 font-semibold text-xs">
                      {res.nombreCliente}
                    </p>
                    <p className="text-gray-500 text-xs">{res.documento}</p>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center">
                     
                      <span className="text-gray-800 text-xs truncate max-w-[220px]">
                        {res.Excursion?.nombre}
                      </span>
                    </div>
                  </td>
                  <td className="p-3 text-center text-gray-800 text-xs font-medium">
                    <div className="flex items-center justify-center">
                      <User className="w-4 h-4 text-gray-500 mr-2" />
                      {1 + (res.acompanantes?.length || 0)}
                    </div>
                  </td>
                  <td className="p-3 text-green-600 font-semibold text-right text-xs">
                    <div className="flex items-center justify-end">
                      <DollarSign className="w-4 h-4 text-green-500 mr-1" />
                      {Number(res.precioBase || 0).toLocaleString()}
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                        res.estadoPago
                      )}`}
                    >
                      {res.estadoPago}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <Button
                      onClick={() => setSelected(res)}
                      variant="outline"
                      size="sm"
                      className="border border-orange-300 text-black-700 hover:bg-orange-100 font-medium transition-colors"
                    >
                      Ver 
                    </Button>
                  </td>
                </motion.tr>
              ))}
          </tbody>
        </table>
      </div>
    </motion.div>

    {/* Modal */}
    {selected && (
      <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gray-50">
            <h3 className="text-xl font-bold text-gray-800">Detalles de la Reserva</h3>
            <Button
              onClick={() => setSelected(null)}
              variant="outline"
              size="sm"
              className="border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium"
            >
              ✕ Cerrar
            </Button>
          </div>
          <div className="overflow-y-auto max-h-[70vh] p-6">
            <ReservationsDetails reserva={selected} onClose={() => setSelected(null)} />
          </div>
        </div>
      </div>
    )}
  </div>
); 
};
export default MyReservations;
