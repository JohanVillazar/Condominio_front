import React, { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from "recharts";
import { motion } from "framer-motion";

const Reports = () => {
  const [period, setPeriod] = useState("mes"); // default: mes
  const [reservasData, setReservasData] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ["#e75410ff", "#1266acff", "#10b981", "#170f86ff", "#8b5cf6", "#ec4899"];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await fetch(
          `http://localhost:4000/api/dashboard/metrics-employess?period=${period}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();

        // asegurar que reservas sea numérico
        const formatted = data.map((item) => ({
          ...item,
          reservas: Number(item.reservas),
        }));

        setReservasData(formatted);
        setLoading(false);
      } catch (error) {
        console.error("Error cargando métricas:", error);
      }
    };

    fetchData();
  }, [period]);

  // top 5 comerciales para el Pie
  const topComerciales = [...reservasData]
    .sort((a, b) => b.reservas - a.reservas)
    .slice(0, 5);

  const ingresosMensuales = [
    { mes: "Enero", ingresos: 1500 },
    { mes: "Febrero", ingresos: 2200 },
    { mes: "Marzo", ingresos: 1800 },
    { mes: "Abril", ingresos: 2500 },
    { mes: "Mayo", ingresos: 2700 },
    { mes: "Junio", ingresos: 3200 },
  ];

  const totalIngresos = ingresosMensuales.reduce((acc, m) => acc + m.ingresos, 0);

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Métricas</h1>
          <p className="text-gray-600">Visualiza el rendimiento de tu equipo</p>
        </div>

        {/* Filtro */}
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
        >
          <option value="dia">Hoy</option>
          <option value="semana">Esta Semana</option>
          <option value="mes">Este Mes</option>
        </select>
      </div>

      {/* GRID */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* Gráfico 1 – Barras */}
        <div className="bg-gray-100 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Reservas por Comercial
          </h2>
          <div className="h-72">
            {loading ? (
              <p className="text-gray-500">Cargando...</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reservasData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                  <XAxis dataKey="name" stroke="#555" />
                  <YAxis stroke="#555" />
                  <Tooltip />
                  <Bar dataKey="reservas" radius={[6, 6, 0, 0]}>
                    {reservasData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Gráfico 2 – Pie */}
        <div className="bg-gray-100 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Comerciales</h2>
          <div className="h-72">
            {loading ? (
              <p className="text-gray-500">Cargando...</p>
            ) : (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={topComerciales}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    dataKey="reservas"
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {topComerciales.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Gráfico 3 – Card ingresos */}
        <div className="bg-gray-100 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            💰 Ingresos Estimados (Pagados)
          </h2>
          <p className="text-4xl font-bold text-green-600">
            ${totalIngresos.toLocaleString()}
          </p>
          <span className="text-gray-500">Periodo: Mensual</span>
        </div>

        {/* Gráfico 4 – Línea comparativa */}
        <div className="bg-gray-100 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Comparativa de Ventas (Meses)
          </h2>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={ingresosMensuales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                <XAxis dataKey="mes" stroke="#555" />
                <YAxis stroke="#555" />
                <Tooltip formatter={(value) => [`$${value}`, "Ingresos"]} />
                <Line
                  type="monotone"
                  dataKey="ingresos"
                  stroke="#f97316"
                  strokeWidth={3}
                  dot={{ fill: "#f97316" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default Reports;







