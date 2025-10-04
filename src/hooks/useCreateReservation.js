import { useCallback, useState } from "react";
const API_BASE = window.__API_BASE__ || "http://localhost:4000";

export default function useCreateReservation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const createReservation = useCallback(async ({ payload, comprobante, token }) => {
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();

      Object.entries(payload).forEach(([key, value]) => {
        if (key === "acomodaciones" && Array.isArray(value)) {
          value.forEach((item) => {
            const id = typeof item === "object" ? item.id : item;
            formData.append("acomodaciones[]", id);
          });
        } else if (Array.isArray(value) || typeof value === "object") {
          formData.append(key, JSON.stringify(value));
        } else if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      if (comprobante) {
        formData.append("referencia", comprobante);
      }

      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${API_BASE}/api/reservation/reservations-create`, {
        method: "POST",
        headers,
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Error al crear reserva");

      return { ok: true, data };
    } catch (err) {
      console.error("createReservation error:", err);
      setError(err.message || "Error al crear reserva");
      return { ok: false, error: err };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createReservation, loading, error };
}
