"use client";
import { Check, Copy, ExternalLink, Link2, MessageCircle, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Client, Format, Post, Slide } from "@/lib/types";
import { fmtDay, fmtStamp, FORMAT, iso, planMonth, PROVIDER, shrink, uid, waLink } from "@/lib/util";
import { SlideView } from "../Art";
import Calendar from "../Calendar";
import { Field, Modal, PostViewer, StatusTag } from "../ui";
import { type AdminProps, Head } from "./Admin";

export default function Content(p: AdminProps) {
  const { s, send, toast, go } = p;
  const [sel, setSel] = useState(""), [open, setOpen] = useState<string | null>(null), [up, setUp] = useState(false), [link, setLink] = useState(false);
  const client = s.clients.find((c) => c.id === sel) ?? s.clients[0];
  if (!client) return <><Head title="Calendário">Cadastre um cliente para começar.</Head><button type="button" className="btn btn-main" onClick={() => go("clientes")}>Ir para clientes</button></>;
  const posts = s.posts.filter((x) => x.clientId === client.id), n = (st: string) => posts.filter((x) => x.status === st).length, post = posts.find((x) => x.id === open);
  return <>
    <Head title="Calendário" />
    <div className="mb-6 flex flex-wrap items-end gap-x-3 gap-y-3">
      <label className="block min-w-56 max-sm:w-full"><span className="mb-1 block text-sm font-semibold text-soft">Cliente</span>
        <select className="field font-semibold" value={client.id} onChange={(e) => setSel(e.target.value)}>{s.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <button type="button" className="btn btn-line min-h-11" onClick={() => setUp(true)}><Upload size={17} />Subir arte manualmente</button>
      <button type="button" className="btn btn-main min-h-11" onClick={() => setLink(true)}><Link2 size={17} />Copiar link de aprovação</button>
    </div>
    <Calendar posts={posts} onOpen={(x) => setOpen(x.id)} onMove={(id, date) => { if (s.posts.find((x) => x.id === id)?.date !== date) { void send({ type: "postMove", id, date }); toast(`Post movido para ${fmtDay(date)}.`); } }}
      extra={<p className="text-[15px]"><strong className="text-ok">{n("aprovado")}</strong> {n("aprovado") === 1 ? "aprovado" : "aprovados"}, <strong className="text-fix">{n("ajuste")}</strong> com ajuste, <strong>{n("pendente")}</strong> aguardando</p>} />
    {up && <UploadForm {...p} client={client} onClose={() => setUp(false)} />}
    {link && <LinkBox {...p} client={client} onClose={() => setLink(false)} />}
    {post && <Detail key={post.id} {...p} client={client} post={post} onClose={() => setOpen(null)} />}
  </>;
}

function LinkBox({ s, ws, synced, client, toast, onClose }: AdminProps & { client: Client; onClose: () => void }) {
  const url = `${location.origin}/a/${ws}/${client.token}`, [ok, setOk] = useState(false), input = useRef<HTMLInputElement>(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setOk(true); toast("Link copiado."); } catch { input.current?.select(); setOk(false); }
  };
  useEffect(() => { void copy(); }, []); // eslint-disable-line
  const text = `Oi, ${client.approver.split(" ")[0]}! Os posts de ${client.name} estão prontos para sua aprovação: ${url}\n\n${s.brand.name}`;
  return <Modal title={`Link de ${client.name}`} onClose={onClose}>
    <div className="flex gap-2"><input ref={input} readOnly aria-label="Link de aprovação" className="field" value={url} onFocus={(e) => e.target.select()} /><button type="button" className="btn btn-main min-h-11" onClick={copy}>{ok ? <Check size={17} /> : <Copy size={17} />}{ok ? "Copiado" : "Copiar"}</button></div>
    <p className="mt-4">{client.requireIdentity ? <>Para entrar, {client.approver} usa <strong>{client.email}</strong>{client.phone && <> ou <strong>{client.phone}</strong></>} e confirma um código.</> : <>Quem abrir informa o nome e já pode aprovar.</>}</p>
    {!synced && <p className="mt-3 rounded-md bg-fix-bg p-3 text-[15px] text-fix">Modo local: abra em outra aba normal deste navegador. Aba anônima e outros aparelhos precisam do Redis conectado.</p>}
    <div className="mt-5 flex flex-wrap gap-2">
      {client.phone && <a className="btn btn-line" target="_blank" rel="noreferrer" href={waLink(client.phone, text)}><MessageCircle size={17} />Enviar no WhatsApp</a>}
      <a className="btn btn-line" target="_blank" rel="noreferrer" href={url}><ExternalLink size={17} />Abrir como cliente</a>
    </div>
  </Modal>;
}

function Slides({ format, slides, onChange, toast }: { format: Format; slides: Slide[]; onChange: (s: Slide[]) => void; toast: (t: string) => void }) {
  const ref = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), many = format === "carrossel";
  const add = async (fs: FileList | null) => {
    if (!fs?.length) return;
    setBusy(true);
    try {
      const got: Slide[] = [];
      for (const f of [...fs].slice(0, many ? 10 : 1)) got.push({ src: await shrink(f, 1000) });
      onChange(many ? [...slides, ...got].slice(0, 10) : got);
    } catch { toast("Esse arquivo não abriu. Use JPG, PNG ou WebP."); }
    setBusy(false);
  };
  return <div>
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(e.dataTransfer.files); }} className="flex min-h-32 flex-wrap items-center gap-3 rounded-md border-2 border-dashed border-[#b9c0c9] p-3">
      {slides.map((x, i) => <div key={i} className="relative"><SlideView slide={x} alt={`Imagem ${i + 1}`} className="h-28 w-[90px] rounded" /><button type="button" aria-label={`Tirar imagem ${i + 1}`} onClick={() => onChange(slides.filter((_, k) => k !== i))} className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-ink text-white"><X size={15} /></button></div>)}
      {(many ? slides.length < 10 : !slides.length) && <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="btn btn-line mx-auto"><Upload size={17} />{busy ? "Preparando…" : many ? "Escolher imagens" : format === "reels" ? "Escolher capa" : "Escolher imagem"}</button>}
    </div>
    <input ref={ref} type="file" accept="image/*" multiple={many} hidden onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
  </div>;
}

function UploadForm({ s, client, send, toast, onClose }: AdminProps & { client: Client; onClose: () => void }) {
  const first = planMonth(); first.setDate(15);
  const [v, setV] = useState({ clientId: client.id, title: "", format: "estatica" as Format, date: iso(first), time: "10:00", caption: "", videoUrl: "", slides: [] as Slide[] }), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const put = (p: Partial<typeof v>) => setV((o) => ({ ...o, ...p }));
  return <Modal title="Subir arte" onClose={onClose}>
    <form className="space-y-5" onSubmit={async (e) => {
      e.preventDefault();
      if (!v.slides.length) return setErr("Escolha pelo menos uma imagem.");
      setBusy(true);
      const { videoUrl, ...rest } = v;
      const post: Post = { ...rest, ...(v.format === "reels" && videoUrl ? { videoUrl } : {}), id: uid(), status: "pendente", version: 1, rounds: 0, source: "manual", comments: [] };
      if (await send({ type: "postAdd", post })) { toast(`Post no calendário em ${fmtDay(v.date)}.`); onClose(); } else setBusy(false);
    }}>
      <fieldset><legend className="mb-1.5 font-semibold">Formato</legend><div className="grid grid-cols-3 gap-2">{(Object.keys(FORMAT) as Format[]).map((f) => (
        <label key={f} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-md border font-semibold has-focus-visible:outline-3 ${v.format === f ? "border-primary-ink bg-primary/8 text-primary-ink" : "border-line"}`}><input type="radio" name="f" className="sr-only" checked={v.format === f} onChange={() => put({ format: f, slides: f === "carrossel" ? v.slides : v.slides.slice(0, 1) })} />{FORMAT[f]}</label>))}</div></fieldset>
      <div><Slides format={v.format} slides={v.slides} onChange={(slides) => { put({ slides }); setErr(""); }} toast={toast} />{err && <p role="alert" className="mt-1.5 text-sm font-medium text-fix">{err}</p>}</div>
      {v.format === "reels" && <Field label="Link do vídeo (opcional)" hint="Drive, YouTube ou Vimeo. O cliente abre a partir da capa."><input className="field" type="url" pattern="https?://.*" value={v.videoUrl} placeholder="https://" onChange={(e) => put({ videoUrl: e.target.value })} /></Field>}
      <Field label="Título"><input className="field" required pattern=".*\S.*" value={v.title} onChange={(e) => put({ title: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-4"><Field label="Data"><input className="field" type="date" required value={v.date} onChange={(e) => put({ date: e.target.value })} /></Field><Field label="Horário"><input className="field" type="time" required value={v.time} onChange={(e) => put({ time: e.target.value })} /></Field></div>
      {s.clients.length > 1 && <Field label="Cliente"><select className="field" value={v.clientId} onChange={(e) => put({ clientId: e.target.value })}>{s.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
      <Field label="Legenda"><textarea className="field" rows={5} value={v.caption} onChange={(e) => put({ caption: e.target.value })} /></Field>
      <button className="btn btn-main w-full" disabled={busy}>Colocar no calendário</button>
    </form>
  </Modal>;
}

function Detail({ s, client, post, send, toast, onClose }: AdminProps & { client: Client; post: Post; onClose: () => void }) {
  const [edit, setEdit] = useState(false), [slides, setSlides] = useState(post.slides), [caption, setCaption] = useState(post.caption), [sure, setSure] = useState(false);
  const last = s.log.findLast((e) => e.postId === post.id && e.version === post.version);
  const changed = slides !== post.slides || caption !== post.caption;
  return <Modal title={post.title} onClose={onClose} wide>
    <div className="grid gap-6 md:grid-cols-2">
      <div>{edit ? <Slides format={post.format} slides={slides} onChange={setSlides} toast={toast} /> : <PostViewer post={post} />}</div>
      <div className="space-y-5">
        <div><StatusTag status={post.status} />
          <p className="mt-2">{FORMAT[post.format]}, {fmtDay(post.date)} às {post.time}</p>
          <p className="text-soft">Versão {post.version}. {post.rounds > client.maxRounds ? `Passou das ${client.maxRounds} rodadas incluídas, com ${post.rounds} pedidos. ` : `${post.rounds} de ${client.maxRounds} rodadas de ajuste usadas. `}Origem: {post.source === "manual" ? "envio manual" : PROVIDER[post.source]}.</p></div>
        {last && last.action === "aprovado" && <p className="rounded-md bg-ok-bg p-3 text-ok"><strong>Aprovado por {last.who.name}</strong>{last.who.email && ` (${last.who.email})`} em {fmtStamp(last.at)}</p>}
        {post.comments.length > 0 && <div><h3 className="mb-2 font-bold">Pedidos do cliente</h3><ul className="space-y-2">{post.comments.toReversed().map((c, i) => <li key={i} className="rounded-md bg-fix-bg p-3"><p>{c.text}</p><p className="mt-1 text-sm text-fix">{c.who}, versão {c.version}, {fmtStamp(c.at)}{c.extra && ". Sujeito a orçamento extra"}</p></li>)}</ul></div>}
        {edit ? <Field label="Legenda"><textarea className="field" rows={9} value={caption} onChange={(e) => setCaption(e.target.value)} /></Field> : <div><h3 className="mb-1 font-bold">Legenda</h3><p className="whitespace-pre-line">{post.caption || "Sem legenda."}</p></div>}
        {edit && post.status === "aprovado" && <p className="text-sm text-soft">Este post já foi aprovado. Uma nova versão volta para o cliente aprovar de novo.</p>}
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          {edit ? <><button type="button" className="btn btn-main" disabled={!changed || !slides.length} onClick={async () => { if (await send({ type: "postVersion", id: post.id, patch: { slides, caption } })) { setEdit(false); toast(`Versão ${post.version + 1} enviada para aprovação.`); } }}>Enviar versão {post.version + 1}</button><button type="button" className="btn btn-ghost" onClick={() => { setEdit(false); setSlides(post.slides); setCaption(post.caption); }}>Cancelar</button></>
            : <><button type="button" className={`btn ${post.status === "ajuste" ? "btn-main" : "btn-line"}`} onClick={() => setEdit(true)}>Fazer nova versão</button><button type="button" className="btn btn-ghost ml-auto text-fix" onClick={() => { if (!sure) return setSure(true); void send({ type: "postRemove", id: post.id }); toast("Post excluído. As decisões continuam no registro."); }}>{sure ? "Excluir mesmo?" : "Excluir"}</button></>}
        </div>
      </div>
    </div>
  </Modal>;
}
