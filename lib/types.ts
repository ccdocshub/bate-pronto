export type Provider = "notion" | "trello" | "clickup";
export type Format = "estatica" | "carrossel" | "reels";
export type Status = "pendente" | "aprovado" | "ajuste";

export type Art = { kind: string; bg: string; fg: string; accent: string; lines: string[] };
export type Slide = { src?: string; art?: Art };

export type Brand = {
  name: string; logo: string | null; primary: string; secondary: string;
  footerOn: boolean; footerText: string;
};
export type Client = {
  id: string; token: string; name: string; handle: string; color: string;
  approver: string; email: string; phone: string;
  maxRounds: number; requireIdentity: boolean; finishedAt: string | null;
};
export type Comment = { at: string; who: string; text: string; version: number; extra: boolean };
export type Post = {
  id: string; clientId: string; title: string; format: Format; date: string; time: string;
  caption: string; slides: Slide[]; videoUrl?: string; status: Status; version: number;
  rounds: number; source: Provider | "manual"; comments: Comment[];
};
export type Who = { name: string; email: string; method: "codigo" | "nome"; session: string };
export type LogEntry = {
  id: string; at: string; action: "aprovado" | "ajuste" | "rodada"; clientId: string;
  postId: string | null; postTitle: string; version: number; content: string;
  who: Who; ip: string | null; comment: string; extra: boolean; prev: string; hash: string;
};
export type Notice = { id: string; at: string; clientId: string; text: string; read: boolean };
export type Connection = { source: string; clientId: string; count: number; at: string };
export type State = {
  rev: number; brand: Brand; clients: Client[]; posts: Post[]; log: LogEntry[]; notices: Notice[];
  connections: Partial<Record<Provider, Connection>>;
  settings: { notifyOnFinish: boolean; teamPhone: string };
  seen: string[];
};
export type Body =
  | { type: "brand"; patch: Partial<Brand> }
  | { type: "settings"; patch: Partial<State["settings"]> }
  | { type: "connect"; provider: Provider; connection: Connection; posts: Post[] }
  | { type: "disconnect"; provider: Provider }
  | { type: "clientAdd"; client: Client }
  | { type: "clientUpdate"; id: string; patch: Partial<Client> }
  | { type: "clientRemove"; id: string }
  | { type: "postAdd"; post: Post }
  | { type: "postMove"; id: string; date: string }
  | { type: "postVersion"; id: string; patch: Partial<Pick<Post, "slides" | "caption" | "videoUrl">> }
  | { type: "postRemove"; id: string }
  | { type: "decide"; postId: string; version: number; decision: "aprovado" | "ajuste"; comment: string; extra: boolean; who: Who }
  | { type: "finish"; clientId: string; who: Who }
  | { type: "readNotices" }
  | { type: "reset"; state: State };
export type Action = Body & { key: string; at: string };
