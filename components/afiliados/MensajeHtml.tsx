"use client";

import { sanitizeMensajeHtml, stripHtml } from "@/lib/mensaje-html";

type Props = {
  html: string;
  className?: string;
};

export default function MensajeHtml({ html, className }: Props) {
  const limpio = sanitizeMensajeHtml(html);
  if (!limpio.includes("<")) {
    return (
      <p className={`whitespace-pre-wrap ${className ?? ""}`}>{stripHtml(html)}</p>
    );
  }
  return (
    <div
      className={`mensaje-html ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: limpio }}
    />
  );
}
