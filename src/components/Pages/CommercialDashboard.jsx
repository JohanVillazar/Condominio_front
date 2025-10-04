import React from "react";
import { useState, useEffect } from "react";

import { motion } from "framer-motion";
import { Activity, Calendar, MapPin, Users, Plus, ClipboardList, BedDouble, List } from "lucide-react";
import StatsCard from "@/components/admin/StatsCard";
import CreateReservationForm from "@/components/Pages/CreateReservationForm";
import MyReservations from "@/components/Pages/MyReservations";
import ExcursionList from "@/components/admin/Excursions";
import AccommodationsList from "@/components/Pages/AccommodationsList";
import UserInfoCard from "@/components/ui/UserInfoCard"
import useCommercialStats from '@/hooks/useCommercialStats';

const CommercialDashboard = () => {
  // Active panel: create | my | excursions | accommodations
  const [activeTab, setActiveTab] = useState("create");
  const [user, setUser] = useState(null);

  // Traer el usuario del sessionStorage
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Error parsing user from sessionStorage:", err);
      }
    }
  }, []);

  const { stats, loading: statsLoading, error: statsError, refresh } = useCommercialStats();

  const cards = [
    {
      title: "Mis Reservas",
      value: stats.misReservas,
      icon: ClipboardList,
      color: "from-blue-500 to-cyan-500",
    },
    {
      title: "Excursiones Activas",
      value: stats.excursionesActivas,
      icon: MapPin,
      color: "from-purple-500 to-pink-500",
    },
    {
      title: "Acomodaciones Disponibles",
      value: stats.acomodacionesDisponibles,
      icon: BedDouble,
      color: "from-green-500 to-emerald-500",
    },

  ];

  const actions = [
    {
      id: "create",
      title: "Vender Cupos",
      description: "Registrar una nueva reserva",
      icon: Plus,
      color: "from-blue-500 to-cyan-500",
      onClick: () => setActiveTab("create"),
    },
    {
      id: "my",
      title: "Mis Reservas",
      description: "Ver mis reservas",
      icon: ClipboardList,
      color: "from-green-500 to-emerald-500",
      onClick: () => setActiveTab("my"),
    },
    {
      id: "excursions",
      title: "Buses",
      description: "Buses Disponibilidad",
      icon: MapPin,
      color: "from-purple-500 to-pink-500",
      onClick: () => setActiveTab("excursions"),
    },
    {
      id: "accommodations",
      title: "Acomodaciones Disponibles",
      description: "Lista de Acomodaciones",
      icon: BedDouble,
      color: "from-orange-500 to-red-500",
      onClick: () => setActiveTab("accommodations"),
    },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "create":
        return <CreateReservationForm />;
      case "my":
        return <MyReservations />;
      case "excursions":
        return <ExcursionList />;
      case "accommodations":
        return <AccommodationsList />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header con UserInfoCard */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Dashboard Comercial
          </h1>
          <p className="text-gray-300">VISTAMAR</p>
        </div>

        {/* 🔹 User info top-right */}
        <UserInfoCard user={user} />
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {cards.map((stat, index) => (
          <StatsCard key={stat.title} {...stat} index={index} />
        ))}
      </motion.div>

      {/* Content + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-2"
        >
          {renderContent()}
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass-effect rounded-xl p-6"
        >
          <h2 className="text-xl font-bold text-white mb-6">Acciones Rápidas</h2>
          <div className="space-y-4">
            {actions.map((action, idx) => {
              const Icon = action.icon;
              const isActive = activeTab === action.id;
              return (
                <motion.button
                  key={action.id}
                  type="button"
                  onClick={action.onClick}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 * idx }}
                  className={`w-full p-4 h-auto text-left bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 rounded-xl ${
                    isActive ? "ring-1 blue-500/40" : ""
                  }`}
                >
                  <div className="flex items-center space-x-4 w-full">
                    <div
                      className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-xl flex items-center justify-center`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-white font-medium">
                        {action.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {action.description}
                      </p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CommercialDashboard;
