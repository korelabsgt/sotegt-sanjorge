"use client";

import { useEffect, useRef, useState } from "react";
import { MorphIcon } from "morphicons/react";
import { List, ListOrdered } from "lucide";
import { sanitizeMensajeHtml } from "@/lib/mensaje-html";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  variant?: "titulo" | "mensaje";
};

const COLORES = [
  { id: "slate", hex: "#334155" },
  { id: "red", hex: "#dc2626" },
  { id: "orange", hex: "#ea580c" },
  { id: "green", hex: "#16a34a" },
  { id: "blue", hex: "#2563eb" },
  { id: "purple", hex: "#7c3aed" },
] as const;

function aplicar(comando: string, valor?: string) {
  document.execCommand(comando, false, valor);
}

function emitirActivo() {
  const el = document.activeElement;
  if (el instanceof HTMLElement && el.isContentEditable) {
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function atajoFormato(e: React.KeyboardEvent): boolean {
  if (!(e.metaKey || e.ctrlKey)) return false;
  const k = e.key.toLowerCase();
  if (k === "n") {
    e.preventDefault();
    aplicar("bold");
    return true;
  }
  if (k === "k") {
    e.preventDefault();
    aplicar("italic");
    return true;
  }
  if (k === "s") {
    e.preventDefault();
    aplicar("underline");
    return true;
  }
  return false;
}

export function BarraFormato() {
  const [activo, setActivo] = useState({
    bold: false,
    italic: false,
    underline: false,
    ul: false,
    ol: false,
  });

  useEffect(() => {
    const sync = () => {
      setActivo({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
      });
    };
    document.addEventListener("selectionchange", sync);
    return () => document.removeEventListener("selectionchange", sync);
  }, []);

  const run = (comando: string, valor?: string) => {
    aplicar(comando, valor);
    emitirActivo();
  };

  const btn = (on: boolean) =>
    `flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-semibold transition-colors ${
      on
        ? "bg-green-600 text-white shadow-sm shadow-green-600/25"
        : "text-slate-500 hover:bg-white hover:text-slate-900"
    }`;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
      <div className="flex items-center rounded-xl bg-slate-100 p-0.5">
        <button
          type="button"
          title="Negrita (Ctrl/Cmd+N)"
          onMouseDown={(e) => {
            e.preventDefault();
            run("bold");
          }}
          className={btn(activo.bold)}
        >
          N
        </button>
        <button
          type="button"
          title="Cursiva (Ctrl/Cmd+K)"
          onMouseDown={(e) => {
            e.preventDefault();
            run("italic");
          }}
          className={`${btn(activo.italic)} italic`}
        >
          K
        </button>
        <button
          type="button"
          title="Subrayado (Ctrl/Cmd+S)"
          onMouseDown={(e) => {
            e.preventDefault();
            run("underline");
          }}
          className={`${btn(activo.underline)} underline`}
        >
          S
        </button>
      </div>
      <div className="flex items-center rounded-xl bg-slate-100 p-0.5">
        <button
          type="button"
          title="Viñetas"
          onMouseDown={(e) => {
            e.preventDefault();
            run("insertUnorderedList");
          }}
          className={btn(activo.ul)}
        >
          <MorphIcon
            icon={List}
            size={16}
            strokeWidth={2.25}
            spring="snappy"
            className="shrink-0"
            aria-hidden
          />
        </button>
        <button
          type="button"
          title="Viñetas numéricas"
          onMouseDown={(e) => {
            e.preventDefault();
            run("insertOrderedList");
          }}
          className={btn(activo.ol)}
        >
          <MorphIcon
            icon={ListOrdered}
            size={16}
            strokeWidth={2.25}
            spring="snappy"
            className="shrink-0"
            aria-hidden
          />
        </button>
      </div>
      <div className="flex items-center gap-0.5 rounded-xl bg-slate-100 px-1.5 py-0.5">
        {COLORES.map((c) => (
          <button
            key={c.id}
            type="button"
            title="Color de texto"
            onMouseDown={(e) => {
              e.preventDefault();
              run("foreColor", c.hex);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-transform hover:scale-110"
          >
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: c.hex }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function EditorMensaje({
  value,
  onChange,
  placeholder,
  variant = "mensaje",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const esTitulo = variant === "titulo";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (value === "" && el.innerHTML !== "") {
      el.innerHTML = "";
    }
  }, [value]);

  const emitir = () => {
    const el = ref.current;
    if (!el) return;
    onChange(sanitizeMensajeHtml(el.innerHTML));
  };

  return (
    <div className="relative">
      {!value || value === "<br>" || value === "<div><br></div>" ? (
        <span className="pointer-events-none absolute left-3 top-2.5 text-xs text-slate-400 md:text-sm">
          {placeholder ??
            (esTitulo
              ? "Ej. Reunión de líderes"
              : "Escribe el contenido del aviso…")}
        </span>
      ) : null}
      <div
        ref={ref}
        contentEditable
        role="textbox"
        aria-multiline={!esTitulo}
        className={
          esTitulo
            ? "mensaje-html min-h-9 px-3 py-2 text-xs font-bold text-slate-900 outline-none md:min-h-11 md:py-2.5 md:text-sm"
            : "mensaje-html min-h-[120px] px-3 py-2 text-xs text-slate-900 outline-none md:min-h-[140px] md:py-2.5 md:text-sm"
        }
        onInput={emitir}
        onBlur={emitir}
        onKeyDown={(e) => {
          if (esTitulo && e.key === "Enter") {
            e.preventDefault();
            return;
          }
          if (atajoFormato(e)) emitir();
        }}
      />
    </div>
  );
}
