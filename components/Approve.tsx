"use client";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Grid3x3, Mail, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useWorkspace } from "@/lib/store";
import type { Body, Brand, Client, Post, Who } from "@/lib/types";
import { brandVars, digits, fmtDay, fmtStamp, FORMAT, uid } from "@/lib/util";
import { SlideView } from "./Art";
import Calendar from "./Calendar";
import { Field, FormatIcon, Logo, Modal, PostViewer, StatusTag } from "./ui";

export default function Approve({ ws, token }: { ws: string; token: string }) {
  const { state: s, missing, send } = useWorkspace(ws);
  const [who, setWho] = useState<Who | null>(null), client = s?.clients.find((c) => c.token === token), brand = s?.brand;
  useEffect(() => { try { const w = sessionStorage.getItem(`quem:${token}`); if (w) setWho(JSON.parse(w)); } catch { /* segue sem sessão salva */ } }, [token]);
  useEffect(() => { if (brand && client) document.title = `${client.name}: aprovação, ${brand.name}`; }, [brand, client]);

  if (missing || (s && !client)) return <main className="grid min-h-dvh place-items-center p-6"><div className="max-w-md">
    <h1 className="text-2xl font-extrabold">Este link não abriu aqui</h1>
    <p className="mt-2 text-soft">Ele pode ter sido trocado por um novo. Peça o link atualizado para a agência.</p></div></main>;
  if (!s || !client) return <div className="grid min-h-dvh place-items-center text-soft">Abrindo seus posts…</div>;
  // Se a agência passou a exigir código, uma entrada só com nome deixa de valer.
  const valid = who && (!client.requireIdentity || (who.method === "codigo" && who.email === client.email));
  return <div style={brandVars(s.brand.primary, s.brand.secondary)} className="flex min-h-dvh flex-col">
    {valid ? <Review brand={s.brand} client={client} who={who} posts={s.posts.filter((p) => p.clientId === client.id)} send={send} onLeave={() => { setWho(null); try { sessionStorage.removeItem(`quem:${token}`); } catch { /* ok */ } }} />
      : <Gate brand={s.brand} client={client} onEnter={(w) => { setWho(w); try { sessionStorage.setItem(`quem:${token}`, JSON.stringify(w)); } catch { /* ok */ } }} />}
    {s.brand.footerOn && s.brand.footerText && <footer className="mt-auto px-4 pt-8 pb-5 text-center text-sm text-soft">{s.brand.footerText}</footer>}
  </div>;
}

function Gate({ brand, client, onEnter }: { brand: Brand; client: Client; onEnter: (w: Who) => void }) {
  const [id, setId] = useState(""), [err, setErr] = useState(""), [code, setCode] = useState(""), [typed, setTyped] = useState(""), [via, setVia] = useState<"email" | "whats">("email");
  const newCode = () => { setCode(String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000))); setTyped(""); setErr(""); };
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    const v = id.trim().toLowerCase();
    if (!client.requireIdentity) return v ? onEnter({ name: id.trim(), email: "", method: "nome", session: uid() }) : setErr("Digite seu nome.");
    const phone = digits(v).replace(/^55(?=\d{10,11}$)/, ""), mine = digits(client.phone).replace(/^55(?=\d{10,11}$)/, "");
    if (v === client.email.toLowerCase()) setVia("email"); else if (phone.length >= 10 && phone === mine) setVia("whats");
    else return setErr("Este contato não está cadastrado. Confira se digitou certo ou fale com a agência.");
    newCode();
  };
  const check = (v: string) => {
    const d = digits(v).slice(0, 4); setTyped(d); setErr("");
    if (d.length < 4) return;
    if (d === code) onEnter({ name: client.approver, email: client.email, method: "codigo", session: uid() }); else setErr("Código incorreto. Confira a mensagem e tente de novo.");
  };
  return <>
    <header className="brand-shift grid min-h-[34dvh] place-items-center bg-primary p-6 text-on-primary"><Logo brand={brand} className="!max-h-20 !max-w-[260px] !object-center text-3xl" /></header>
    <main className="mx-auto w-full max-w-md px-5 py-8">
      {!code ? <form onSubmit={ask} noValidate>
        <h1 className="text-[26px] leading-tight font-extrabold">Os posts de {client.name} estão prontos para você ver</h1>
        <div className="mt-6"><Field label={client.requireIdentity ? "Seu e-mail ou WhatsApp cadastrado" : "Seu nome"} error={err}><input className="field" autoFocus value={id} autoComplete={client.requireIdentity ? "username" : "name"} onChange={(e) => { setId(e.target.value); setErr(""); }} /></Field></div>
        <button className="btn btn-main mt-4 min-h-12 w-full text-base">{client.requireIdentity ? "Receber código" : "Ver os posts"}</button>
        {client.requireIdentity && <p className="mt-4 text-sm text-soft">Sem senha e sem cadastro. O código confirma que é você quem está aprovando.</p>}
      </form> : <div>
        <h1 className="text-[26px] leading-tight font-extrabold">Digite o código que enviamos</h1>
        <p className="mt-2 text-soft">Foi para {via === "email" ? client.email : client.phone}.</p>
        <div className="mt-6"><Field label="Código de 4 dígitos" error={err}><input className="field h-16 text-center text-3xl font-bold tracking-[.4em] tabular-nums" inputMode="numeric" autoComplete="one-time-code" autoFocus value={typed} onChange={(e) => check(e.target.value)} /></Field></div>
        <div className="mt-4 flex justify-between"><button type="button" className="btn btn-ghost -ml-3" onClick={() => { setCode(""); setErr(""); }}>Trocar contato</button><button type="button" className="btn btn-ghost -mr-3" onClick={newCode}>Enviar outro código</button></div>
        <div key={code} role="status" className="chega fixed inset-x-0 top-4 z-30 mx-auto flex w-[min(400px,calc(100vw-32px))] items-start gap-3 rounded-lg border border-line bg-white p-4 shadow-xl">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white">{via === "email" ? <Mail size={18} /> : <MessageCircle size={18} />}</span>
          <div><p className="font-bold">{brand.name}</p><p>Seu código de aprovação é <strong className="text-lg tabular-nums">{code}</strong></p><p className="text-sm text-soft">Simulação do {via === "email" ? "e-mail" : "WhatsApp"} que o cliente recebe</p></div>
        </div>
      </div>}
    </main>
  </>;
}

function Review({ brand, client, who, posts, send, onLeave }: { brand: Brand; client: Client; who: Who; posts: Post[]; send: (b: Body) => Promise<boolean>; onLeave: () => void }) {
  const [view, setView] = useState<"cal" | "grid">("cal"), [open, setOpen] = useState<string | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const list = [...posts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const done = list.filter((p) => p.status !== "pendente").length, left = list.length - done, post = list.find((p) => p.id === open);
  return <>
    <header className="on-brand brand-shift bg-primary text-on-primary"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-8"><Logo brand={brand} />
      <p className="text-right text-sm">{who.name}<button type="button" className="block w-full text-right underline underline-offset-4" onClick={onLeave}>Sair</button></p></div></header>
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[28px] leading-tight font-extrabold">{client.name}</h1><p className="mt-1 text-soft">{done} de {list.length} posts revisados</p></div>
        <div role="group" aria-label="Modo de visualização" className="flex rounded-md border border-line bg-white p-1 max-sm:w-full">{([["cal", "Calendário", CalendarDays], ["grid", "Grade do Instagram", Grid3x3]] as const).map(([k, t, I]) => (
          <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded px-3 text-[15px] font-semibold whitespace-nowrap ${view === k ? "bg-primary text-on-primary" : "text-soft"}`}><I size={17} />{t}</button>))}</div>
      </div>
      {view === "cal" ? <Calendar posts={list} onOpen={(p) => setOpen(p.id)} /> : <FeedGrid client={client} posts={list} onOpen={(p) => setOpen(p.id)} />}
      <div className="h-24" />
    </main>
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-4 py-3"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4 md:px-4">
      {client.finishedAt ? <p className="flex items-center gap-2 font-semibold text-ok"><Check size={19} />Revisão enviada para a agência em {fmtStamp(client.finishedAt)}</p> : <>
        <p className="text-[15px]" role="status">{err || (!list.length ? "Nenhum post para revisar ainda." : left ? `${left === 1 ? "Falta 1 post" : `Faltam ${left} posts`}` : "Tudo revisado. Avise a agência.")}</p>
        {left ? <button type="button" className="btn btn-main min-h-11" onClick={() => setOpen(list.find((p) => p.status === "pendente")!.id)}>Revisar próximo</button>
          : <button type="button" className="btn btn-main min-h-11" disabled={busy || !list.length} onClick={async () => { setBusy(true); setErr((await send({ type: "finish", clientId: client.id, who })) ? "" : "Não deu para enviar. Tente de novo."); setBusy(false); }}>Finalizar revisão</button>}
      </>}
    </div></div>
    {post && <Piece key={post.id} post={post} client={client} who={who} list={list} send={send} onClose={() => setOpen(null)} onGo={setOpen} />}
  </>;
}

function FeedGrid({ client, posts, onOpen }: { client: Client; posts: Post[]; onOpen: (p: Post) => void }) {
  return <section aria-label="Grade do Instagram" className="mx-auto max-w-[480px] overflow-hidden rounded-md border border-line bg-white">
    <div className="flex items-center gap-4 p-4"><span className="grid size-16 shrink-0 place-items-center rounded-full text-2xl font-bold text-white" style={{ background: client.color }}>{client.name[0]}</span><div><p className="text-lg font-bold">{client.handle}</p><p className="text-sm text-soft">Assim fica o perfil com os posts novos, do mais recente para o mais antigo.</p></div></div>
    <div className="grid grid-cols-3 gap-0.5">{posts.toReversed().map((p) => (
      <button key={p.id} type="button" onClick={() => onOpen(p)} aria-label={`${p.title}, ${FORMAT[p.format]}`} className="relative aspect-[3/4] overflow-hidden">
        <SlideView slide={p.slides[0]} className="size-full" />
        {p.format !== "estatica" && <span className="absolute right-1.5 bottom-1.5 rounded bg-black/60 p-1 text-white"><FormatIcon format={p.format} size={14} /></span>}
        {p.status !== "pendente" && <StatusTag status={p.status} className="absolute bottom-1.5 left-1.5" />}
      </button>))}</div>
  </section>;
}

function Piece({ post, client, who, list, send, onClose, onGo }: { post: Post; client: Client; who: Who; list: Post[]; send: (b: Body) => Promise<boolean>; onClose: () => void; onGo: (id: string) => void }) {
  const [asking, setAsking] = useState(false), [text, setText] = useState(""), [extra, setExtra] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [stamp, setStamp] = useState(false);
  const i = list.findIndex((p) => p.id === post.id), next = [...list.slice(i + 1), ...list.slice(0, i)].find((p) => p.status === "pendente"), over = post.rounds >= client.maxRounds;
  const decide = async (decision: "aprovado" | "ajuste") => {
    setBusy(true); setErr("");
    const ok = await send({ type: "decide", postId: post.id, version: post.version, decision, comment: text.trim(), extra: over && extra, who });
    setBusy(false);
    if (!ok) return setErr("Não ficou registrado. A agência pode ter atualizado este post: confira e tente de novo.");
    if (decision === "aprovado") setStamp(true); setAsking(false);
  };
  return <Modal title={post.title} onClose={onClose} wide>
    <div className="grid gap-6 md:grid-cols-2">
      <div className="relative"><PostViewer post={post} />
        {stamp && post.status === "aprovado" && <div className="pointer-events-none absolute inset-0 grid place-items-center"><div className="carimbo rounded-lg border-[5px] border-ok bg-white/95 px-5 py-3 text-center text-ok"><p className="text-3xl font-extrabold tracking-tight">Aprovado</p><p className="text-sm font-semibold">{who.name}</p></div></div>}
      </div>
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{FORMAT[post.format]}, {fmtDay(post.date)} às {post.time}</p><p className="text-soft">{post.version > 1 ? `Versão ${post.version}, com os seus ajustes` : `Post ${i + 1} de ${list.length}`}</p></div>
          <div className="flex gap-1"><button type="button" aria-label="Post anterior" disabled={i === 0} className="btn btn-line size-10 p-0" onClick={() => onGo(list[i - 1].id)}><ChevronLeft size={18} /></button><button type="button" aria-label="Próximo post" disabled={i === list.length - 1} className="btn btn-line size-10 p-0" onClick={() => onGo(list[i + 1].id)}><ChevronRight size={18} /></button></div></div>
        <div><h3 className="mb-1 font-bold">Legenda</h3><p className="leading-relaxed whitespace-pre-line">{post.caption || "Sem legenda."}</p></div>
        <div className="sticky bottom-0 mt-auto -mb-5 border-t border-line bg-white pt-4 pb-5">
          {err && <p role="alert" className="mb-3 font-medium text-fix">{err}</p>}
          {post.status !== "pendente" ? <>
            <p className={`font-semibold ${post.status === "aprovado" ? "text-ok" : "text-fix"}`}>{post.status === "aprovado" ? "Você aprovou este post." : "Ajuste pedido. A agência vai mandar uma nova versão."}</p>
            {post.status === "ajuste" && <p className="mt-1 text-soft">{post.comments.at(-1)?.text}</p>}
            <button type="button" className="btn btn-main mt-3 min-h-12 w-full" onClick={() => (next ? onGo(next.id) : onClose())}>{next ? "Próximo post" : "Voltar para finalizar"}</button>
          </> : asking ? <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void decide("ajuste"); }}>
            <Field label="O que precisa mudar?"><textarea className="field" rows={3} required autoFocus value={text} placeholder="Ex.: trocar o preço para R$ 42" onChange={(e) => setText(e.target.value)} /></Field>
            {over && <label className="flex cursor-pointer gap-3 rounded-md bg-fix-bg p-3 text-fix"><input type="checkbox" required checked={extra} onChange={(e) => setExtra(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#a03c10]" /><span><strong className="block">Alteração sujeita a orçamento extra</strong>As {client.maxRounds > 1 ? `${client.maxRounds} rodadas incluídas já foram usadas` : "alterações incluídas já foram usadas"} neste post. Estou ciente e quero pedir mesmo assim.</span></label>}
            <div className="flex gap-2"><button className="btn btn-main min-h-12 flex-1" disabled={busy || !text.trim() || (over && !extra)}>Enviar pedido</button><button type="button" className="btn btn-ghost" onClick={() => setAsking(false)}>Voltar</button></div>
          </form> : <>
            <div className="flex gap-2"><button type="button" className="btn min-h-12 flex-1 bg-ok text-base text-white hover:brightness-110" disabled={busy} onClick={() => void decide("aprovado")}><Check size={19} />Aprovar</button><button type="button" className="btn btn-line min-h-12 flex-1 text-base" disabled={busy} onClick={() => setAsking(true)}>Pedir ajuste</button></div>
            <p className={`mt-2.5 text-sm ${over ? "font-semibold text-fix" : "text-soft"}`}>{over ? "Novas alterações estão sujeitas a orçamento extra." : `Ajustes incluídos neste post: ${client.maxRounds - post.rounds} de ${client.maxRounds}.`}</p>
          </>}
        </div>
      </div>
    </div>
  </Modal>;
}
