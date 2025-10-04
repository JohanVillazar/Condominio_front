import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import axios from 'axios';
import useAcomodaciones from '@/hooks/useAcomodaciones';

const CreateExcursionModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    destino: '',
    fechaInicio: '',
    fechaFin: '',
    maxCapacity: '',
    precioBase: '',
    isActive: true,
    acomodaciones: [],
  });

  // Hook que trae datos del backend
  const {
    acomodaciones: acomodacionesDisponibles,
    loading: loadingAcomodaciones,
  } = useAcomodaciones();

  // Calcular cupos totales
  const totalCupos = useMemo(
    () =>
      formData.acomodaciones.reduce(
        (sum, a) => sum + (a.capacidad || 0),
        0
      ),
    [formData.acomodaciones]
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleAddAcomodacion = (acomodacion) => {
    // Called when user clicks "Agregar" from the select. acomodacion is an object or id.
    if (!acomodacion) return;

    // If only an id was passed, try to resolve object from available acomodaciones
    let item = acomodacion;
    if (typeof acomodacion === 'string' || typeof acomodacion === 'number') {
      item = acomodacionesDisponibles.find(a => (a._id || a.id || a.codigo) === acomodacion);
    }

    if (!item || typeof item !== 'object') return;

    const id = item._id || item.id || item.codigo || null;

    // Prevent duplicates by id (or by full object reference fallback)
    const exists = id
      ? formData.acomodaciones.some(a => (a._id || a.id || a.codigo) === id)
      : formData.acomodaciones.some(a => a === item);
    if (exists) {
      toast({ title: 'Ya seleccionado', description: 'La acomodación ya fue añadida.' });
      return;
    }

    const capacidad = Number(item.capacidad || item.capacidad_personas || 0);
    if (totalCupos + capacidad > 40) {
      toast({
        title: '⚠️ Capacidad máxima alcanzada',
        description: 'No puedes superar los 40 cupos.',
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      acomodaciones: [...prev.acomodaciones, item],
    }));
  };

  const handleRemoveAcomodacion = (index) => {
    setFormData((prev) => ({
      ...prev,
      acomodaciones: prev.acomodaciones.filter((_, i) => i !== index),
    }));
  };

  const [selectedAcomodacionId, setSelectedAcomodacionId] = useState('');

  // Show only acomodaciones not already selected
  const filteredAcomodaciones = useMemo(() => {
    if (!acomodacionesDisponibles) return [];
    const selectedIds = new Set(formData.acomodaciones.map(a => (a._id || a.id || a.codigo)));
    return acomodacionesDisponibles.filter(a => !selectedIds.has(a._id || a.id || a.codigo));
  }, [acomodacionesDisponibles, formData.acomodaciones]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token =
        (typeof window !== 'undefined' &&
          (localStorage.getItem('token') || sessionStorage.getItem('token'))) ||
        null;

      if (!token) {
        toast({
          title: '⚠️ Sesión no válida',
          description:
            'No se encontró token de autenticación. Inicia sesión nuevamente.',
        });
        return;
      }

      const response = await axios.post(
        'http://localhost:4000/api/excursions/excursion-create',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast({
        title: '✅ Excursión creada exitosamente',
        description: response.data.message,
        variant: 'success',
      });

      onClose();
      setFormData({
        nombre: '',
        destino: '',
        fechaInicio: '',
        fechaFin: '',
        maxCapacity: '',
        precioBase: '',
        isActive: true,
        acomodaciones: [],
      });
    } catch (error) {
      toast({
        title: '❌ Error al crear Excursión',
        description: error.response?.data?.message || 'Error desconocido',
      });
    }
  };

  if (typeof window === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-effect rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Nueva Excursión</h2>
              <Button
                onClick={onClose}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nombre */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-white/20"
                  placeholder="Nombre de la Excursión"
                />
              </div>

              {/* Destino */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Destino
                </label>
                <input
                  type="text"
                  name="destino"
                  value={formData.destino}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-white/20"
                  placeholder="Destino"
                />
              </div>

              {/* Fechas */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Fecha Inicio
                  </label>
                  <input
                    type="date"
                    name="fechaInicio"
                    value={formData.fechaInicio}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Fecha Fin
                  </label>
                  <input
                    type="date"
                    name="fechaFin"
                    value={formData.fechaFin}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              {/* Aviso si no hay fechas */}
              {!formData.fechaInicio || !formData.fechaFin ? (
                <p className="flex items-center text-xs text-yellow-400 mt-1">
                  <Info className="w-3 h-3 mr-1" />
                  Puedes crear la excursión sin fechas, recuerda asignarlas más
                  adelante.
                </p>
              ) : null}

              {/* Capacidad y precio */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Capacidad Máxima
                  </label>
                  <input
                    type="number"
                    name="maxCapacity"
                    value={formData.maxCapacity}
                    onChange={handleChange}
                    required
                    min="1"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-white/20"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Precio Base
                  </label>
                  <input
                    type="number"
                    name="precioBase"
                    value={formData.precioBase}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-white/20"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Acomodaciones */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Acomodaciones
                </label>

                {/* Contador de cupos */}
                <p className="text-xs text-gray-400 mb-2">
                  Total cupos asignados:{' '}
                  <span className="font-bold">{totalCupos}</span> / 40
                </p>

                {/* Selector de acomodaciones (ComboBox) */}
             
                <div className="flex items-center space-x-2">
                  <div className="flex-1">
                    <select
                      value={selectedAcomodacionId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedAcomodacionId(val);
                        if (!val) return;
                        // auto add and reset select
                        handleAddAcomodacion(val);
                        setSelectedAcomodacionId('');
                      }}
                      className="w-full mt-2 bg-black/50 border border-white/10 rounded-lg text-white px-3 py-2"
                    >
                      <option value="">-- Seleccionar --</option>
                      {filteredAcomodaciones.map((a) => (
                        <option key={a._id || a.id || a.codigo} value={a._id || a.id || a.codigo}>
                          {`${a.tipo} - ${a.nomenclatura} (${a.capacidad} cupos)`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Add button removed: select auto-adds on change */}
                </div>

                {/* Lista de seleccionadas */}
                {formData.acomodaciones.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {formData.acomodaciones.map((a, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between bg-white/5 p-2 rounded-lg text-sm text-white"
                      >
                        <span>
                          {a.tipo} - {a.nomenclatura} ({a.capacidad} cupos)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAcomodacion(index)}
                          className="text-red-400 hover:text-red-600 text-xs"
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Activa */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="mr-2"
                />
                <label className="text-sm font-medium text-gray-300">
                  Activa
                </label>
              </div>

              {/* Botones */}
              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  onClick={onClose}
                  variant="outline"
                  className="flex-1 bg-white/5 hover:bg-white/10 border-white/10"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Crear
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CreateExcursionModal;


