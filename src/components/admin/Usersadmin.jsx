import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";

const Usersadmin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get("http://localhost:4000/api/users/employees", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUsers(res.data.data || []);
      } catch (error) {
        console.error("Error al obtener usuarios:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  // Acción para inactivar usuario (ajusta el endpoint si es otro)
  const handleInactivate = async (userId) => {
    try {
      await axios.patch(
        `http://localhost:4000/api/users/${userId}/inactivate`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Actualizar la lista sin recargar toda la página
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isActive: false } : u))
      );
    } catch (error) {
      console.error("Error al inactivar usuario:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Usuarios</h1>
        <p className="text-gray-600">Gestiona los usuarios del sistema</p>
      </motion.div>

      {/* Contenedor tabla */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white border border-orange-400 rounded-xl shadow-lg"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Lista de Usuarios</h2>
            <button className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              Crear Usuario
            </button>
          </div>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center text-gray-500 p-6">Cargando usuarios...</p>
          ) : users.length === 0 ? (
            <p className="text-center text-gray-500 p-6">No hay usuarios registrados</p>
          ) : (
            <table className="w-full text-sm text-left text-gray-800 border-t border-orange-400">
              <thead className="text-xs uppercase bg-orange-100 text-orange-700">
                <tr>
                  <th className="px-6 py-3 border-b border-orange-300">Nombre</th>
                  <th className="px-6 py-3 border-b border-orange-300">Email</th>
                  <th className="px-6 py-3 border-b border-orange-300">Rol</th>
                  <th className="px-6 py-3 border-b border-orange-300">Fecha de Creación</th>
                  <th className="px-6 py-3 border-b border-orange-300 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr
                    key={user.id}
                    className={`hover:bg-orange-50 ${
                      idx % 2 === 0 ? "bg-white" : "bg-orange-50/40"
                    }`}
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                      {user.name} {user.lastName}
                    </td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4 font-semibold text-orange-600">{user.role}</td>
                    <td className="px-6 py-4">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user.isActive ? (
                        <button
                          onClick={() => handleInactivate(user.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-semibold transition-colors"
                        >
                          Inactivar
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">Inactivo</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </div>
  );
};
export default Usersadmin;



