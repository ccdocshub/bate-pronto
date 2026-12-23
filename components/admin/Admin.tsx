"use client";
import { Bell, CalendarDays, Cloud, HardDrive, MessageCircle, Palette, Plug, ScrollText, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { seed } from "@/lib/seed";
import { useWorkspace } from "@/lib/store";
import type { Body, State } from "@/lib/types";
import { brandVars, fmtStamp, uid, waLink } from "@/lib/util";
import { Logo, Modal } from "../ui";
import Clients from "./Clients";
import Content from "./Content";
import Identity from "./Identity";
import Integrations from "./Integrations";
import Log from "./Log";

const TABS = [
  ["calendario", "Calendário", CalendarDays], ["clientes", "Clientes", Users], ["integracoes", "Integrações", Plug],
  ["identidade", "Identidade", Palette], ["registro", "Registro", ScrollText],
] as const;
type Tab = (typeof TABS)[number][0];
export type AdminProps = { s: State; ws: string; synced: boolean; send: (b: Body) => Promise<boolean>; toast: (t: string) => void; go: (t: Tab) => void };

export default function Admin() {
  const [ws, setWs] = useState<string | null>(null), [tab, setTab] = useState<Tab>("calendario");
  const [msg, setMsg] = useState(""), [bell, setBell] = useState(false), [help, setHelp] = useState(false), [pop, setPop] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), known = useRef<Set<string> | null>(null), toastEl = useRef<HTMLDivElement>(null);
  const { state: s, mode, send } = useWorkspace(ws, seed);

  useEffect(() => {
    let id: string | null = null;
    try { id = localStorage.getItem("aprova:ws"); } catch { /* navegador sem armazenamento */ }
    if (!id) { id = uid(); try { localStorage.setItem("aprova:ws", id); } catch { /* idem */ } }
    setWs(id);
    const read = () => { const h = location.hash.slice(1); if (TABS.some((t) => t[0] === h)) setTab(h as Tab); };
    read(); addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  useEffect(() => { if (s) document.title = `${s.brand.name || "Agência"}: painel`; }, [s]);
  useEffect(() => {
    if (!s) return;
    const fresh = known.current && s.notices.find((n) => !n.read && !known.current!.has(n.id));
    known.current = new Set(s.notices.map((n) => n.id));
    if (fresh) setPop(fresh.id);
  }, [s]);

  // popover: o aviso fica acima dos modais abertos
  useEffect(() => { const e = toastEl.current; if (!e) return; if (e.matches(":popover-open")) e.hidePopover(); if (msg) e.showPopover(); }, [msg]);

  const toast = (t: string) => { setMsg(t); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(""), 4000); };
  const go = (t: Tab) => { setTab(t); history.replaceState(null, "", `#${t}`); scrollTo(0, 0); };
  const safeSend = async (b: Body) => { const ok = await send(b); if (!ok) toast("Não deu para salvar. Confira a internet ou use uma imagem menor."); return ok; };
  if (!s || !ws) return <div className="grid min-h-dvh place-items-center text-soft">Abrindo o painel…</div>;

  const p: AdminProps = { s, ws, synced: mode === "server", send: safeSend, toast, go };
  const unread = s.notices.filter((n) => !n.read).length, popped = s.notices.find((n) => n.id === pop);
  const View = { calendario: Content, clientes: Clients, integracoes: Integrations, identidade: Identity, registro: Log }[tab];

  return (
    <div style={brandVars(s.brand.primary, s.brand.secondary)} className="min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="on-brand brand-shift z-30 bg-primary text-on-primary max-lg:sticky max-lg:top-0 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
        <div className="flex min-h-14 items-center px-4 lg:mb-6 lg:px-2 lg:pt-2"><Logo brand={s.brand} /></div>
        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-3 pb-2 lg:flex-col lg:px-0">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} type="button" onClick={() => go(id)} aria-current={tab === id ? "page" : undefined}
              className={`brand-shift flex min-h-11 shrink-0 items-center gap-2.5 rounded-md px-3 text-[15px] font-semibold ${tab === id ? "bg-secondary text-on-secondary" : "hover:bg-current/10"}`}>
              <Icon size={18} className="max-sm:hidden" />{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden space-y-3 px-2 text-sm lg:block">
          <button type="button" onClick={() => setHelp(true)} className="flex items-center gap-2 text-left underline-offset-4 hover:underline">
            {mode === "server" ? <Cloud size={16} /> : <HardDrive size={16} />}
            {mode === "server" ? "Sincronizado" : mode === "local" ? "Só neste navegador" : "Conectando…"}
          </button>
          {s.brand.footerOn && s.brand.footerText && <p className="border-t border-current/25 pt-3">{s.brand.footerText}</p>}
        </div>
      </aside>

      <main className="relative min-w-0 px-4 py-6 md:px-8 lg:py-8">
        <button type="button" onClick={() => { setBell(true); setPop(null); }} aria-label={`Avisos, ${unread} não lidos`} className="btn btn-line absolute top-6 right-4 z-10 size-11 p-0 md:right-8 lg:top-8">
          <Bell size={19} />{unread > 0 && <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-secondary text-xs font-bold text-on-secondary">{unread}</span>}
        </button>
        <View {...p} />
      </main>

      {bell && <Modal title="Avisos do atendimento" onClose={() => { setBell(false); if (unread) void safeSend({ type: "readNotices" }); }}>
        {!s.notices.length && <p className="text-soft">Quando um cliente finalizar a revisão, o resumo aparece aqui, pronto para mandar no WhatsApp da equipe.</p>}
        <ul className="divide-y divide-line">{s.notices.map((n) => (
          <li key={n.id} className="py-4 first:pt-0"><p className="whitespace-pre-line">{n.text}</p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><span className="text-sm text-soft">{fmtStamp(n.at)}</span>
              <a className="btn btn-line" target="_blank" rel="noreferrer" href={waLink(s.settings.teamPhone, n.text)}><MessageCircle size={17} />Enviar no WhatsApp</a></div></li>
        ))}</ul>
      </Modal>}

      {help && <Modal title={mode === "server" ? "Sincronizado" : "Só neste navegador"} onClose={() => setHelp(false)}>
        <p>{mode === "server"
          ? "O link do cliente funciona em qualquer aparelho, inclusive em aba anônima. As decisões aparecem aqui em poucos segundos."
          : "Os dados estão só neste navegador: o link do cliente abre em outra aba normal, mas não em aba anônima nem em outro aparelho. Para liberar, conecte o Upstash Redis ao projeto em Storage, na Vercel, e publique de novo."}</p>
        <p className="mt-4 text-sm text-soft">Reiniciar volta a demo ao começo: apaga posts, clientes e registros criados aqui. Nome, logo e cores da agência continuam. O link do cliente muda.</p>
        <button type="button" className="btn btn-line mt-3" onClick={async () => {
          const n = seed();
          if (await safeSend({ type: "reset", state: { ...n, brand: s.brand } })) { setHelp(false); go("calendario"); toast("Demo reiniciada."); }
        }}>Reiniciar demo</button>
      </Modal>}

      {popped && <div role="status" className="chega fixed right-4 bottom-4 z-40 w-[min(380px,calc(100vw-32px))] rounded-lg border border-line bg-white p-4 shadow-xl">
        <div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#1a8f4c] text-white"><MessageCircle size={18} /></span>
          <div className="min-w-0 flex-1"><p className="font-bold">Aviso para o atendimento</p><p className="mt-1 line-clamp-6 text-[15px] whitespace-pre-line">{popped.text}</p>
            <a className="btn btn-main mt-3" target="_blank" rel="noreferrer" href={waLink(s.settings.teamPhone, popped.text)} onClick={() => setPop(null)}>Enviar no WhatsApp</a></div>
          <button type="button" aria-label="Fechar" onClick={() => setPop(null)}><X size={18} /></button></div>
      </div>}
      <div ref={toastEl} popover="manual" role="status" className="chega inset-auto bottom-5 left-1/2 m-0 w-max max-w-[92vw] -translate-x-1/2 rounded-md bg-ink px-4 py-3 font-medium text-white">{msg}</div>
    </div>
  );
}

export const Head = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <header className="mb-6 pr-16"><h1 className="text-[28px] leading-tight font-extrabold">{title}</h1>{children && <p className="mt-1 max-w-[62ch] text-soft">{children}</p>}</header>
);
