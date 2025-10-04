// src/components/Commercial/CreateReservationForm.jsx
import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from '@/components/ui/use-toast';
import useReservationData from '@/hooks/useReservationData';
import useCreateReservation from '@/hooks/useCreateReservation';

export default function CreateReservationForm() {
  // Remote data (fetched via hook)
  // Helper para mapear distintos posibles nombres de campos
  const pickFirst = (obj, keys) => {
    for (const k of keys) {
      if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
    }
    return undefined;
  };
  // Only list accommodations with "active" status
  const isActiveValue = (val) => {
    const s = (val ?? "").toString().trim().toLowerCase();
    return s === "activo" || s === "activa" || s === "active" || s === "enabled";
  };

  const isActiveAccommodation = (ac) => {
    if (!ac) return false;
    const flag = pickFirst(ac, ["activo", "enabled", "isActive", "active"]);
    if (typeof flag === "boolean") return flag === true;
    const status = pickFirst(ac, ["estado", "status", "state", "estadoAcomodacion", "estado_acomodacion"]);
    if (status !== undefined) return isActiveValue(status);
    return false;
  };

  const { excursions, accommodations, loading: loadingData, error: dataError, refresh, fetchAccommodationsByExcursion } = useReservationData();
  const { createReservation, loading: creating } = useCreateReservation();

  // Selected acomodaciones (objects) using same pattern as CreateExcursionModal
  const [selectedAcomodacionId, setSelectedAcomodacionId] = useState("");
  const [selectedAcomodaciones, setSelectedAcomodaciones] = useState([]);

  // Form state
  const [form, setForm] = useState({
    excursionId: "",
    nombreCliente: "",
    tipoDocumento: "CC",
    documento: "",
    fechaNacimiento: "",
    telefono: "",
    precioBase: "",
    primerAbono: "",
    primerAbonoMetodo: "",
    primerAbonoObservaciones: "",
    acomodacionIds: [],
    acompanantes: [],
  });

  const [acompanante, setAcompanante] = useState({
    nombre: "",
    tipoDocumento: "CC",
    documento: "",
    fechaNacimiento: "",
  });

  // Nuevo estado para archivo comprobante
  const [comprobante, setComprobante] = useState(null);

  // Handlers
  const handleChange = (e) => {
    const name = e.target.name;
    // handle multiple select
    if (e.target.multiple) {
      const values = Array.from(e.target.selectedOptions).map((o) => o.value);
      setForm((prev) => ({ ...prev, [name]: values }));
      return;
    }

    const value = e.target.value;
    setForm((prev) => ({ ...prev, [name]: value }));

    // If excursion changes, fetch accommodations linked to it
    if (name === "excursionId") {
      const id = value;
      if (id) fetchAccommodationsByExcursion(id);
      else refresh();
      // clear selected acomodaciones when excursion changes
      setForm((prev) => ({ ...prev, acomodacionIds: [] }));
      setSelectedAcomodaciones([]);
      setSelectedAcomodacionId("");
    }
  };

  const handleFileChange = (e) => {
    setComprobante(e.target.files[0]);
  };

  const resolveAcomodacionById = (id) => {
    return accommodations.find((a) => (a._id || a.id || a.codigo) === id) || null;
  };

  const handleAddSelectedAcomodacion = (acomodacion) => {
    if (!acomodacion) return;
    let item = acomodacion;
    if (typeof acomodacion === 'string' || typeof acomodacion === 'number') {
      item = resolveAcomodacionById(acomodacion);
    }
    if (!item || typeof item !== 'object') return;

    const id = item._id || item.id || item.codigo || null;
    const exists = id
      ? selectedAcomodaciones.some((a) => (a._id || a.id || a.codigo) === id)
      : selectedAcomodaciones.some((a) => a === item);
    if (exists) {
      toast({ title: 'Ya seleccionado', description: 'La acomodación ya fue añadida.' });
      return;
    }

    setSelectedAcomodaciones((prev) => [...prev, item]);
    setForm((prev) => ({ ...prev, acomodacionIds: [...(prev.acomodacionIds || []), id] }));
  };

  const handleRemoveSelectedAcomodacion = (index) => {
    setSelectedAcomodaciones((prev) => {
      const next = prev.filter((_, i) => i !== index);
      // update form acomodacionIds
      const nextIds = next.map((a) => a._id || a.id || a.codigo);
      setForm((f) => ({ ...f, acomodacionIds: nextIds }));
      return next;
    });
  };

  // If form.acomodacionIds is prefilled (edit mode) or accommodations list loads, sync selectedAcomodaciones
  React.useEffect(() => {
    if (Array.isArray(form.acomodacionIds) && form.acomodacionIds.length > 0 && accommodations && accommodations.length > 0) {
      const resolved = form.acomodacionIds.map((id) => resolveAcomodacionById(id)).filter(Boolean);
      setSelectedAcomodaciones(resolved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accommodations]);

  const handleAddAcompanante = () => {
    if (!acompanante.nombre) return;
    setForm({
      ...form,
      acompanantes: [...form.acompanantes, acompanante],
    });
    setAcompanante({
      nombre: "",
      tipoDocumento: "CC",
      documento: "",
      fechaNacimiento: "",
    });
  };

  const handleRemoveAcompanante = (index) => {
    setForm((prev) => ({
      ...prev,
      acompanantes: prev.acompanantes.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      excursionId: form.excursionId,
      precioBase: form.precioBase ? Number(form.precioBase) : undefined,
      primerAbono: form.primerAbono ? Number(form.primerAbono) : undefined,
      acompanantes: Array.isArray(form.acompanantes) ? form.acompanantes : [],
      acomodaciones: form.acomodacionIds || [],
    };

    // remove internal usage field
    delete payload.acomodacionIds;

    try {
      const token = sessionStorage.getItem('token');
      const result = await createReservation({ payload, comprobante, token });
      if (!result.ok) throw result.error || new Error('Error al crear reserva');

      toast({ title: ' Reserva creada', description: `La reserva de ${form.nombreCliente} fue registrada con éxito.` });

      // Reset form
      setForm({
        excursionId: "",
        nombreCliente: "",
        tipoDocumento: "CC",
        documento: "",
        fechaNacimiento: "",
        telefono: "",
        precioBase: "",
        primerAbono: "",
        primerAbonoMetodo: "",
        primerAbonoObservaciones: "",
        acomodacionIds: [],
        acompanantes: [],
      });
      setComprobante(null);
      // refresh data if needed
      refresh();
    } catch (err) {
      toast({ title: '❌ Error', description: err.message || 'Error al crear reserva', variant: 'destructive' });
    }
  };

  // Render
  return (
    <Card className="bg-gray-900/80 border border-gray-700 text-white shadow-lg">
      <CardContent className="p-6">
        <h2 className="text-xl font-bold mb-4">Crear Reserva</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Excursión */}
          <div>
            <Label className="text-gray-300">Excursión</Label>
            <select
              name="excursionId"
              value={form.excursionId}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600"
              required
            >
              <option value="">Seleccione...</option>
              {excursions.map((ex, idx) => {
                const id = pickFirst(ex, ["id", "_id", "uuid", "excursionId"]);
                const name = pickFirst(ex, ["name", "nombre", "title"]);
                const destination = pickFirst(ex, ["destination", "destino"]);
                const available = pickFirst(ex, [
                  "availableSpaces",
                  "available_spaces",
                  "cuposDisponibles",
                  "cupos_disponibles",
                  "cupos",
                ]);

                const labelParts = [name, destination, available !== undefined ? `${available} disp.` : undefined].filter(Boolean);

                return (
                  <option key={id ?? idx} value={id ?? ""}>
                    {labelParts.length ? labelParts.join(" | ") : "Sin datos"}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Cliente */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Nombre Cliente</Label>
              <Input name="nombreCliente" value={form.nombreCliente} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" required />
            </div>
            <div>
              <Label className="text-gray-300">Tipo Documento</Label>
              <select name="tipoDocumento" value={form.tipoDocumento} onChange={handleChange} className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600">
                <option value="CC">CC</option>
                <option value="TI">TI</option>
                <option value="CE">CE</option>
              </select>
            </div>
            <div>
              <Label className="text-gray-300">Documento</Label>
              <Input name="documento" value={form.documento} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" required />
            </div>
            <div>
              <Label className="text-gray-300">Fecha Nacimiento</Label>
              <Input type="date" name="fechaNacimiento" value={form.fechaNacimiento} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" required />
            </div>
            <div>
              <Label className="text-gray-300">Teléfono</Label>
              <Input name="telefono" value={form.telefono} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" />
            </div>
          </div>


          {/* Pagos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Precio Base</Label>
              <Input type="number" name="precioBase" value={form.precioBase} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" />
            </div>
            <div>
              <Label className="text-gray-300">Primer Abono</Label>
              <Input type="number" name="primerAbono" value={form.primerAbono} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" />
            </div>
            <div>
              <Label className="text-gray-300">Método Abono</Label>
              <Input name="primerAbonoMetodo" value={form.primerAbonoMetodo} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" />
            </div>
            <div className="col-span-2">
              <Label className="text-gray-300">Observaciones</Label>
              <Input name="primerAbonoObservaciones" value={form.primerAbonoObservaciones} onChange={handleChange} className="bg-gray-800 text-white border-gray-600" />
            </div>
          </div>

          {/* 📂 Nuevo campo archivo */}
          <div>
            <Label className="text-gray-300">Comprobante Abono</Label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600"
            />
          </div>

          {/* Acompañantes */}
          <div>
            <h3 className="font-semibold mt-4 text-gray-200">Acompañantes</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-2">
              <Input
                placeholder="Nombre"
                value={acompanante.nombre}
                onChange={(e) => setAcompanante({ ...acompanante, nombre: e.target.value })}
                className="bg-gray-800 text-white border-gray-600"
              />
              <select
                value={acompanante.tipoDocumento}
                onChange={(e) => setAcompanante({ ...acompanante, tipoDocumento: e.target.value })}
                className="p-2 rounded bg-gray-800 text-white border border-gray-600"
              >
                <option value="CC">CC</option>
                <option value="TI">TI</option>
                <option value="CE">CE</option>
              </select>
              <Input
                placeholder="Documento"
                value={acompanante.documento}
                onChange={(e) => setAcompanante({ ...acompanante, documento: e.target.value })}
                className="bg-gray-800 text-white border-gray-600"
              />
              <Input
                type="date"
                value={acompanante.fechaNacimiento}
                onChange={(e) => setAcompanante({ ...acompanante, fechaNacimiento: e.target.value })}
                className="bg-gray-800 text-white border-gray-600"
              />
            </div>
            <Button type="button" className="mt-2 bg-blue-600 hover:bg-blue-700" onClick={handleAddAcompanante}>
              Agregar Acompañante
            </Button>

            {form.acompanantes.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-gray-300">
                {form.acompanantes.map((a, idx) => (
                  <li key={idx} className="flex items-center justify-between">
                    <span>
                      {a.nombre} - {a.tipoDocumento} {a.documento}
                    </span>
                    <Button
                      type="button"
                      onClick={() => handleRemoveAcompanante(idx)}
                      className="ml-3 h-6 px-2 text-xs bg-red-600 hover:bg-red-700"
                    >
                      Eliminar
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* Acomodación */}
          <div>
            <Label className="text-gray-300">Acomodaciones</Label>
            <div className="flex items-center space-x-2">
              <div className="flex-1">
                <select
                  value={selectedAcomodacionId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedAcomodacionId(val);
                    if (!val) return;
                    // auto add and reset select
                    handleAddSelectedAcomodacion(val);
                    setSelectedAcomodacionId('');
                  }}
                  className="w-full mt-2 bg-gray-800 border border-gray-600 rounded p-2 text-white"
                >
                  <option value="">-- Seleccionar --</option>
                  {accommodations
                    .filter(isActiveAccommodation)
                    .sort((a, b) => {
                      const ta = (pickFirst(a, ["type", "tipo"]) ?? "").toString();
                      const tb = (pickFirst(b, ["type", "tipo"]) ?? "").toString();
                      return ta.localeCompare(tb, undefined, { numeric: true, sensitivity: "base" });
                    })
                    .map((ac) => {
                      const id = pickFirst(ac, ["id", "_id", "uuid", "accommodationId", "accomodationId"]);
                      const type = pickFirst(ac, ["type", "tipo"]);
                      const nomenclature = pickFirst(ac, ["nomenclature", "nomenclatura", "code", "codigo"]);
                      const capacity = pickFirst(ac, ["capacity", "capacidad", "cupos"]);
                      const labelParts = [type, nomenclature, capacity !== undefined ? `Cap: ${capacity}` : undefined].filter(Boolean);
                      return (
                        <option key={id} value={id}>
                          {labelParts.length ? labelParts.join(" | ") : "Sin datos"}
                        </option>
                      );
                    })}
                </select>
              </div>
            </div>

            {/* Lista de seleccionadas */}
            {selectedAcomodaciones.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-gray-300">
                {selectedAcomodaciones.map((a, index) => (
                  <li key={index} className="flex items-center justify-between bg-white/5 p-2 rounded-lg">
                    <span>
                      {a.tipo || pickFirst(a, ['type'])} - {a.nomenclatura || a.code || ''} ({a.capacidad || a.capacity || 0} cupos)
                    </span>
                    <Button type="button" onClick={() => handleRemoveSelectedAcomodacion(index)} className="ml-3 h-6 px-2 text-xs bg-red-600 hover:bg-red-700">
                      Eliminar
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
            Guardar Reserva
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}