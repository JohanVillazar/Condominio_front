import { useCallback, useEffect, useState } from "react";

const API_BASE = window.__API_BASE__ || "http://localhost:4000";

const toNumber = (v, def = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
};

const useCartera = () => {
  const [reservas, setReservas] = useState([]);
  const [abonosPendientes, setAbonosPendientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => sessionStorage.getItem("token") || localStorage.getItem("token");

  const fetchReservas = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      if (!token) throw new Error("No se encontró un token. Inicia sesión nuevamente.");

      const res = await fetch(`${API_BASE}/api/reservation/reservations-get`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Error al cargar reservas");

      const data = await res.json();
      const arr = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.reservas)
        ? data.reservas
        : Array.isArray(data)
        ? data
        : [];

      setReservas(arr);
    } catch (err) {
      console.error("fetchReservas error:", err);
      setReservas([]);
      setError(err.message || "Error al cargar reservas");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAbonosPendientes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      if (!token) throw new Error("No se encontró un token. Inicia sesión nuevamente.");

      const res = await fetch(`${API_BASE}/api/accounts/pending-payments`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Error al cargar abonos pendientes");

      const data = await res.json();
      const arr = Array.isArray(data?.abonosPendientes) ? data.abonosPendientes : [];
      setAbonosPendientes(arr);
    } catch (err) {
      console.error("fetchAbonosPendientes error:", err);
      setAbonosPendientes([]);
      setError(err.message || "Error al cargar abonos pendientes");
    } finally {
      setLoading(false);
    }
  }, []);

  const approveAbono = useCallback(async (abonoId) => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      if (!token) throw new Error("No se encontró un token. Inicia sesión nuevamente.");

      const res = await fetch(`${API_BASE}/api/accounts/approve-payment/${abonoId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Error al aprobar abono");

      // refresh pending abonos
      await fetchAbonosPendientes();
      return true;
    } catch (err) {
      console.error("approveAbono error:", err);
      setError(err.message || "Error al aprobar abono");
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchAbonosPendientes]);

  useEffect(() => {
    fetchReservas();
  }, [fetchReservas]);

  return {
    reservas,
    abonosPendientes,
    loading,
    error,
    fetchReservas,
    fetchAbonosPendientes,
    approveAbono,
    toNumber,
  };
};

export default useCartera;
