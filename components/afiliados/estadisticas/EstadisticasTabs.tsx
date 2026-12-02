"use client";

import { useState } from "react";
import { MorphIcon } from "morphicons/react";
import {
  Users,
  UserRound,
  MapPin,
  MapPinned,
  Stethoscope,
  HeartPulse,
  Church,
  Landmark,
  Heart,
  HeartHandshake,
} from "lucide";
import type { Afiliado } from "../esquemas";
import EstadisticasEdades from "./Edades";
import EstadisticasLugares from "./Lugares";
import EstadisticasCondicionEspecial from "./CondicionEspecial";
import EstadisticasReligiones from "./Religion";
import EstadisticasEstadoCivil from "./EstadoCivil";

const TABS = [
  { id: "edades", label: "Edades", icon: Users, iconHover: UserRound },
  { id: "ubicacion", label: "Ubicación", icon: MapPin, iconHover: MapPinned },
  { id: "condicion", label: "Condición", icon: Stethoscope, iconHover: HeartPulse },
  { id: "religion", label: "Religión", icon: Church, iconHover: Landmark },
  { id: "estado_civil", label: "Estado civil", icon: Heart, iconHover: HeartHandshake },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface Props {
  afiliados: Afiliado[];
}

export default function EstadisticasTabs({ afiliados }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("edades");
  const [hoveredTab, setHoveredTab] = useState<TabId | null>(null);

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex bg-gray-100 p-1.5 rounded-xl gap-1.5 overflow-x-auto shrink-0">
        {TABS.map((tab) => {
          const activo = activeTab === tab.id;
          const hovered = hoveredTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              onMouseEnter={() => setHoveredTab(tab.id)}
              onMouseLeave={() => setHoveredTab(null)}
              onFocus={() => setHoveredTab(tab.id)}
              onBlur={() => setHoveredTab(null)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-bold transition-all flex-1 min-w-0 text-center leading-tight md:text-base ${
                activo
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:bg-gray-200"
              }`}
            >
              <MorphIcon
                icon={hovered || activo ? tab.iconHover : tab.icon}
                size={20}
                strokeWidth={2.25}
                spring="snappy"
                className="shrink-0"
                aria-hidden
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="w-full">
        {activeTab === "edades" && (
          <div className="bg-white border rounded-2xl p-4 md:p-6 shadow-sm w-full">
            <EstadisticasEdades afiliados={afiliados} />
          </div>
        )}

        {activeTab === "ubicacion" && (
          <div className="bg-white border rounded-2xl p-4 md:p-6 shadow-sm w-full">
            <EstadisticasLugares afiliados={afiliados} />
          </div>
        )}

        {activeTab === "condicion" && (
          <div className="bg-white border rounded-2xl p-4 md:p-6 shadow-sm w-full">
            <EstadisticasCondicionEspecial afiliados={afiliados} />
          </div>
        )}

        {activeTab === "religion" && (
          <div className="bg-white border rounded-2xl p-4 md:p-6 shadow-sm w-full">
            <EstadisticasReligiones afiliados={afiliados} />
          </div>
        )}

        {activeTab === "estado_civil" && (
          <div className="bg-white border rounded-2xl p-4 md:p-6 shadow-sm w-full">
            <EstadisticasEstadoCivil afiliados={afiliados} />
          </div>
        )}
      </div>
    </div>
  );
}
