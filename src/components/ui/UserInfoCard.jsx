import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function UserInfoCard({ user, onLogout }) {
    const navigate = useNavigate();
      const handleLogout = () => {
    // limpiar tokens
    sessionStorage.removeItem("token");
    localStorage.removeItem("token");
    sessionStorage.removeItem("user");
    localStorage.removeItem("user");

    // redirigir al login
    navigate("/login");
  };
  // 👇 Early return seguro
  if (!user) {
    return (
      <div className="glass-effect p-4 rounded-xl flex items-center justify-center text-gray-400">
        Cargando usuario...
      </div>
    );
  }

  return (
    <div className="glass-effect p-4 rounded-xl flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold">
          {user.name?.[0] ?? "?"}
        </div>
        <div>
          <p className="text-white font-semibold">
            {user.name} {user.lastName}
          </p>
          <p className="text-sm text-gray-400">{user.email}</p>
          <span className="text-xs px-2 py-1 rounded-full bg-green-600/20 text-green-300">
            {user.role}
          </span>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center gap-1 text-red-400 hover:text-red-500 transition"
      >
        <LogOut className="w-4 h-4" />
        <span className="text-sm">Salir</span>
      </button>
    </div>
  );
}
