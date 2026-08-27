"use client";

export type FilaTablaCalor = {
  etiqueta: string;
  valor: number;
  porcentaje: number;
  colorRgb?: string;
};

type Props = {
  titulo?: string;
  descripcion?: string;
  filas: FilaTablaCalor[];
  etiquetaColumna?: string;
  colorRgbDefault?: string;
};

function opacidadCalor(valor: number, maximo: number): number {
  if (maximo <= 0 || valor <= 0) return 0;
  return 0.12 + (valor / maximo) * 0.88;
}

function colorTextoCalor(opacidad: number): string {
  return opacidad >= 0.55 ? "#ffffff" : "#1e293b";
}

export default function TablaCalorEstadisticas({
  titulo = "Tabla de calor",
  descripcion = "Intensidad según cantidad",
  filas,
  etiquetaColumna = "Cantidad",
  colorRgbDefault = "13, 148, 136",
}: Props) {
  const maximo = filas.reduce((m, f) => Math.max(m, f.valor), 0);

  if (filas.length === 0) return null;

  return (
    <div className="mt-6 border-t border-gray-100 pt-4">
      <h5 className="mb-1 text-xs font-black uppercase tracking-wide text-gray-600 md:text-sm">
        {titulo}
      </h5>
      <p className="mb-3 text-xs text-gray-500 md:text-sm">{descripcion}</p>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full min-w-[280px] border-collapse text-xs md:text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-slate-50">
              <th className="px-3 py-2.5 text-left text-xs font-black uppercase tracking-wide text-slate-600">
                Concepto
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-black uppercase tracking-wide text-slate-700">
                {etiquetaColumna}
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-black uppercase tracking-wide text-slate-600">
                %
              </th>
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, idx) => {
              const rgb = fila.colorRgb ?? colorRgbDefault;
              const op = opacidadCalor(fila.valor, maximo);
              const esUltima = idx === filas.length - 1 && filas.length > 1;

              return (
                <tr
                  key={`${fila.etiqueta}-${idx}`}
                  className={
                    esUltima
                      ? "border-t-2 border-slate-300 font-black"
                      : "border-b border-gray-100"
                  }
                >
                  <td className="px-3 py-2.5 text-left font-bold uppercase text-slate-800">
                    {fila.etiqueta}
                  </td>
                  <td
                    className="px-3 py-2.5 text-center font-black tabular-nums"
                    style={{
                      backgroundColor: `rgba(${rgb}, ${op})`,
                      color: colorTextoCalor(op),
                    }}
                  >
                    {fila.valor.toLocaleString()}
                  </td>
                  <td className="px-3 py-2.5 text-center font-bold tabular-nums text-slate-700">
                    {fila.porcentaje.toFixed(0)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
