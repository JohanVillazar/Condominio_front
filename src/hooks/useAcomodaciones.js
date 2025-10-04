import { useState, useEffect, useCallback } from "react";
import { toast } from "@/components/ui/use-toast";
import { getAcomodaciones } from "@/lib/acomodacionesService";

const useAcomodaciones = () => {
  const [acomodaciones, setAcomodaciones] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAcomodaciones();
      setAcomodaciones(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({
        title: "❌ Error al cargar acomodaciones",
        description: error?.message || error?.response?.data?.message || "Error desconocido",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { acomodaciones, loading, refresh: fetch };
};

export default useAcomodaciones;
