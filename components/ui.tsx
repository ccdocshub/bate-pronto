"use client";
import { ChevronLeft, ChevronRight, Clapperboard, Image as ImageIcon, Images, Pause, Play, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Brand, Post, Status } from "@/lib/types";
import { FORMAT, STATUS } from "@/lib/util";
import { SlideView } from "./Art";

export function Logo({ brand, className = "" }: { brand: Brand; className?: string }) {
  if (brand.logo) return <img src={brand.logo} alt={brand.name} className={`max-h-12 max-w-[180px] object-contain object-left ${className}`} />;
  return <span className={`text-[22px] leading-tight font-extrabold tracking-[-0.035em] ${className}`}>{brand.name || "Sua agência"}</span>;
}

export function StatusTag({ status, className = "" }: { status: Status; className?: string }) {
  const c = { pendente: "bg-wash text-soft", aprovado: "bg-ok-bg text-ok", ajuste: "bg-fix-bg text-fix" }[status];
  return <span className={`inline-block rounded px-1.5 py-0.5 text-[13px] leading-snug font-semibold whitespace-nowrap ${c} ${className}`}>{STATUS[status]}</span>;
}
export const FormatIcon = ({ format, size = 15 }: { format: Post["format"]; size?: number }) => {
  const I = { estatica: ImageIcon, carrossel: Images, reels: Clapperboard }[format];
  return <I size={size} aria-label={FORMAT[format]} />;
};

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer"><span className="block font-semibold">{label}</span>{hint && <span className="block text-sm text-soft">{hint}</span>}</label>
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-primary-ink" : "bg-[#9aa3af]"}`}>
        <span className={`absolute top-1 left-1 size-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block font-semibold">{label}</span>{children}
    {error ? <span role="alert" className="mt-1.5 block text-sm font-medium text-fix">{error}</span> : hint && <span className="mt-1.5 block text-sm text-soft">{hint}</span>}</label>;
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-auto max-h-[92dvh] w-[calc(100vw-24px)] overflow-y-auto rounded-lg bg-white p-0 text-ink backdrop:bg-[#10151d]/60 ${wide ? "max-w-4xl" : "max-w-lg"}`}>
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-white py-2.5 pr-2.5 pl-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="btn btn-ghost size-10 p-0"><X size={20} /></button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

/** Visualização da peça: estática, carrossel com arraste ou reels em 9:16. */
export function PostViewer({ post }: { post: Pick<Post, "format" | "slides" | "title" | "videoUrl"> }) {
  const [i, setI] = useState(0), [play, setPlay] = useState(true), x0 = useRef<number | null>(null);
  const n = post.slides.length, go = (d: number) => setI((v) => Math.max(0, Math.min(n - 1, v + d)));
  if (post.format === "reels") return (
    <div>
      <div className="relative mx-auto aspect-[9/16] max-h-[50dvh] overflow-hidden rounded-md bg-ink md:max-h-[66dvh]">
        <div className="reels-play size-full" style={{ animationPlayState: play ? "running" : "paused" }}><SlideView slide={post.slides[0]} alt={post.title} className="size-full" /></div>
        <button type="button" onClick={() => setPlay(!play)} aria-label={play ? "Pausar" : "Reproduzir"} className="absolute inset-0 grid place-items-center">
          {!play && <span className="grid size-16 place-items-center rounded-full bg-black/60 text-white"><Play size={28} fill="currentColor" /></span>}
          {play && <Pause size={18} className="absolute right-3 bottom-4 text-white drop-shadow" fill="currentColor" />}
        </button>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-black/30"><div className="reels-bar h-full bg-white" style={{ animationPlayState: play ? "running" : "paused" }} /></div>
      </div>
      {post.videoUrl && <a href={post.videoUrl} target="_blank" rel="noreferrer" className="btn btn-line mt-3 w-full">Abrir o vídeo completo</a>}
    </div>
  );
  return (
    <div role={n > 1 ? "group" : undefined} aria-label={n > 1 ? "Carrossel" : undefined} tabIndex={n > 1 ? 0 : undefined}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onPointerDown={(e) => { x0.current = e.clientX; }}
      onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); x0.current = null; }}
      className="relative mx-auto aspect-[4/5] max-h-[46dvh] touch-pan-y md:max-h-[66dvh] overflow-hidden rounded-md select-none">
      <div className="flex size-full transition-transform duration-300" style={{ transform: `translateX(-${i * 100}%)` }}>
        {post.slides.map((s, k) => <SlideView key={k} slide={s} alt={`${post.title}, imagem ${k + 1} de ${n}`} className="size-full shrink-0" />)}
      </div>
      {n > 1 && <>
        <span className="absolute top-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-[13px] font-semibold text-white tabular-nums">{i + 1}/{n}</span>
        {i > 0 && <button type="button" onClick={() => go(-1)} aria-label="Imagem anterior" className="absolute top-1/2 left-2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90"><ChevronLeft size={20} /></button>}
        {i < n - 1 && <button type="button" onClick={() => go(1)} aria-label="Próxima imagem" className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90"><ChevronRight size={20} /></button>}
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">{post.slides.map((_, k) => <span key={k} className={`size-2 rounded-full ring-1 ring-black/25 ${k === i ? "bg-white" : "bg-white/45"}`} />)}</div>
      </>}
    </div>
  );
}
