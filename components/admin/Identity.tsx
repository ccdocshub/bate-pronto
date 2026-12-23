"use client";
import { Upload, Wand2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Brand } from "@/lib/types";
import { isHex, logoColors, shrink } from "@/lib/util";
import { Field, Logo, Switch } from "../ui";
import { type AdminProps, Head } from "./Admin";

const PRESETS: [string, string, string][] = [
  ["Mar", "#0B4F6C", "#F2A541"], ["Mata", "#1F5B3A", "#F4C95D"], ["Goiaba", "#B3264A", "#FFC2A6"], ["Noite", "#22223B", "#F25F4C"], ["Uva", "#5A2A6B", "#8FE0C2"], ["Sol", "#FFC93C", "#155263"],
];

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return <Field label={label}><span className="flex gap-2">
    <input type="color" aria-label={`${label}, seletor`} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-14 shrink-0 cursor-pointer rounded-md border border-[#b9c0c9] bg-white p-1" />
    <input className="field tabular-nums" aria-label={`${label}, código`} value={text} maxLength={7} onChange={(e) => { const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`; setText(v); if (isHex(v)) onChange(v); }} />
  </span></Field>;
}

export default function Identity({ s, send, toast }: AdminProps) {
  // Aplica na hora na tela e grava quando a pessoa para de mexer.
  const [b, setB] = useState<Brand>(s.brand), t = useRef<ReturnType<typeof setTimeout>>(undefined), patch = useRef<Partial<Brand>>({});
  const file = useRef<HTMLInputElement>(null), sendRef = useRef(send);
  sendRef.current = send;
  const flush = () => { clearTimeout(t.current); if (Object.keys(patch.current).length) { void sendRef.current({ type: "brand", patch: patch.current }); patch.current = {}; } };
  useEffect(() => flush, []);
  const put = (p: Partial<Brand>) => { setB((o) => ({ ...o, ...p })); patch.current = { ...patch.current, ...p }; clearTimeout(t.current); t.current = setTimeout(flush, 90); };
  const upload = async (f?: File) => {
    if (!f) return;
    try { put({ logo: await shrink(f, 480, true) }); } catch { toast("Esse arquivo não abriu. Use PNG, JPG ou SVG."); }
  };
  return <>
    <Head title="Identidade">Cada mudança aparece na hora aqui no painel e na página que o cliente recebe.</Head>
    <div className="grid gap-8 xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <div className="space-y-7">
        <Field label="Nome da agência"><input className="field" value={b.name} maxLength={40} onChange={(e) => put({ name: e.target.value })} /></Field>
        <div>
          <p className="mb-1.5 font-semibold">Logo</p>
          <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void upload(e.dataTransfer.files[0]); }}
            className="brand-shift grid min-h-28 place-items-center rounded-md bg-primary p-4 text-on-primary"><Logo brand={b} /></div>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-line" onClick={() => file.current?.click()}><Upload size={17} />{b.logo ? "Trocar logo" : "Subir logo"}</button>
            {b.logo && <button type="button" className="btn btn-line" onClick={async () => {
              const c = await logoColors(b.logo!).catch(() => null);
              if (c) { put({ primary: c[0], secondary: c[1] }); toast("Cores do logo aplicadas."); } else toast("Esse logo não tem cor para usar.");
            }}><Wand2 size={17} />Usar cores do logo</button>}
            {b.logo && <button type="button" className="btn btn-ghost" onClick={() => put({ logo: null })}>Remover</button>}
          </div>
          <p className="mt-2 text-sm text-soft">O fundo do logo é a cor principal. Um PNG transparente fica melhor.</p>
        </div>
        <div>
          <div className="grid gap-4 sm:grid-cols-2"><ColorField label="Cor principal" value={b.primary} onChange={(v) => put({ primary: v })} /><ColorField label="Cor secundária" value={b.secondary} onChange={(v) => put({ secondary: v })} /></div>
          <div className="mt-3 flex flex-wrap gap-2">{PRESETS.map(([n, p, q]) => (
            <button key={n} type="button" onClick={() => put({ primary: p, secondary: q })} className="flex min-h-10 items-center gap-2 rounded-md border border-line bg-white pr-3 pl-1.5 text-sm font-semibold hover:border-soft">
              <span className="flex h-7 w-9 overflow-hidden rounded"><i className="flex-[2]" style={{ background: p }} /><i className="flex-1" style={{ background: q }} /></span>{n}</button>))}</div>
        </div>
        <div className="space-y-3 border-t border-line pt-6">
          <Switch checked={b.footerOn} onChange={(v) => put({ footerOn: v })} label="Assinatura no rodapé" hint="Aparece no painel e na página do cliente." />
          {b.footerOn && <input className="field" aria-label="Texto do rodapé" value={b.footerText} maxLength={60} onChange={(e) => put({ footerText: e.target.value })} />}
        </div>
      </div>
      <div className="xl:sticky xl:top-8 xl:self-start">
        <p className="mb-1.5 font-semibold">Como o cliente vê</p>
        <div className="grid place-items-center rounded-md border border-line bg-white px-4 py-10">
          <div className="w-full max-w-[300px] overflow-hidden rounded-[26px] border-[7px] border-ink bg-wash">
            <div className="brand-shift grid min-h-32 place-items-center bg-primary p-5 text-center text-on-primary"><Logo brand={b} className="!object-center" /></div>
            <div className="p-5"><p className="text-lg leading-snug font-bold">Os posts do {s.clients[0]?.name ?? "seu cliente"} estão prontos para você ver</p>
              <p className="mt-4 rounded-md border border-line bg-white p-2.5 text-sm text-soft">Seu e-mail ou WhatsApp</p>
              <p className="brand-shift mt-2 rounded-md bg-primary p-2.5 text-center text-sm font-semibold text-on-primary">Receber código</p>
              {b.footerOn && <p className="mt-6 text-center text-xs text-soft">{b.footerText}</p>}</div>
          </div>
        </div>
      </div>
    </div>
  </>;
}
