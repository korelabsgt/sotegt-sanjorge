"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import type { TemaPestana } from "./temaPestana";

type Props = {
  tema: TemaPestana;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
};

export default function PanelListaPestana({
  tema,
  placeholder,
  value,
  onChange,
  children,
}: Props) {
  return (
    <div
      className={`overflow-hidden rounded-xl ${tema.border} bg-white dark:bg-neutral-900 shadow-sm`}
    >
      <div
        className={`flex flex-col sm:flex-row sm:items-center gap-3 p-3 ${tema.headerBg}`}
      >
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`pl-9 pr-4 py-2.5 h-11 border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 rounded-lg w-full text-sm focus:outline-none focus:ring-2 ${tema.ring}`}
          />
        </div>
      </div>
      <div className="px-3 pb-3 pt-3">{children}</div>
    </div>
  );
}
