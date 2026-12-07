// Turns a chatbot reply into lines of plain text, **bold** text and [links](/hotels/h1).
// Only StepFree's own pages, phone numbers and email addresses become links; anything else stays plain text.

export type Segment = { kind: "text" | "bold"; text: string } | { kind: "link"; text: string; href: string };

export function safeHref(href: string): string | null {
  const h = href.trim();
  if (h.startsWith("/") && !h.startsWith("//")) return h;
  if (/^tel:\+?[\d\s-]+$/.test(h) || /^mailto:[^\s@]+@[^\s@]+$/.test(h)) return h;
  if (h.startsWith("https://stepfree-psi.vercel.app/")) return h.slice("https://stepfree-psi.vercel.app".length);
  return null;
}

export function chatLines(reply: string): Segment[][] {
  return reply.split(/\r?\n/).map((line) => {
    const out: Segment[] = [];
    const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
    let last = 0;
    for (const m of line.matchAll(pattern)) {
      if (m.index > last) out.push({ kind: "text", text: line.slice(last, m.index) });
      if (m[1] !== undefined) {
        const href = safeHref(m[2]);
        out.push(href ? { kind: "link", text: m[1], href } : { kind: "text", text: m[1] });
      } else {
        out.push({ kind: "bold", text: m[3] });
      }
      last = m.index + m[0].length;
    }
    if (last < line.length) out.push({ kind: "text", text: line.slice(last) });
    return out;
  });
}
