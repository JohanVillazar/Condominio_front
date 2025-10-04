import { useState } from "react";

export default function ModalAbono({ reserva, onClose, onAbonoRegistrado }) {
  const [formData, setFormData] = useState({
    monto: "",
    metodoPago: "",
    observaciones: "",
    reservaId: reserva?.id || reserva?._id || reserva?.codigo_reserva,
  });
  const [file, setFile] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const token = sessionStorage.getItem("token");
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    const fd = new FormData();
    fd.append("reservaId", formData.reservaId);
    fd.append("monto", formData.monto);
    fd.append("metodoPago", formData.metodoPago);
    fd.append("observaciones", formData.observaciones);
    if (file) fd.append("referencia", file);

    // 👇 Mandamos el id correcto
    if (user?.id) {
      fd.append("id", user.id);
    }

    const res = await fetch(`http://localhost:4000/api/accounts/add-payment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: fd,
    });

    if (!res.ok) throw new Error("Error registrando abono");

    const data = await res.json();
    onAbonoRegistrado?.(data.estadoCuenta);
    onClose();
  } catch (error) {
    console.error(error);
    alert("No se pudo registrar el abono");
  }
};

  // Helper para formatear moneda
  const currency = (v) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(Number(v) || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-gray-900 text-white rounded-lg shadow-lg w-full max-w-md p-6">
        {/* Encabezado */}
        <div className="flex justify-between items-center border-b border-gray-700 pb-3 mb-4">
          <h2 className="text-lg font-semibold">Registrar Abono</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </div>

        {/* Info de la Reserva */}
        <div className="mb-4 space-y-1 text-sm bg-gray-800/50 p-3 rounded-md">
          <p>
            <span className="text-gray-400">Código:</span>{" "}
            {reserva?.codigo_reserva || "-"}
          </p>
          <p>
            <span className="text-gray-400">Cliente:</span>{" "}
            {reserva?.nombreCliente || "-"}
          </p>
          <p>
            <span className="text-gray-400">Documento:</span>{" "}
            {reserva?.documento || "-"}
          </p>
          <p>
            <span className="text-gray-400">Saldo:</span>{" "}
            <span
              className={
                (reserva?.saldo || 0) > 0 ? "text-red-400" : "text-emerald-400"
              }
            >
              {currency(reserva?.saldo)}
            </span>
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Monto</label>
            <input
              type="number"
              name="monto"
              value={formData.monto}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:ring focus:ring-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Método de Pago</label>
            <select
              name="metodoPago"
              value={formData.metodoPago}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:ring focus:ring-green-500"
              required
            >
              <option value="">Seleccione</option>
              <option value="Nequi">Nequi</option>
              <option value="Bancolombia">Bancolombia</option>
              <option value="Efectivo">Efectivo</option>
               <option value="Transferencia Bancaria">Transferencia Bancaria</option>
                <option value="Tarjeta de Credito">Tarjeta de Credito</option>
                 <option value="Correspondal Bancario">Corresponsal Bancario</option>
                 <option value="QR">QR</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Comprobante (PDF/JPG/PNG)</label>
            <input
              type="file"
              name="referencia"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-green-600 file:text-white hover:file:bg-green-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Observaciones</label>
            <textarea
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              rows="2"
              className="w-full p-2 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:ring focus:ring-green-500"
            />
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 rounded hover:bg-green-500"
            >
              Registrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
