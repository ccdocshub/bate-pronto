"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Post } from "@/lib/types";
import { fmtDay, fmtMonth, FORMAT, iso, planMonth } from "@/lib/util";
import { SlideView } from "./Art";
import { FormatIcon, StatusTag } from "./ui";

const WEEK = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const EDGE = { pendente: "border-l-[#9aa3af]", aprovado: "border-l-ok", ajuste: "border-l-[#d9591c]" };

export default function Calendar({ posts, onOpen, onMove, extra }: {
  posts: Post[]; onOpen: (p: Post) => void; onMove?: (id: string, date: string) => void; extra?: React.ReactNode;
}) {
  const [month, setMonth] = useState(planMonth), [over, setOver] = useState<string | null>(null);
  const y = month.getFullYear(), m = month.getMonth(), lead = month.getDay(), days = new Date(y, m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => (i < lead || i >= lead + days ? null : iso(new Date(y, m, i - lead + 1))));
  const today = iso(new Date());
  const inMonth = posts.filter((p) => p.date.startsWith(iso(month).slice(0, 7))).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <section aria-label="Calendário">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="min-w-44 text-xl font-bold">{fmtMonth(month)}</h2>
        <button type="button" aria-label="Mês anterior" onClick={() => setMonth(new Date(y, m - 1, 1))} className="btn btn-line size-10 p-0"><ChevronLeft size={18} /></button>
        <button type="button" aria-label="Próximo mês" onClick={() => setMonth(new Date(y, m + 1, 1))} className="btn btn-line size-10 p-0"><ChevronRight size={18} /></button>
        <div className="ml-auto">{extra}</div>
      </div>

      <div className="hidden overflow-hidden rounded-md border border-line bg-line md:block">
        <div className="grid grid-cols-7 gap-px">
          {WEEK.map((w) => <div key={w} className="bg-white px-2 py-1.5 text-sm font-semibold text-soft">{w}</div>)}
          {cells.map((d, i) => (
            <div key={d ?? `x${i}`}
              onDragOver={d && onMove ? (e) => { e.preventDefault(); setOver(d); } : undefined}
              onDragLeave={() => setOver(null)}
              onDrop={d && onMove ? (e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain"); if (id) onMove(id, d); } : undefined}
              className={`min-h-[104px] min-w-0 p-1.5 ${!d ? "bg-wash" : over === d ? "bg-secondary/25" : "bg-white"}`}>
              {d && <>
                <span className={`mb-1 inline-grid h-6 min-w-6 place-items-center rounded-full px-1 text-sm tabular-nums ${d === today ? "bg-secondary font-bold text-on-secondary" : "text-soft"}`}>{Number(d.slice(8))}</span>
                <div className="space-y-1">
                  {inMonth.filter((p) => p.date === d).map((p) => (
                    <button key={p.id} type="button" onClick={() => onOpen(p)} draggable={!!onMove} onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}
                      className={`chega flex w-full items-stretch gap-2 overflow-hidden rounded border border-l-4 border-line text-left hover:border-r-soft hover:border-y-soft ${EDGE[p.status]}`}>
                      <SlideView slide={p.slides[0]} className="h-[58px] w-[44px] shrink-0" />
                      <span className="min-w-0 flex-1 py-1 pr-1 text-[13px] leading-[1.25]">
                        <span className="line-clamp-2 font-semibold">{p.title}</span>
                        <span className="mt-0.5 flex items-center gap-1 text-soft"><FormatIcon format={p.format} size={13} />{p.time}</span>
                      </span>
                      <span className="sr-only">{p.status}</span>
                    </button>
                  ))}
                </div>
              </>}
            </div>
          ))}
        </div>
      </div>

      <ul className="space-y-2 md:hidden">
        {inMonth.map((p) => (
          <li key={p.id}><button type="button" onClick={() => onOpen(p)} className={`flex w-full items-center gap-3 overflow-hidden rounded-md border border-l-4 border-line bg-white text-left ${EDGE[p.status]}`}>
            <SlideView slide={p.slides[0]} className="h-[84px] w-[67px] shrink-0" />
            <span className="min-w-0 flex-1 py-2 pr-3">
              <span className="block truncate font-semibold">{p.title}</span>
              <span className="mb-1 block text-sm text-soft">{fmtDay(p.date)}, {p.time}. {FORMAT[p.format]}</span>
              <StatusTag status={p.status} />
            </span>
          </button></li>
        ))}
      </ul>
      {!inMonth.length && <p className="mt-4 text-soft">Nenhum post em {fmtMonth(month).toLowerCase()}.</p>}
      <div className="mt-3 hidden gap-5 text-sm text-soft md:flex">
        {([["#9aa3af", "Aguardando"], ["#17734a", "Aprovado"], ["#d9591c", "Pediu ajuste"]] as const).map(([c, t]) => <span key={t} className="flex items-center gap-1.5"><span className="h-3.5 w-1 rounded-full" style={{ background: c }} />{t}</span>)}
      </div>
    </section>
  );
}
