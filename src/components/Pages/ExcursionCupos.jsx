import React from "react";
const ExcursionCupos = ({ cupos = [] }) => {
  const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const rows = Array.isArray(cupos) ? cupos : [];

  // Agrupa por acomodación y asigna un índice de grupo
  const groups = [];
  let current = null;
  let groupIndex = -1;

  rows.forEach((cup, idx) => {
    const compCount = Array.isArray(cup.acompanantes) ? cup.acompanantes.length : 0;
    if (!current || current.acomodacion !== cup.acomodacion) {
      groupIndex++;
      current = {
        acomodacion: cup.acomodacion,
        startIndex: idx,
        baseCount: 1,
        rowSpan: 1 + compCount,
        groupIndex,
      };
      groups.push(current);
    } else {
      current.baseCount += 1;
      current.rowSpan += 1 + compCount;
    }
  });

  // 🎨 Paleta de colores únicos (se repite si hay más reservas)
  const groupColors = [
  "bg-orange-200/40", // sutil cálido
  "bg-blue-200/40", // suave amarillo
  "bg-gray-200/40",   // gris muy claro
];

return (
  <div className="overflow-x-auto">
    <table className="min-w-full border border-orange-400 text-sm bg-white">
      <thead className="bg-[#DFDFDF] text-black">
        <tr>
          <th className="px-3 py-2 border border-orange-300 w-10 text-center">#</th>
          <th className="px-4 py-2 border border-orange-300">Cliente</th>
          <th className="px-4 py-2 border border-orange-300">Documento</th>
          <th className="px-4 py-2 border border-orange-300">Teléfono</th>
          <th className="px-4 py-2 border border-orange-300">Precio</th>
          <th className="px-4 py-2 border border-orange-300">Saldo</th>
          <th className="px-4 py-2 border border-orange-300">Estado Pago</th>
          <th className="px-4 py-2 border border-orange-300">Acomodación</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((cup, i) => {
          const groupFirst = groups.find((g) => g.startIndex === i);
          const group = groups.find(
            (g) => i >= g.startIndex && i < g.startIndex + g.rowSpan
          );
          const bgClass = group
            ? groupColors[group.groupIndex % groupColors.length]
            : "";

          // Normalizamos el estado de pago
          const estadoPago = (cup.estadoPago || "").toString().trim();

          // Compatibilidad con posibles nombres desde backend
          const rawSaldo =
            cup.saldoPendiente ??
            cup.saldo ??
            cup.SaldoPendiente ??
            cup.saldo_pendiente ??
            null;

          const parsedSaldo =
            rawSaldo !== null && !isNaN(Number(rawSaldo))
              ? Number(rawSaldo)
              : null;

          let saldoClass = "";
          let estadoPagoClass = "";

          // Reglas de color
          if (estadoPago === "Pendiente") {
            saldoClass = "text-red-600 font-semibold";
            estadoPagoClass = "text-red-600 font-semibold";
          } else if (estadoPago === "Parcial") {
            saldoClass = "text-orange-500 font-semibold";
            estadoPagoClass = "text-orange-500 font-semibold";
          } else if (estadoPago === "Pagado" || parsedSaldo === 0) {
            saldoClass = "text-green-600 font-semibold";
            estadoPagoClass = "text-green-600 font-semibold";
          }

          return (
            <React.Fragment key={`row-${i}`}>
              {/* Fila titular */}
              <tr
                className={`${
                  cup.cliente === "Disponible" ? "italic text-gray-400" : "text-gray-800"
                } ${bgClass}`}
              >
                <td className="px-3 py-2 border border-orange-300 text-center">
                  {cup.numero ?? i + 1}
                </td>
                <td className="px-4 py-2 border border-orange-300">
                  {cup.cliente || "-"}
                </td>
                <td className="px-4 py-2 border border-orange-300">
                  {cup.documento || "-"}
                </td>
                <td className="px-4 py-2 border border-orange-300">
                  {cup.telefono || "-"}
                </td>
                <td className="px-4 py-2 border border-orange-300">
                  {cup.precio ? currencyFormatter.format(cup.precio) : "-"}
                </td>

                <td className={`px-4 py-2 border border-orange-300 ${saldoClass}`}>
                  {parsedSaldo !== null
                    ? currencyFormatter.format(parsedSaldo)
                    : "-"}
                </td>

                <td className={`px-4 py-2 border border-orange-300 ${estadoPagoClass}`}>
                  {estadoPago || (parsedSaldo === 0 ? "Pagado" : "-")}
                </td>

                {groupFirst ? (
                  <td
                    rowSpan={groupFirst.rowSpan}
                    className={`px-4 py-2 border border-orange-300 align-middle text-center font-semibold ${
                      cup.estadoAcomodacion === "ocupado"
                        ? "text-red-600"
                        : cup.estadoAcomodacion === "activo"
                        ? "text-green-600"
                        : "text-cyan-600"
                    }`}
                  >
                    {groupFirst.acomodacion || "-"}
                  </td>
                ) : null}
              </tr>

              {/* Filas acompañantes */}
              {Array.isArray(cup.acompanantes) &&
              cup.acompanantes.length > 0
                ? cup.acompanantes.map((a, idx) => {
                    const nombre = a?.nombre ?? a?.name ?? a?.fullName ?? "-";
                    const documento =
                      a?.documento ??
                      a?.cedula ??
                      a?.id ??
                      a?.identificacion ??
                      a?.dni ??
                      "-";

                    return (
                      <tr
                        key={`acom-${i}-${idx}`}
                        className={`${bgClass} text-gray-700`}
                      >
                        <td className="px-3 py-2 border border-orange-300 text-center">
                          •
                        </td>
                        <td className="px-4 py-2 border border-orange-300">
                          {nombre}
                        </td>
                        <td className="px-4 py-2 border border-orange-300">
                          {documento}
                        </td>
                        <td className="px-4 py-2 border border-orange-300">-</td>
                        <td className="px-4 py-2 border border-orange-300">-</td>
                        <td className="px-4 py-2 border border-orange-300">-</td>
                        <td className="px-4 py-2 border border-orange-300">-</td>
                      </tr>
                    );
                  })
                : null}
            </React.Fragment>
          );
        })}
      </tbody>
    </table>
  </div>
);
};
export default ExcursionCupos;


