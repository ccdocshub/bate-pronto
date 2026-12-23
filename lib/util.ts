import type { Format, Provider, Status } from "./types";

export const uid = () => crypto.randomUUID().replaceAll("-", "").slice(0, 20);
export const FORMAT: Record<Format, string> = { estatica: "Estática", carrossel: "Carrossel", reels: "Reels" };
export const STATUS: Record<Status, string> = { pendente: "Aguardando", aprovado: "Aprovado", ajuste: "Pediu ajuste" };
export const PROVIDER: Record<Provider, string> = { notion: "Notion", trello: "Trello", clickup: "ClickUp" };

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseDay = (s: string) => new Date(`${s}T12:00:00`);
/** O calendário editorial em aprovação é sempre o do mês que vem. */
export const planMonth = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + 1, 1); };

export const fmtDay = (s: string) => parseDay(s).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" }).replaceAll(".", "");
export const fmtMonth = (d: Date) => { const s = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); return s[0].toUpperCase() + s.slice(1); };
export const fmtStamp = (s: string) => {
  const d = new Date(s);
  return `${d.toLocaleDateString("pt-BR")} às ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
};
export const digits = (s: string) => s.replace(/\D/g, "");
/** Número para wa.me, com o 55 quando veio só DDD + número. */
export const waNumber = (s: string) => { const d = digits(s); return d.length === 10 || d.length === 11 ? `55${d}` : d; };
export const waLink = (phone: string, text: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;

/* Cor: qualquer cor escolhida precisa continuar legível. */
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (v: number[]) => "#" + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("");
export const onColor = (h: string) => (ratio(h, "#ffffff") >= 4 ? "#ffffff" : "#14181f");
export const inkOf = (h: string) => { let c = h; for (let i = 0; i < 24 && ratio(c, "#ffffff") < 4.6; i++) c = hex(rgb(c).map((v) => v * 0.9)); return c; };
export const isHex = (h: string) => /^#[0-9a-f]{6}$/i.test(h);
export const brandVars = (primary: string, secondary: string) => ({
  "--primary": primary, "--on-primary": onColor(primary), "--primary-ink": inkOf(primary),
  "--secondary": secondary, "--on-secondary": onColor(secondary),
}) as React.CSSProperties;

const readUrl = (f: File) => new Promise<string>((ok, no) => {
  const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => no(r.error); r.readAsDataURL(f);
});
const loadImg = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("imagem inválida")); i.src = src;
});
/** Reduz a imagem no navegador, para caber no armazenamento. */
export async function shrink(f: File, max: number, png = false) {
  const img = await loadImg(await readUrl(f));
  const w = img.naturalWidth || max, h = img.naturalHeight || max, k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d")!;
  if (!png) { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
  x.drawImage(img, 0, 0, c.width, c.height);
  return png ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.8);
}
/** Duas cores dominantes do logo, ignorando branco, preto e cinza. */
export async function logoColors(src: string): Promise<[string, string] | null> {
  const img = await loadImg(src), c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!; x.drawImage(img, 0, 0, 64, 64);
  const d = x.getImageData(0, 0, 64, 64).data, bins = new Map<string, number[]>();
  for (let i = 0; i < d.length; i += 4) {
    const p = [d[i], d[i + 1], d[i + 2]];
    if (d[i + 3] < 200 || Math.max(...p) - Math.min(...p) < 40) continue;
    const k = p.map((v) => v >> 5).join(), b = bins.get(k) ?? [0, 0, 0, 0];
    bins.set(k, [b[0] + p[0], b[1] + p[1], b[2] + p[2], b[3] + 1]);
  }
  const top = [...bins.values()].sort((a, b) => b[3] - a[3]).map((b) => [b[0] / b[3], b[1] / b[3], b[2] / b[3]]);
  if (!top.length) return null;
  const far = top.find((t) => Math.hypot(...t.map((v, i) => v - top[0][i])) > 110);
  return [hex(top[0]), hex(far ?? top[0].map((v) => v + (255 - v) * 0.5))];
}
