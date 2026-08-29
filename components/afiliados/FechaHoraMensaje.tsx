import { partesFechaHoraMensaje } from "@/utils/formatoFechaGT";

type Props = {
  fecha: string | Date;
  className?: string;
};

export default function FechaHoraMensaje({ fecha, className }: Props) {
  const p = partesFechaHoraMensaje(fecha);
  return (
    <span className={className}>
      {p.weekday} {p.day}
      <span className="font-black text-green-700">{p.mes}</span>
      {p.year} | {p.time}
    </span>
  );
}
