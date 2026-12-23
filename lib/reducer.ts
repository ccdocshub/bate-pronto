import { sha256 } from "js-sha256";
import type { Action, LogEntry, Post, State } from "./types";

/** Impressão digital da peça: prova qual arte e legenda foram vistas. */
export const contentHash = (p: Post) =>
  sha256(JSON.stringify([p.title, p.format, p.caption, p.slides, p.videoUrl ?? ""]));

// A ordem dos campos é fixa, para o cálculo dar o mesmo resultado sempre.
const entryHash = (e: Omit<LogEntry, "hash">) =>
  sha256(JSON.stringify([
    e.id, e.at, e.action, e.clientId, e.postId, e.postTitle, e.version, e.content,
    e.who.name, e.who.email, e.who.method, e.who.session, e.ip, e.comment, e.extra, e.prev,
  ]));

/** Cada registro guarda o hash do anterior: alterar um quebra todos os seguintes. */
export function append(log: LogEntry[], e: Omit<LogEntry, "hash" | "prev">): LogEntry[] {
  const full = { ...e, prev: log.at(-1)?.hash ?? "inicio" };
  return [...log, { ...full, hash: entryHash(full) }];
}
export function verifyLog(log: LogEntry[]) {
  return log.every((e, i) => e.prev === (log[i - 1]?.hash ?? "inicio") && entryHash(e) === e.hash);
}

const step = (s: State, a: Action, ip: string | null): State => {
  const client = (id: string, patch: object) => s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c));
  switch (a.type) {
    case "brand": return { ...s, brand: { ...s.brand, ...a.patch } };
    case "settings": return { ...s, settings: { ...s.settings, ...a.patch } };
    case "connect": {
      const have = new Set(s.posts.filter((p) => p.source === a.provider).map((p) => p.clientId + p.title));
      return {
        ...s, connections: { ...s.connections, [a.provider]: a.connection },
        posts: [...s.posts, ...a.posts.filter((p) => !have.has(p.clientId + p.title))],
        clients: client(a.connection.clientId, { finishedAt: null }),
      };
    }
    case "disconnect": {
      const connections = { ...s.connections };
      delete connections[a.provider];
      return { ...s, connections };
    }
    case "clientAdd": return { ...s, clients: [...s.clients, a.client] };
    case "clientUpdate": return { ...s, clients: client(a.id, a.patch) };
    case "clientRemove":
      return { ...s, clients: s.clients.filter((c) => c.id !== a.id), posts: s.posts.filter((p) => p.clientId !== a.id) };
    case "postAdd":
      return { ...s, posts: [...s.posts, a.post], clients: client(a.post.clientId, { finishedAt: null }) };
    case "postMove": return { ...s, posts: s.posts.map((p) => (p.id === a.id ? { ...p, date: a.date } : p)) };
    case "postRemove": return { ...s, posts: s.posts.filter((p) => p.id !== a.id) };
    case "postVersion": {
      const post = s.posts.find((p) => p.id === a.id);
      if (!post) return s;
      return {
        ...s, clients: client(post.clientId, { finishedAt: null }),
        posts: s.posts.map((p) => (p.id === a.id ? { ...p, ...a.patch, version: p.version + 1, status: "pendente" } : p)),
      };
    }
    case "decide": {
      const post = s.posts.find((p) => p.id === a.postId);
      const c = s.clients.find((x) => x.id === post?.clientId);
      // Só vale para a versão que o cliente viu, e uma decisão por versão.
      if (!post || !c || post.version !== a.version || post.status !== "pendente") return s;
      const adjust = a.decision === "ajuste";
      const extra = adjust && post.rounds >= c.maxRounds;
      if (extra && !a.extra) return s;
      return {
        ...s,
        posts: s.posts.map((p) => p.id !== post.id ? p : {
          ...p, status: a.decision, rounds: p.rounds + (adjust ? 1 : 0),
          comments: adjust ? [...p.comments, { at: a.at, who: a.who.name, text: a.comment, version: p.version, extra }] : p.comments,
        }),
        log: append(s.log, {
          id: a.key, at: a.at, action: a.decision, clientId: c.id, postId: post.id, postTitle: post.title,
          version: post.version, content: contentHash(post), who: a.who, ip, comment: a.comment, extra,
        }),
      };
    }
    case "finish": {
      const c = s.clients.find((x) => x.id === a.clientId);
      if (!c || c.finishedAt) return s;
      const mine = s.posts.filter((p) => p.clientId === c.id);
      const n = (st: string) => mine.filter((p) => p.status === st).length;
      if (n("pendente")) return s;
      const adjusts = mine.filter((p) => p.status === "ajuste");
      const text = [
        `${c.name}: ${a.who.name} finalizou a revisão.`,
        `${n("aprovado")} ${n("aprovado") === 1 ? "aprovada" : "aprovadas"}, ${adjusts.length} com ajuste.`,
        ...adjusts.map((p) => `• ${p.title}: ${p.comments.at(-1)?.text ?? ""}`),
      ].join("\n");
      return {
        ...s, clients: client(c.id, { finishedAt: a.at }),
        notices: s.settings.notifyOnFinish ? [{ id: a.key, at: a.at, clientId: c.id, text, read: false }, ...s.notices] : s.notices,
        log: append(s.log, {
          id: a.key, at: a.at, action: "rodada", clientId: c.id, postId: null, postTitle: "Revisão finalizada",
          version: 0, content: "", who: a.who, ip, comment: "", extra: false,
        }),
      };
    }
    case "readNotices": return { ...s, notices: s.notices.map((n) => ({ ...n, read: true })) };
    case "reset": return a.state;
  }
};

export function apply(s: State, a: Action, ip: string | null = null): State {
  if (s.seen.includes(a.key)) return s;
  const next = step(s, a, ip);
  if (next === s) return s; // ação recusada
  return { ...next, rev: s.rev + 1, seen: [...s.seen.slice(-60), a.key] };
}
