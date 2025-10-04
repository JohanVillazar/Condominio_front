import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, User, Mail, TrendingUp, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import MyReservations from "../Pages/MyReservations";

const Sellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeller, setSelectedSeller] = useState(null);
const [showModal, setShowModal] = useState(false);


  useEffect(() => {
    const fetchSellers = async () => {
      try {
        const token = sessionStorage.getItem("token"); // o localStorage, según lo uses
        const res = await fetch("http://localhost:4000/api/users/comercial", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Error al obtener comerciales");
        const data = await res.json();
        setSellers(data.comerciales || []);
      } catch (err) {
        console.error(err);
        toast({ title: "❌ Error", description: "No se pudieron cargar los vendedores" });
      } finally {
        setLoading(false);
      }
    };

    fetchSellers();
  }, []);

  if (loading) {
    return <p className="text-gray-300">Cargando vendedores...</p>;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Vendedores</h1>
          <p className="text-gray-300">Gestiona tu equipo de ventas y comerciales</p>
        </div>
      </motion.div>

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.1 }}
  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
>

     {sellers.map((seller, index) => (
    <motion.div
      key={seller.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 * index }}
      className="rounded-xl p-6 shadow-lg card-hover"
      style={{ backgroundColor: "#095A8E" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              {seller.name} {seller.lastName}
            </h3>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                seller.status === "active"
                  ? "bg-green-500/30 text-green-200"
                  : "bg-red-500/30 text-red-200"
              }`}
            >
              {seller.status === "active" ? "Activo" : "Inactivo"}
            </span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center text-white/90">
          <Mail className="w-4 h-4 mr-2 text-orange-400" />
          <span className="text-sm">{seller.email}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center">
          <p className="text-2xl font-bold text-white">
            {seller.totalReservas}
          </p>
          <p className="text-orange-200 text-xs">Reservas</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-300">{seller.role}</p>
         
        </div>
      </div>

      {/* Botón */}
      <div className="flex space-x-2">
        <Button
          size="sm"
          onClick={() => {
            setSelectedSeller(seller);
            setShowModal(true);
          }}
          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-colors"
        >
          <Edit className="w-4 h-4 mr-1" />
          Ventas/Reservas
        </Button>
      </div>
    </motion.div>
  ))}
</motion.div>

{showModal && selectedSeller && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-[90%] max-w-5xl shadow-lg">
      {/* Header del modal */}
      <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2">
        <h2 className="text-sm font-bold text-gray-900">
          
        </h2>
        <button
          className="text-gray-500 hover:text-gray-700 transition-colors"
          onClick={() => setShowModal(false)}
        >
          ✕
        </button>
      </div>

      {/* Aquí reusamos tu componente de reservas */}
      <MyReservations comercialEmail={selectedSeller.email} />
    </div>
  </div>
)}

    </div>
  );
};
  
export default Sellers;


