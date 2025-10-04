import React from "react";
import { motion } from "framer-motion";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MapPin,
  Users,
  Calendar,
  BarChart3,
  Waves,
  LogOut,
} from "lucide-react";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // 📌 Leer datos del usuario desde sessionStorage
  const user = JSON.parse(sessionStorage.getItem("user")) || {};
  const { name, lastName, email, role } = user;

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { id: "excursions", label: "Buses", icon: MapPin, path: "/admin/excursions" },
     { id: "reservations", label: "Reservas", icon: Calendar, path: "/admin/reservations" },
    { id: "sellers", label: "Comerciales", icon: Users, path: "/admin/sellers" },
    { id: "users", label: "Usuarios", icon: Users, path: "/admin/users" },
    { id: "reports", label: "Metricas", icon: BarChart3, path: "/admin/reports" },
  ];

  const handleLogout = () => {
    sessionStorage.clear(); // 🔥 limpiamos token, user, role
    localStorage.clear();
    navigate("/login"); // redirigir al login
  };
return (
  <motion.aside
    initial={{ x: -300 }}
    animate={{ x: 0 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
    className="w-64 bg-[#DFDFDF] border-r border-gray-300 p-6 flex flex-col"
  >
    {/* Logo */}
    <div className="mb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex items-center space-x-3"
      >
        <div className="w-10 h-10 bg-[#DF5D17] rounded-xl flex items-center justify-center">
          <Waves className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-black">Administrador</h1>
          <p className="text-sm text-gray-700">Panel de Control</p>
        </div>
      </motion.div>
    </div>

    {/* Navegación */}
    <nav className="space-y-2 flex-1">
      {menuItems.map((item, index) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * index }}
          >
            <NavLink
              to={item.path}
              className={`relative w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-[#DF5D17]/10 text-[#DF5D17] border border-[#DF5D17]"
                  : "text-gray-700 hover:bg-gray-200 hover:text-black"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-[#DF5D17]" : "text-gray-600"}`} />
              <span className="font-semibold">{item.label}</span>

              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-2 h-2 bg-[#DF5D17] rounded-full"
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              )}
            </NavLink>
          </motion.div>
        );
      })}
    </nav>

    {/* Perfil + Logout */}
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.8 }}
      className="pt-8 space-y-4"
    >
      <div className="rounded-xl p-4 border border-gray-300 bg-white shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#DF5D17] rounded-full flex items-center justify-center">
            <span className="text-white font-semibold">
              {name ? name.charAt(0).toUpperCase() : "U"}
            </span>
          </div>
          <div>
            <p className="text-black font-medium">
              {name || "Usuario"} {lastName || ""}
            </p>
            <p className="text-gray-600 text-sm">{role || "Sin rol"}</p>
            <p className="text-gray-500 text-xs">{email || "email@ejemplo.com"}</p>
          </div>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Cerrar Sesión
      </button>
    </motion.div>
  </motion.aside>
);
}
  
export default Sidebar;
