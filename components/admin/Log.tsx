"use client";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { verifyLog } from "@/lib/reducer";
import { fmtStamp } from "@/lib/util";
import { type AdminProps, Head } from "./Admin";

const VERB = { aprovado: "Aprovado", ajuste: "Ajuste pedido", rodada: "Revisão finalizada" };
const COLOR = { aprovado: "text-ok", ajuste: "text-fix", rodada: "text-ink" };

export default function Log({ s }: AdminProps) {
  const [client, setClient] = useState(""), ok = useMemo(() => verifyLog(s.log), [s.log]);
  const rows = [...s.log].reverse().filter((e) => !client || e.clientId === client);
  return <>
    <Head title="Registro de aprovações">Quem decidiu, quando e sobre qual versão. Cada linha é encadeada à anterior: se alguém alterar uma, a conferência acusa.</Head>
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <select aria-label="Filtrar por cliente" className="field w-auto" value={client} onChange={(e) => setClient(e.target.value)}><option value="">Todos os clientes</option>{s.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <p className={`flex items-center gap-2 font-semibold ${ok ? "text-ok" : "text-fix"}`}>{ok ? <ShieldCheck size={19} /> : <ShieldAlert size={19} />}{ok ? `${s.log.length} registros conferidos, sem alteração` : "Há registros alterados depois de gravados"}</p>
    </div>
    <ol className="divide-y divide-line rounded-md border border-line bg-white">
      {rows.map((e) => <li key={e.id} className="p-4">
        <p><strong className={COLOR[e.action]}>{VERB[e.action]}</strong> por <strong>{e.who.name}</strong>{e.who.email && ` (${e.who.email})`} em {fmtStamp(e.at)}</p>
        <p className="mt-0.5">{e.postId && <>{e.postTitle}, versão {e.version}. </>}{s.clients.find((c) => c.id === e.clientId)?.name}{e.extra && <strong className="text-fix"> Ciente de orçamento extra.</strong>}</p>
        {e.comment && <p className="mt-1.5 border-l-2 border-line pl-3 text-soft">{e.comment}</p>}
        <p className="mt-1.5 text-sm break-words text-soft">{e.who.method === "codigo" ? "Identidade confirmada por código" : "Nome informado, sem validação"}. Sessão {e.who.session.slice(0, 8)}{e.ip && `, IP ${e.ip}`}. Comprovante <span className="tabular-nums" title={e.hash}>{e.hash.slice(0, 12)}</span></p>
      </li>)}
      {!rows.length && <li className="p-6 text-soft">Nenhuma decisão ainda. Assim que o cliente aprovar ou pedir ajuste, aparece aqui.</li>}
    </ol>
  </>;
}
