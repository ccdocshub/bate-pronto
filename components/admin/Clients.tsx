"use client";
import { Pencil, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Client } from "@/lib/types";
import { digits, uid } from "@/lib/util";
import { Field, Modal, Switch } from "../ui";
import { type AdminProps, Head } from "./Admin";

const COLORS = ["#2F5D46", "#6B4A3A", "#33475B", "#8A3B5C", "#7A5C1E"];
const blank = (n: number): Client => ({ id: uid(), token: uid(), name: "", handle: "", color: COLORS[n % COLORS.length], approver: "", email: "", phone: "", maxRounds: 2, requireIdentity: true, finishedAt: null });

export default function Clients({ s, send, toast }: AdminProps) {
  const [edit, setEdit] = useState<Client | null>(null);
  const [phone, setPhone] = useState(s.settings.teamPhone), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const isNew = edit && !s.clients.some((c) => c.id === edit.id);
  return <>
    <Head title="Clientes">Quem aprova, por onde recebe o código e quantas rodadas de ajuste estão no contrato.</Head>
    <button type="button" className="btn btn-main mb-4" onClick={() => setEdit(blank(s.clients.length))}><Plus size={18} />Novo cliente</button>
    <ul className="divide-y divide-line rounded-md border border-line bg-white">
      {s.clients.map((c) => {
        const mine = s.posts.filter((p) => p.clientId === c.id), wait = mine.filter((p) => p.status === "pendente").length;
        return <li key={c.id} className="grid items-center gap-x-6 gap-y-2 p-4 md:grid-cols-[1.2fr_1.4fr_1fr_auto]">
          <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-full font-bold text-white" style={{ background: c.color }}>{c.name[0]}</span>
            <div><h2 className="font-bold">{c.name}</h2><p className="text-sm text-soft">{mine.length} posts, {wait} aguardando</p></div></div>
          <div className="min-w-0 text-[15px]"><p className="font-semibold">{c.approver}</p><p className="truncate text-soft">{c.email}</p>{c.phone && <p className="text-soft">{c.phone}</p>}</div>
          <div className="text-[15px]"><p>{c.maxRounds} {c.maxRounds === 1 ? "rodada" : "rodadas"} de ajuste</p><p className="text-soft">{c.requireIdentity ? "Exige código para aprovar" : "Aprova só com o nome"}</p></div>
          <button type="button" className="btn btn-line justify-self-start" onClick={() => setEdit(c)} aria-label={`Editar ${c.name}`}><Pencil size={16} />Editar</button>
        </li>;
      })}
      {!s.clients.length && <li className="p-6 text-soft">Cadastre o primeiro cliente para subir posts e gerar o link de aprovação.</li>}
    </ul>
    <section className="mt-8 max-w-xl space-y-4 rounded-md border border-line bg-white p-5">
      <Switch checked={s.settings.notifyOnFinish} onChange={(v) => void send({ type: "settings", patch: { notifyOnFinish: v } })} label="Avisar no WhatsApp quando o cliente finalizar a rodada" hint="O resumo chega pronto: o que foi aprovado e o que precisa mudar." />
      {s.settings.notifyOnFinish && <Field label="WhatsApp do atendimento"><input className="field" type="tel" value={phone} onChange={(e) => { const v = e.target.value; setPhone(v); clearTimeout(t.current); t.current = setTimeout(() => void send({ type: "settings", patch: { teamPhone: v } }), 500); }} /></Field>}
    </section>
    {edit && <Form key={edit.id} c={edit} isNew={!!isNew} onClose={() => setEdit(null)}
      onRemove={async () => { if (await send({ type: "clientRemove", id: edit.id })) { setEdit(null); toast(`${edit.name} removido.`); } }}
      onSave={async (c) => {
        const { id, ...patch } = c;
        if (await send(isNew ? { type: "clientAdd", client: c } : { type: "clientUpdate", id, patch })) { setEdit(null); toast(isNew ? `${c.name} cadastrado.` : "Cliente salvo."); }
      }} />}
  </>;
}

function Form({ c, isNew, onClose, onSave, onRemove }: { c: Client; isNew: boolean; onClose: () => void; onSave: (c: Client) => void; onRemove: () => void }) {
  const [v, setV] = useState(c), [sure, setSure] = useState(false), put = (p: Partial<Client>) => setV((o) => ({ ...o, ...p }));
  const phoneErr = v.phone && digits(v.phone).length < 10 ? "Inclua o DDD, por exemplo (11) 95555-0100." : undefined;
  return <Modal title={isNew ? "Novo cliente" : `Editar ${c.name}`} onClose={onClose}>
    <form className="space-y-5" onSubmit={(e) => {
      e.preventDefault(); if (phoneErr) return;
      const name = v.name.trim();
      onSave({ ...v, name, approver: v.approver.trim(), email: v.email.trim().toLowerCase(), handle: v.handle || name.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() });
    }}>
      <Field label="Nome do cliente"><input className="field" required autoFocus pattern=".*\S.*" value={v.name} onChange={(e) => put({ name: e.target.value })} /></Field>
      <Field label="Quem aprova"><input className="field" required pattern=".*\S.*" value={v.approver} placeholder="Nome e sobrenome" onChange={(e) => put({ approver: e.target.value })} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="E-mail"><input className="field" type="email" required value={v.email} onChange={(e) => put({ email: e.target.value })} /></Field>
        <Field label="WhatsApp" error={phoneErr}><input className="field" type="tel" value={v.phone} placeholder="(11) 95555-0100" onChange={(e) => put({ phone: e.target.value })} /></Field>
      </div>
      <Field label="Rodadas de ajuste por post" hint="Depois disso, o cliente é avisado de que a alteração está sujeita a orçamento extra.">
        <span className="flex items-center gap-4"><input type="range" min={1} max={3} step={1} value={v.maxRounds} onChange={(e) => put({ maxRounds: +e.target.value })} className="h-8 flex-1 accent-[var(--primary-ink)]" /><output className="w-20 font-bold">{v.maxRounds} {v.maxRounds === 1 ? "rodada" : "rodadas"}</output></span>
      </Field>
      <Switch checked={v.requireIdentity} onChange={(x) => put({ requireIdentity: x })} label="Exigir validação de identidade para aprovar" hint={v.requireIdentity ? "O cliente confirma um código de 4 dígitos." : "O cliente só informa o nome. O registro indica que não houve validação."} />
      <div className="flex flex-wrap gap-2 border-t border-line pt-5">
        <button className="btn btn-main">{isNew ? "Cadastrar cliente" : "Salvar cliente"}</button>
        {!isNew && <button type="button" className="btn btn-ghost ml-auto text-fix" onClick={() => (sure ? onRemove() : setSure(true))}>{sure ? "Remover cliente e posts?" : "Remover"}</button>}
      </div>
    </form>
  </Modal>;
}
