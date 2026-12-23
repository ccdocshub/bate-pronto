"use client";
import { Check, Database, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { importPosts, imports } from "@/lib/seed";
import type { Post, Provider } from "@/lib/types";
import { fmtDay, fmtStamp, FORMAT, PROVIDER } from "@/lib/util";
import { SlideView } from "../Art";
import { Field, Modal } from "../ui";
import { type AdminProps, Head } from "./Admin";

const INFO: Record<Provider, { text: string; pick: string; bg: string }> = {
  notion: { text: "Puxa os posts de um database, com data, formato, legenda e arte.", pick: "Qual database tem o calendário?", bg: "#1a212b" },
  trello: { text: "Traz os cartões da lista que está pronta para aprovação.", pick: "Qual quadro tem os posts?", bg: "#1c62c4" },
  clickup: { text: "Traz as tarefas de uma lista quando mudam para o status Pronto.", pick: "Qual lista tem os posts?", bg: "#6b3fd4" },
};

export default function Integrations({ s, send, toast, go }: AdminProps) {
  const [open, setOpen] = useState<Provider | null>(null);
  return <>
    <Head title="Integrações">A equipe continua produzindo onde já trabalha. Os posts prontos chegam ao calendário sozinhos.</Head>
    <ul className="max-w-3xl divide-y divide-line overflow-hidden rounded-md border border-line bg-white">
      {(Object.keys(INFO) as Provider[]).map((p) => {
        const c = s.connections[p];
        return <li key={p} className="flex flex-wrap items-center gap-4 p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-md text-xl font-extrabold text-white" style={{ background: INFO[p].bg }} aria-hidden>{PROVIDER[p][0]}</span>
          <div className="min-w-52 flex-1"><h2 className="text-lg font-bold">{PROVIDER[p]}</h2>
            <p className="text-soft">{c ? <><span className="font-semibold text-ok">Conectado</span> a {c.source}, com {c.count} posts para {s.clients.find((x) => x.id === c.clientId)?.name ?? "um cliente"}. {fmtStamp(c.at)}.</> : INFO[p].text}</p></div>
          {c ? <button type="button" className="btn btn-line" onClick={() => { void send({ type: "disconnect", provider: p }); toast(`${PROVIDER[p]} desconectado. Os posts importados continuam no calendário.`); }}>Desconectar</button>
            : <button type="button" className="btn btn-main" disabled={!s.clients.length} onClick={() => setOpen(p)}>Conectar</button>}
        </li>;
      })}
    </ul>
    <p className="mt-4 text-soft">Não usa nenhuma delas? <button type="button" className="font-semibold text-primary-ink underline underline-offset-4" onClick={() => go("calendario")}>Suba as artes manualmente no calendário</button>.</p>
    {open && <Connect p={open} s={s} send={send} onClose={() => setOpen(null)} onDone={() => { setOpen(null); go("calendario"); }} />}
  </>;
}

function Connect({ p, s, send, onClose, onDone }: Pick<AdminProps, "s" | "send"> & { p: Provider; onClose: () => void; onDone: () => void }) {
  const [src, setSrc] = useState(0), [clientId, setClient] = useState(s.clients[0].id);
  const [step, setStep] = useState<"pick" | "load" | "done">("pick"), [posts, setPosts] = useState<Post[]>([]), [n, setN] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const start = () => {
    const list = importPosts(p, clientId); setPosts(list); setStep("load");
    let i = 0;
    timer.current = setInterval(async () => {
      setN(++i);
      if (i < list.length) return;
      clearInterval(timer.current);
      const ok = await send({ type: "connect", provider: p, posts: list, connection: { source: imports[p].sources[src].name, clientId, count: list.length, at: new Date().toISOString() } });
      if (ok) setStep("done"); else { setStep("pick"); setN(0); }
    }, 380);
  };
  return <Modal title={`Conectar ${PROVIDER[p]}`} onClose={onClose}>
    {step === "pick" ? <form onSubmit={(e) => { e.preventDefault(); start(); }}>
      <fieldset><legend className="mb-2 font-semibold">{INFO[p].pick}</legend>
        <div className="space-y-2">{imports[p].sources.map((x, i) => (
          <label key={x.name} className={`flex items-center gap-3 rounded-md border p-3 ${i ? "border-line opacity-60" : "cursor-pointer border-primary-ink bg-primary/5"}`}>
            <input type="radio" name="src" checked={src === i} disabled={i > 0} onChange={() => setSrc(i)} className="size-4 accent-[var(--primary-ink)]" />
            <Database size={18} className="text-soft" /><span><span className="block font-semibold">{x.name}</span><span className="text-sm text-soft">{x.info}</span></span></label>))}</div></fieldset>
      <div className="mt-5"><Field label="Os posts são de qual cliente?"><select className="field" value={clientId} onChange={(e) => setClient(e.target.value)}>{s.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field></div>
      <button className="btn btn-main mt-6 w-full">Importar posts</button>
      <p className="mt-3 text-center text-sm text-soft">Demonstração: a conexão é simulada, com posts de exemplo.</p>
    </form> : <>
      <p role="status" className="mb-4 flex items-center gap-2 font-semibold">{step === "load" ? <><LoaderCircle size={19} className="animate-spin" />Trazendo {Math.min(n + 1, posts.length)} de {posts.length} posts…</> : <><Check size={20} className="text-ok" />{posts.length} posts no calendário</>}</p>
      <ul className="min-h-80 space-y-2">{posts.slice(0, n).map((x) => (
        <li key={x.id} className="chega flex items-center gap-3 rounded-md border border-line pr-3"><SlideView slide={x.slides[0]} className="h-14 w-11 shrink-0 rounded-l-md" /><span className="min-w-0"><span className="block truncate font-semibold">{x.title}</span><span className="text-sm text-soft">{fmtDay(x.date)}. {FORMAT[x.format]}</span></span></li>))}</ul>
      <button type="button" className="btn btn-main mt-5 w-full" disabled={step !== "done"} onClick={onDone}>Ver no calendário</button>
    </>}
  </Modal>;
}
