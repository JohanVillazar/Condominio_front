import React, { useEffect, useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { ClipboardList, BedDouble, UserCheck, PlusCircle, Filter, List } from "lucide-react";
import StatsCard from "@/components/admin/StatsCard";
import UserInfoCard from "@/components/ui/UserInfoCard";
import { useToast } from "@/components/ui/use-toast";
import useAcomodaciones from "@/hooks/useAcomodaciones";
import { uploadAcomodacionesXlsx } from "@/lib/acomodacionesService";
import Reservations from "@/components/admin/Reservations";

export default function ReservaDashboard() {
  const [user, setUser] = useState(null);
  const { acomodaciones, loading: loadingAcomodaciones, refresh: refreshAcomodaciones } = useAcomodaciones();
  const [reservas, setReservas] = useState([]);
  const [filteredAcomodaciones, setFilteredAcomodaciones] = useState([]);
  // Pagination for acomodaciones
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [filteredReservas, setFilteredReservas] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingReservas, setLoadingReservas] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("acomodaciones");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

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

  // accomodaciones are loaded via useAcomodaciones hook

  // Fetch reservas
  useEffect(() => {
    async function fetchReservas() {
  setLoadingReservas(true);
      setError("");
      try {
        const token = sessionStorage.getItem("token") || localStorage.getItem("token");
        if (!token) throw new Error("No se encontró un token. Inicia sesión nuevamente.");
        const res = await fetch("http://localhost:4000/api/reservation/reservations-get", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error("Error al cargar reservas");
        const data = await res.json();
        // Debug: log raw response to help identify shape in case of mismatch
        console.debug("reservations raw response:", data);

        // Accept multiple shapes: array directly, { data: [...] }, { reservations: [...] }, { results: [...] }
        let arr = [];
        if (Array.isArray(data)) arr = data;
        else if (Array.isArray(data?.data)) arr = data.data;
        else if (Array.isArray(data?.reservations)) arr = data.reservations;
        else if (Array.isArray(data?.results)) arr = data.results;
        else arr = [];

        // Normalize common fields for rendering
        const normalized = arr.map(r => ({
          id: r.id || r._id || r.codigo_reserva || `${r.codigo_reserva || r.code || Math.random()}`,
          nombreCliente: r.nombreCliente || r.nombre || r.clientName || r.customerName || r.name || '',
          codigo_reserva: r.codigo_reserva || r.code || r.reservationCode || r.codigo || '',
          documento: r.documento || r.document || r.idNumber || r.dni || '',
          // attach original payload for debugging if needed
          __raw: r,
        }));

        setReservas(normalized);
      } catch (err) {
        setReservas([]);
        setError(err.message || "Error al cargar reservas");
      } finally {
        setLoadingReservas(false);
      }
    }
    fetchReservas();
  }, []);

  // File upload handlers for XLSX bulk create
  const handleFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    setSelectedFile(f);
  };

  const handleUploadXlsx = async () => {
    if (!selectedFile) {
      toast({ title: "Seleccione un archivo", description: "Por favor seleccione un archivo .xlsx antes de subir.", variant: "destructive" });
      return;
    }

    // Validate extension
    const name = selectedFile.name || "";
    if (!name.toLowerCase().endsWith(".xlsx")) {
      toast({ title: "Formato no soportado", description: "Solo se permiten archivos .xlsx", variant: "destructive" });
      return;
    }

    // Optional size limit (5 MB)
    const maxSize = 5 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      toast({ title: "Archivo demasiado grande", description: "El archivo debe ser menor a 5 MB", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      // delegate upload to service which handles token/header
      const result = await uploadAcomodacionesXlsx(selectedFile);
      toast({ title: "Subida exitosa", description: result?.message || "Acomodaciones creadas correctamente." });
      setSelectedFile(null);
      // Refrescar lista de acomodaciones usando el hook's refresh
      await refreshAcomodaciones();
    } catch (e) {
      console.error("Error upload xlsx:", e);
      toast({ title: "Error", description: e.message || "No se pudo subir el archivo.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // Filtrar acomodaciones por estado
  useEffect(() => {
    let filtered = acomodaciones.filter(a => ["activo", "ocupado"].includes((a.estado || "").toLowerCase()));
    if (searchTerm) {
      filtered = filtered.filter(a =>
        a.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.codigo?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredAcomodaciones(filtered);
  }, [acomodaciones, searchTerm]);

  // Filtrar reservas
  useEffect(() => {
    let filtered = reservas;
    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.documento?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.codigo_reserva?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredReservas(filtered);
  }, [reservas, searchTerm]);

  // Stats
  const stats = useMemo(() => {
    const totalAcomodaciones = acomodaciones.length;
    const activas = acomodaciones.filter(a => (a.estado || "").toLowerCase() === "activo").length;
    const ocupadas = acomodaciones.filter(a => (a.estado || "").toLowerCase() === "ocupado").length;
    const totalReservas = reservas.length;
    return {
      totalAcomodaciones,
      activas,
      ocupadas,
      totalReservas,
    };
  }, [acomodaciones, reservas]);

  const cards = [
    { title: "Total Acomodaciones", value: stats.totalAcomodaciones, icon: BedDouble, color: "from-blue-500 to-cyan-500" },
    { title: "Activas", value: stats.activas, icon: UserCheck, color: "from-green-500 to-emerald-500" },
    { title: "Ocupadas", value: stats.ocupadas, icon: ClipboardList, color: "from-orange-500 to-red-500" },
    { title: "Total Reservas", value: stats.totalReservas, icon: ClipboardList, color: "from-purple-500 to-pink-500" },
  ];

  // Acciones rápidas estilo CarteraDashboard
  const actions = [
    {
      id: "crear",
      title: "Acomodaciones",
      description: "Cargar",
      icon: PlusCircle,
      color: "from-cyan-500 to-blue-500",
      onClick: () => setActiveTab("crear"),
    },
    {
      id: "acomodaciones",
      title: "Listar Acomodaciones",
      description: "Todas",
      icon: BedDouble,
      color: "from-green-500 to-emerald-500",
      onClick: () => setActiveTab("acomodaciones"),
    },
    {
      id: "reservas",
      title: "Listar Reservas",
      description: "Ver todas las reservas",
      icon: List,
      color: "from-purple-500 to-pink-500",
      onClick: () => setActiveTab("reservas"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard Reservas</h1>
          <p className="text-gray-300">CONDOMINIO VISTAMAR</p>
        </div>
        <UserInfoCard user={user} />
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((stat, index) => <StatsCard key={stat.title} {...stat} index={index} />)}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main content (left, spans 3 cols on large) */}
        <div className="lg:col-span-3 space-y-6">
          {activeTab === "crear" && (
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-4">Crear Acomodación (Carga masiva)</h2>
              <p className="text-gray-300 mb-4">Sube un archivo XLSX con las columnas: <strong>tipo</strong>, <strong>nomenclatura</strong>, <strong>capacidad</strong> y <strong>estado</strong>. El Sistema procesará y creará las acomodaciones.</p>

              <label className="block text-sm text-gray-300 mb-2">Archivo .xlsx</label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="w-full text-sm text-gray-200 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-cyan-600/80 file:text-white hover:file:bg-cyan-700"
              />

              {selectedFile && (
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-sm text-gray-200">Seleccionado: <span className="font-medium">{selectedFile.name}</span></div>
                  <div className="text-sm text-gray-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              )}

              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleUploadXlsx}
                  disabled={uploading}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-md font-semibold"
                >
                  {uploading ? "Subiendo..." : "Subir XLSX"}
                </button>

                <button
                  onClick={() => setSelectedFile(null)}
                  disabled={uploading}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-md"
                >
                  Limpiar
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-3">Sugerencia: usa nuestra plantilla con los encabezados correctos.</p>
            </div>
          )}

          {activeTab === "acomodaciones" && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-4">Todas</h2>
              <div className="mb-2 flex items-center gap-2">
                <Filter className="w-4 h-4 text-cyan-400" />
                <input
                  type="text"
                  placeholder="Buscar acomodación"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              {loadingAcomodaciones ? (
                <div className="text-white/80 flex items-center gap-2"><Filter className="w-4 h-4 animate-spin" />Cargando...</div>
              ) : error ? (
                <p className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">{error}</p>
              ) : filteredAcomodaciones.length === 0 ? (
                <p className="text-gray-300">No hay acomodaciones activas u ocupadas</p>
              ) : (
                <div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredAcomodaciones.slice((page - 1) * pageSize, page * pageSize).map((a) => (
                    <div key={a.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-pink-500 to-violet-500 flex items-center justify-center">
                            <BedDouble className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <div className="text-sm text-gray-300">{(a.tipo || '').toUpperCase()}</div>
                            <div className="text-white font-semibold">{a.nombre || a.nomenclatura} <span className="text-gray-400">{a.codigo}</span></div>
                          </div>
                        </div>
                        <div>
                          <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full font-medium ${((a.estado||'').toLowerCase() === 'disponible' || (a.estado||'').toLowerCase() === 'activo') ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' : 'bg-orange-500/10 text-orange-300 border border-orange-500/30'}`}>
                            {a.estado || 'desconocido'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-cyan-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 1118.88 6.196M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>Capacidad: <span className="font-medium text-white">{a.capacidad ?? a.capacidad_personas ?? '-'}</span></span>
                        </div>
                        <div className="text-xs text-gray-400">{a.codigo}</div>
                      </div>
                    </div>
                    ))}
                  </div>

                  {/* Pagination controls */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-3 py-1 bg-white/5 rounded-md disabled:opacity-50"
                      >Anterior</button>
                      <button
                        onClick={() => setPage(p => Math.min(p + 1, Math.ceil(filteredAcomodaciones.length / pageSize)))}
                        disabled={page >= Math.ceil(filteredAcomodaciones.length / pageSize)}
                        className="px-3 py-1 bg-white/5 rounded-md disabled:opacity-50"
                      >Siguiente</button>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <span>Página</span>
                      <span className="font-medium text-white">{page}</span>
                      <span>de</span>
                      <span className="font-medium text-white">{Math.max(1, Math.ceil(filteredAcomodaciones.length / pageSize))}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-300">Por página</label>
                      <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} className="bg-white/5 rounded-md px-2 py-1 text-white">
                        <option value={4}>4</option>
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "reservas" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="bg-white/5 rounded-xl p-6 border border-white/10">
              <Reservations />
            </motion.div>
          )}
        </div>

  {/* Quick actions (right column - narrower) */}
  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="glass-effect rounded-xl p-4 lg:col-span-1">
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
                  className={`w-full p-3 h-auto text-left bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 rounded-xl ${
                    isActive ? "ring-1 ring-cyan-500/40" : ""
                  }`}
                >
                  <div className="flex items-center space-x-4 w-full">
                    <div className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-white font-medium">{action.title}</h3>
                      <p className="text-gray-400 text-sm">{action.description}</p>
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


