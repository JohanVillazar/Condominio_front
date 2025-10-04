import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, MapPin, Calendar, Activity } from "lucide-react";
import StatsCard from "@/components/admin/StatsCard";
import RecentActivity from "@/components/admin/RecentActivity";
import QuickActions from "@/components/admin/QuickActions";
import useDashboardStats from "@/hooks/useDashboardStats";
import useRecentActivity from "@/hooks/useRecentActivity";

const Dashboard = () => {
  const { stats, loading, error } = useDashboardStats();
  const { activities, loading: activitiesLoading } = useRecentActivity();

  // Datos por defecto para evitar errores si stats es undefined
  const defaultStats = {
    reservasActivas: 0,
    reservasHoy: 0,
    excursionesActivas: 0,
    comerciales: 0,
    ...stats // Spread para sobreescribir con los valores reales si existen
  };

  const cards = [
    {
      title: "Total Reservas Activas",
      value: defaultStats.reservasActivas,
      trend: "",
      icon: Activity,
    },
    {
      title: "Reservas Hoy",
      value: defaultStats.reservasHoy,
      trend: "",
      icon: Calendar,
    },
    {
      title: "Excursiones Activas",
      value: defaultStats.excursionesActivas,
      change: "+2",
      trend: "up",
      icon: MapPin,
    },
    {
      title: "Comerciales",
      value: defaultStats.comerciales,
      change: "0%",
      trend: "neutral",
      icon: Users,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foreground">Cargando dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-destructive">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">CONDOMINIO VISTAMAR</p>
      </motion.div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-2"
        >
          <RecentActivity />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <QuickActions />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;