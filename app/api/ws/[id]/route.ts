import { apply } from "@/lib/reducer";
import type { Action, State } from "@/lib/types";

/* Com Upstash Redis: dados compartilhados entre aparelhos e abas anônimas.
   Rodando no computador: memória do próprio servidor.
   Na Vercel sem Redis: modo local, só no navegador de quem abriu. */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = Boolean(URL_ && TOKEN);
const shared = redis || !process.env.VERCEL;
const TTL = 60 * 60 * 24 * 30;

const g = globalThis as unknown as { __ws?: Map<string, State> };
const mem = (g.__ws ??= new Map());

async function cmd(...args: (string | number)[]) {
  const r = await fetch(URL_!, { method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(args) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`Redis: ${j.error ?? r.status}`);
  return j.result;
}
async function load(id: string): Promise<State | null> {
  if (!redis) return mem.get(id) ?? null;
  const v = await cmd("GET", `ws:${id}`);
  return v ? JSON.parse(v) : null;
}
async function rev(id: string) {
  return redis ? Number((await cmd("GET", `ws:${id}:rev`)) ?? 0) : (mem.get(id)?.rev ?? 0);
}
/** Grava só se ninguém gravou antes: duas pessoas ao mesmo tempo não se apagam. */
async function save(id: string, s: State, expected: number) {
  if (!redis) {
    if ((mem.get(id)?.rev ?? 0) !== expected) return false;
    mem.set(id, s);
    return true;
  }
  const lua = `if (redis.call('GET',KEYS[2]) or '0')~=ARGV[1] then return 0 end
redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[4]) redis.call('SET',KEYS[2],ARGV[3],'EX',ARGV[4]) return 1`;
  return (await cmd("EVAL", lua, 2, `ws:${id}`, `ws:${id}:rev`, String(expected), JSON.stringify(s), String(s.rev), TTL)) === 1;
}

type Ctx = { params: Promise<{ id: string }> };
const bad = (error: string, status: number) => Response.json({ error }, { status });
const valid = (id: string) => /^[a-z0-9]{16,40}$/.test(id);

export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!valid(id)) return bad("id inválido", 400);
  if (!shared) return Response.json({ mode: "local" });
  const known = Number(new URL(req.url).searchParams.get("rev") ?? 0);
  if (known && (await rev(id)) === known) return Response.json({ mode: "server", same: true });
  return Response.json({ mode: "server", state: await load(id) });
}

/** Cria o espaço, sem nunca sobrescrever um que já existe. */
export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!valid(id) || !shared) return bad("indisponível", 400);
  const s = (await req.json()) as State;
  if (!s?.brand || !Array.isArray(s.posts) || !Array.isArray(s.clients) || !(s.rev > 0)) return bad("dados inválidos", 400);
  await save(id, s, 0);
  return Response.json({ mode: "server", state: await load(id) });
}

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!valid(id) || !shared) return bad("indisponível", 400);
  const action = (await req.json()) as Action;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim().replace("::ffff:", "") || null;
  for (let i = 0; i < 5; i++) {
    const s = await load(id);
    if (!s) return bad("espaço não encontrado", 404);
    // Em aprovações, a hora que vale é a do servidor.
    const a = action.type === "decide" || action.type === "finish" ? { ...action, at: new Date().toISOString() } : action;
    const next = apply(s, a, ip);
    if (await save(id, next, s.rev)) return Response.json({ mode: "server", state: next });
  }
  return bad("tente de novo", 409);
}
