const TAGS = new Set(["p", "br", "b", "strong", "i", "em", "u", "ul", "ol", "li", "span", "a"]);

export function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|li|div)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function mensajeVacio(html: string): boolean {
  return stripHtml(html).length === 0;
}

export function sanitizeMensajeHtml(html: string): string {
  let s = html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  s = s.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, tag: string, attrs: string) => {
    const t = tag.toLowerCase();
    if (!TAGS.has(t)) return "";
    if (t === "br") return "<br>";
    if (full.startsWith("</")) return `</${t}>`;
    if (t === "span") {
      const color = attrs.match(/color\s*:\s*([^;"']+)/i);
      if (color) {
        const c = color[1].trim();
        if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) {
          return `<span style="color:${c}">`;
        }
      }
      return "<span>";
    }
    if (t === "a") {
      const href = attrs.match(/href\s*=\s*["']([^"']+)["']/i);
      if (href && /^https?:\/\//i.test(href[1])) {
        return `<a href="${href[1]}" target="_blank" rel="noopener noreferrer">`;
      }
      return "<span>";
    }
    return `<${t}>`;
  });

  return s;
}
