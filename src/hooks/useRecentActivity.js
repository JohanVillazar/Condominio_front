
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export default function useRecentActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = (typeof window !== 'undefined' && sessionStorage.getItem('token')) || null;
      if (!token) {
        throw new Error('No token found');
      }

      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get('http://localhost:4000/api/dashboard/activities', { headers });
      setActivities(res.data);
    } catch (err) {
      setError(err);
      console.error('❌ Error al obtener actividades:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  return { activities, loading, error, refresh: fetchActivities };
}
