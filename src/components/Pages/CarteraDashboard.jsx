import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList,
  DollarSign,
  CheckCircle2,
  ArrowDownCircle,
  Filter,
} from "lucide-react";

import StatsCard from "@/components/admin/StatsCard";
import UserInfoCard from "@/components/ui/UserInfoCard";
import ModalAbono from "@/components/Pages/ModalAbono";
import { useToast } from "@/components/ui/use-toast";
import useCartera from "@/hooks/useCartera";

export default function CarteraDashboard() {
  const [user, setUser] = useState(null);

  const [filtered, setFiltered] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [loadingLocal, setLoadingLocal] = useState(true);
  const [errorLocal, setErrorLocal] = useState("");
  const [selectedReserva, setSelectedReserva] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ show: false, abono: null });
  const [approving, setApproving] = useState(false);

  const { toast } = useToast();

  // Use cartera hook
  const {
    reservas,
    abonosPendientes,
    loading: loadingHook,
    error: errorHook,
    fetchReservas,
    fetchAbonosPendientes,
    approveAbono,
    toNumber,
  } = useCartera();

  // Load user from session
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

  // Format helpers
  const currency = (v) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(toNumber ? toNumber(v) : Number(v) || 0);

  // keep local loading/error in sync with hook
  useEffect(() => {
    setLoadingLocal(loadingHook);
  }, [loadingHook]);

  useEffect(() => {
    setErrorLocal(errorHook);
  }, [errorHook]);

  useEffect(() => {
    // fetch reservas already run by hook, but allow manual refresh if needed
    // when switching to abonosPendientes, trigger fetch of abonos
    if (activeTab === "abonosPendientes") {
      fetchAbonosPendientes();
    }
  }, [activeTab, fetchAbonosPendientes]);

  // Stats derived from reservas
  const stats = useMemo(() => {
    const total = reservas.length;
    let pendientes = 0;
    let pagadas = 0;
    let abonos = 0;

    for (const r of reservas) {
      const saldo = toNumber(r?.saldo, 0);
      const totalAbonos = toNumber(r?.totalAbonos, 0);
      const estado = (r?.estadoPago || "").toString().toLowerCase();

      if (estado === "pagado" || saldo <= 0) pagadas += 1;
      if (!(estado === "pagado") && saldo > 0) pendientes += saldo;
      abonos += totalAbonos;
    }

    return {
      totalReservas: total,
      saldosPendientes: pendientes,
      pagadas,
      totalAbonos: abonos,
    };
  }, [reservas]);

  // Filtering
  useEffect(() => {
    let next = [];
    if (activeTab === "abonosPendientes") {
      next = abonosPendientes;
    } else {
      next = reservas;
    }
    if (searchTerm) {
      next = next.filter((item) => {
        if (activeTab === "abonosPendientes") {
          return (
            item.reserva?.documento?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.reserva?.codigo_reserva?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        } else {
          return (
            item.documento?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.codigo_reserva?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
      });
    }
    setFiltered(next);
  }, [reservas, abonosPendientes, activeTab, searchTerm]);

  // Approve using hook
  const handleApproveAbono = async (abonoId) => {
    const ok = await approveAbono(abonoId);
    if (ok) {
      toast({ title: "Abono aprobado", description: "El abono ha sido aprobado exitosamente." });
    } else {
      toast({ title: "Error", description: "No se pudo aprobar el abono. Inténtalo de nuevo.", variant: "destructive" });
    }
  };

  const cards = [
    { title: "Total Reservas", value: stats.totalReservas, icon: ClipboardList, color: "from-blue-500 to-cyan-500" },
    { title: "Saldos Pendientes", value: currency(stats.saldosPendientes), icon: DollarSign, color: "from-purple-500 to-pink-500" },
    { title: "Pagadas", value: stats.pagadas, icon: CheckCircle2, color: "from-green-500 to-emerald-500" },
    { title: "Total Abonos", value: currency(stats.totalAbonos), icon: ArrowDownCircle, color: "from-orange-500 to-red-500" },
  ];

  const actions = [
    { id: "all", title: "Todas", description: "Todas las reservas", icon: ClipboardList, color: "from-blue-500 to-cyan-500", onClick: () => setActiveTab("all") },
    { id: "abonosPendientes", title: "Abonos por Aprobar", description: "Revisar abonos", icon: DollarSign, color: "from-purple-500 to-pink-500", onClick: () => setActiveTab("abonosPendientes") },
    { id: "paid", title: "Pagadas", description: "Sin saldo", icon: CheckCircle2, color: "from-green-500 to-emerald-500", onClick: () => setActiveTab("paid") },
  ];

  const LoadingState = (
    <div className="text-white/80 flex items-center gap-2">
      <Filter className="w-4 h-4 animate-spin" />
      Cargando...
    </div>
  );

  const ErrorState = (
    <p className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
      {errorLocal}
    </p>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard Cartera</h1>
          <p className="text-gray-300">CONDOMINIO VISTAMAR</p>
        </div>
        <UserInfoCard user={user} />
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((stat, index) => <StatsCard key={stat.title} {...stat} index={index} />)}
      </motion.div>

      {/* Content + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="lg:col-span-2">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-md font-bold text-white">
                {activeTab === "all" && "Todas las Reservas"}
                {activeTab === "abonosPendientes" && "Abonos por Aprobar"}
                {activeTab === "paid" && "Reservas Pagadas"}
              </h2>
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  placeholder="Buscar por documento o código de reserva"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <div className="text-sm text-gray-300">
                  {filtered.length} resultados
                </div>
              </div>
            </div>

            {loadingLocal && LoadingState}
            {!loadingLocal && errorLocal && ErrorState}

            {!loadingLocal && !errorLocal && (
              <>
                {filtered.length === 0 ? (
                  <p className="text-gray-300">No hay resultados</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-white/10">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-white/5 text-left">
                          {activeTab === "abonosPendientes" ? (
                            <>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Código</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Cliente</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Documento</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Excursión</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Monto</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Método</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Registrado por</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Comprobante</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Acciones</th>
                            </>
                          ) : (
                            <>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Código</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Cliente</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Documento</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Excursión</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Saldo</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Estado Pago</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Total Abonos</th>
                              <th className="p-3 text-sm text-gray-300 font-semibold">Acciones</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {activeTab === "abonosPendientes"
                          ? filtered.map((a) => (
                              <tr key={a.id} className="border-t border-white/10 hover:bg-white/5 transition-colors">
                                <td className="p-2 text-white/90">{a.reserva?.codigo_reserva || "-"}</td>
                                <td className="p-3 text-white/90">{a.reserva?.nombreCliente || "-"}</td>
                                <td className="p-3 text-white/90">{a.reserva?.documento || "-"}</td>
                                <td className="p-3 text-white/90">{a.reserva?.Excursion?.destino || "-"}</td>
                                <td className="p-3 text-emerald-400">{currency(a.monto)}</td>
                                <td className="p-3 text-white/90">{a.metodoPago}</td>
                                <td className="p-3 text-white/90">{a.registradoPorUsuario?.name}</td>
                                <td className="p-3">
                                  {a?.referenciaUrl ? (
                                    <a
                                      href={a.referenciaUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="bg-orange-700/20 hover:bg-yellow-500/20 border border-blue-500/30 hover:border-blue-500/50 text-blue-300 px-3 py-1.5 rounded-md text-sm transition-colors"
                                    >
                                    Comprobante
                                    </a>
                                  ) : (
                                    <span className="text-gray-400 text-sm">No disponible</span>
                                  )}
                                </td>
                                <td className="p-3">
                                  <button
                                    type="button"
                                    className="bg-green-900/20 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-500/50 text-emerald-300 px-3 py-1.5 rounded-md text-sm transition-colors"
                                    onClick={() => setConfirmModal({ show: true, abono: a })}
                                  >
                                    Aprobar Abono
                                  </button>
                                </td>
                              </tr>
                            ))
                          : filtered.map((r) => {
                              const saldo = toNumber(r?.saldo, 0);
                              const totalAbonos = toNumber(r?.totalAbonos, 0);
                              const estado = r?.estadoPago || "-";
                              return (
                                <tr key={r.id || r.codigo_reserva} className="border-t border-white/10 hover:bg-white/5 transition-colors">
                                  <td className="p-3 text-white/90">{r?.codigo_reserva || "-"}</td>
                                  <td className="p-3 text-white/90">{r?.nombreCliente || "-"}</td>
                                  <td className="p-3 text-white/90">{r?.documento || "-"}</td>
                                  <td className="p-3 text-white/90">{r?.Excursion?.destino || "-"}</td>
                                  <td className={saldo > 0 ? "p-3 text-red-400" : "p-3 text-emerald-400"}>{currency(saldo)}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-1 text-xs rounded-md border ${
                                      estado.toLowerCase() === "pagado" || saldo <= 0
                                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                                        : "bg-yellow-500/10 text-yellow-300 border-yellow-500/30"
                                    }`}>
                                      {estado}
                                    </span>
                                  </td>
                                  <td className="p-3 text-white/90">{currency(totalAbonos)}</td>
                                  <td className="p-3">
                                    <button
                                      type="button"
                                      className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white px-3 py-1.5 rounded-md text-sm transition-colors"
                                      onClick={() => {
                                        setSelectedReserva(r);
                                        setIsModalOpen(true);
                                      }}
                                    >
                                      Registrar Abono
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>

        {/* Quick actions */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="glass-effect rounded-xl p-6">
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

      {confirmModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-white mb-4">Confirmar Aprobación</h3>
            <div className="space-y-2 text-white/90">
              <p><strong>Código Reserva:</strong> {confirmModal.abono?.reserva?.codigo_reserva}</p>
              <p><strong>Cliente:</strong> {confirmModal.abono?.reserva?.nombreCliente}</p>
              <p><strong>Documento:</strong> {confirmModal.abono?.reserva?.documento}</p>
              <p><strong>Monto:</strong> {currency(confirmModal.abono?.monto)}</p>
              <p><strong>Método de Pago:</strong> {confirmModal.abono?.metodoPago}</p>
              <p><strong>Registrado por:</strong> {confirmModal.abono?.registradoPorUsuario?.name}</p>
              <p><strong>Observaciones:</strong> {confirmModal.abono?.observaciones || "Sin observaciones"}</p>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setConfirmModal({ show: false, abono: null })}
                disabled={approving}
                className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-500 text-white px-4 py-2 rounded-md"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  setApproving(true);
                  try {
                    await handleApproveAbono(confirmModal.abono.id);
                    setConfirmModal({ show: false, abono: null });
                  } finally {
                    setApproving(false);
                  }
                }}
                disabled={approving}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-md"
              >
                {approving ? "Procesando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
   <ModalAbono
     reserva={selectedReserva}
     onClose={() => {
       setIsModalOpen(false);
       setSelectedReserva(null);
     }}
   />
 )}
    </div>
  );
}