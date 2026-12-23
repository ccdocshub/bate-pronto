"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { apply } from "./reducer";
import type { Action, Body, State } from "./types";
import { uid } from "./util";

const key = (ws: string) => `aprova:${ws}`;
const readLocal = (ws: string): State | null => {
  try { return JSON.parse(localStorage.getItem(key(ws)) ?? "null"); } catch { return null; }
};
const writeLocal = (ws: string, s: State) => {
  try { localStorage.setItem(key(ws), JSON.stringify(s)); return true; } catch { return false; }
};

export type Mode = "carregando" | "server" | "local";
export type Store = {
  state: State | null; mode: Mode; missing: boolean;
  /** true só quando a mudança ficou de fato gravada */
  send: (body: Body) => Promise<boolean>;
};

export function useWorkspace(ws: string | null, create?: () => State): Store {
  const [state, setState] = useState<State | null>(null);
  const [mode, setMode] = useState<Mode>("carregando");
  const [missing, setMissing] = useState(false);
  const cur = useRef<State | null>(null), modeRef = useRef<Mode>("carregando");
  const pending = useRef(0), queue = useRef<Promise<unknown>>(Promise.resolve());
  const createRef = useRef(create);

  const set = useCallback((s: State) => {
    cur.current = s; setState(s);
    return ws ? writeLocal(ws, s) : false;
  }, [ws]);
  const call = useCallback(async (method: string, body?: unknown, q = "") => {
    const r = await fetch(`/api/ws/${ws}${q}`, { method, cache: "no-store", body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, data: await r.json().catch(() => ({})) as { mode?: Mode; state?: State; same?: boolean } };
  }, [ws]);

  useEffect(() => {
    if (!ws) return;
    let live = true;
    const local = readLocal(ws);
    if (local) { cur.current = local; setState(local); }
    (async () => {
      let res;
      try { res = await call("GET"); } catch { res = { status: 0, data: {} as { mode?: Mode; state?: State } }; }
      if (!live) return;
      const m: Mode = res.data.mode === "server" ? "server" : "local";
      let s = res.data.state ?? null;
      if (!s) {
        s = cur.current ?? createRef.current?.() ?? null;
        if (s && m === "server") {
          const put = await call("PUT", s).catch(() => null);
          if (put?.data.state) s = put.data.state;
        }
      }
      if (!live) return;
      modeRef.current = m; setMode(m);
      if (s) { if (!pending.current) set(s); } else setMissing(true);
    })();
    const poll = setInterval(async () => {
      if (modeRef.current !== "server" || pending.current || document.hidden) return;
      try {
        const { data } = await call("GET", undefined, `?rev=${cur.current?.rev ?? 0}`);
        if (live && !pending.current && data.state) set(data.state);
      } catch { /* sem rede: tenta no próximo ciclo */ }
    }, 2500);
    const onStorage = (e: StorageEvent) => {
      if (modeRef.current !== "local" || e.key !== key(ws)) return;
      const s = readLocal(ws);
      if (s) { cur.current = s; setState(s); }
    };
    addEventListener("storage", onStorage);
    return () => { live = false; clearInterval(poll); removeEventListener("storage", onStorage); };
  }, [ws, call, set]);

  const send = useCallback((body: Body): Promise<boolean> => {
    const before = modeRef.current === "local" && ws ? readLocal(ws) ?? cur.current : cur.current;
    if (!before) return Promise.resolve(false);
    const action = { ...body, key: uid(), at: new Date().toISOString() } as Action;
    const next = apply(before, action);
    if (next === before) return Promise.resolve(false);
    const saved = set(next);
    pending.current++;
    const run = async () => {
      if (modeRef.current !== "server") return saved;
      for (let i = 0; i < 3; i++) {
        try {
          const r = await call("POST", action);
          if (r.status === 200 && r.data.state) {
            if (pending.current === 1) set(r.data.state);
            return r.data.state.seen.includes(action.key) || action.type === "reset";
          }
          if (r.status === 404) await call("PUT", before);
        } catch { /* tenta de novo */ }
        await new Promise((ok) => setTimeout(ok, 500 * (i + 1)));
      }
      const r = await call("GET").catch(() => null);
      if (r?.data.state) set(r.data.state);
      return false;
    };
    const p = queue.current.then(run).finally(() => { pending.current--; });
    queue.current = p.catch(() => {});
    return p;
  }, [ws, call, set]);

  return { state, mode, missing, send };
}
