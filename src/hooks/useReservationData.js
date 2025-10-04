import { useCallback, useEffect, useState } from "react";

const API_BASE = window.__API_BASE__ || "http://localhost:4000";

export default function useReservationData() {
  const [excursions, setExcursions] = useState([]);
  const [accommodations, setAccommodations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = sessionStorage.getItem("token");
      const baseHeaders = token ? { Authorization: `Bearer ${token}` } : {};

      const [exRes, acRes] = await Promise.all([
        fetch(`${API_BASE}/api/excursions/excursion-rerserve`, { headers: baseHeaders }),
        fetch(`${API_BASE}/api/accomodations/get-all`, { headers: baseHeaders }),
      ]);

      const exJson = await exRes.json().catch(() => ({}));
      const acJson = await acRes.json().catch(() => ({}));

      if (exRes.ok) {
        const exList = Array.isArray(exJson?.data)
          ? exJson.data
          : Array.isArray(exJson?.excursiones)
          ? exJson.excursiones
          : Array.isArray(exJson)
          ? exJson
          : [];
        setExcursions(exList);
      } else {
        console.error("Excursions fetch failed:", exJson);
        setExcursions([]);
      }

      if (acRes.ok) {
        const acList = Array.isArray(acJson?.data)
          ? acJson.data
          : Array.isArray(acJson?.acomodaciones)
          ? acJson.acomodaciones
          : Array.isArray(acJson)
          ? acJson
          : [];
        setAccommodations(acList);
      } else {
        console.error("Accommodations fetch failed:", acJson);
        setAccommodations([]);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "Error fetching reservation data");
      setExcursions([]);
      setAccommodations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAccommodationsByExcursion = useCallback(async (excursionId) => {
    if (!excursionId) return [];
    try {
      const token = sessionStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_BASE}/api/excursions/byexcursion/${excursionId}`, { headers });
      const data = await res.json().catch(() => ({}));
      const list = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.acomodaciones)
        ? data.acomodaciones
        : Array.isArray(data)
        ? data
        : [];
      // update local accommodations with the returned list
      setAccommodations(list);
      return list;
    } catch (err) {
      console.error('Error fetching accommodations for excursion:', err);
      return [];
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { excursions, accommodations, loading, error, refresh: fetchAll, fetchAccommodationsByExcursion, setAccommodations };
}
