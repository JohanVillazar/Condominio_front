// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al iniciar sesión");

      // 🔑 Guardar token, rol y usuario
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem("token", data.token);
      storage.setItem("role", data.user.role);
      storage.setItem("user", JSON.stringify(data.user));

      // 🔀 Redirigir según rol
      switch (data.user.role) {
        case "Administrador":
          navigate("/admin/dashboard");
          break;
        case "Comercial":
          navigate("/comercial/dashboard");
          break;
        case "Cartera":
          navigate("/cartera/dashboard");
          break;
        case "Reservas":
          navigate("/reservas/dashboard");
          break;
        default:
          throw new Error("Rol de usuario no reconocido");
      }
    } catch (err) {
      console.error("Error en login:", err);
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };




  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">

      {/* Contenedor principal con patrón de fondo sutil */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]"></div>

      {/* Caja de contenido */}
      <div className="w-full max-w-md px-4">
        <div className="bg-white/90 backdrop-blur-sm border border-gray-200/80 rounded-2xl shadow-xl p-8 sm:p-12">
          <div className="flex flex-col items-center mb-8">
            {/* Logo */}
            <img 
              src="/vistamar.png" 
              alt="Vistamar Logo" 
              className="h-24 w-auto mb-4" // Ajusta la altura aquí
            />

            {/* Título y Subtítulo */}
            <h1 className="text-3xl font-bold text-gray-800">
             
            </h1>
            <p className="text-gray-500 mt-2">
              Ingresa tus credenciales para acceder
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campo de Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                required
              />
            </div>

            {/* Campo de Contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                required
              />
            </div>

            {/* Opciones y Olvido de Contraseña */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={remember} 
                  onChange={(e) => setRemember(e.target.checked)} 
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label className="text-gray-600">Recuérdame</label>
              </div>
              <a
                href="#" // Cambiado para evitar navegación no deseada
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Botón de Ingreso */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verificando..." : "Ingresar al Sistema"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
