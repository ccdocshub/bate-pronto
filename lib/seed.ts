import { append, contentHash } from "./reducer";
import type { Art, Brand, Client, Format, Post, Provider, Slide, State } from "./types";
import { iso, planMonth, uid } from "./util";

/* ------------------------------------------------------------------
   EDITE AQUI antes de subir: nome e cores da agência que abrem a demo.
   Para o logo, coloque o arquivo em /public e use logo: "/logo.png".
------------------------------------------------------------------- */
export const AGENCIA: Brand = {
  name: "Agência Maré",
  logo: null,
  primary: "#0B4F6C",
  secondary: "#F2A541",
  footerOn: true,
  footerText: "Tecnologia por jeitinho",
};
export const WHATSAPP_ATENDIMENTO = "(11) 95555-0100";

const art = (kind: string, bg: string, fg: string, accent: string, ...lines: string[]): Slide => ({ art: { kind, bg, fg, accent, lines } as Art });
const day = (n: number) => { const m = planMonth(); return iso(new Date(m.getFullYear(), m.getMonth(), n)); };
type Raw = [day: number, time: string, format: Format, title: string, caption: string, slides: Slide[]];
const make = (clientId: string, source: Post["source"], rows: Raw[]): Post[] =>
  rows.map(([d, time, format, title, caption, slides]) => ({
    id: uid(), clientId, title, format, date: day(d), time, caption, slides,
    status: "pendente", version: 1, rounds: 0, source, comments: [],
  }));

const N = "#1E2B26", C = "#F3E9D8", R = "#C8452D", V = "#2F5D46", A = "#E9A23B", P = "#F0B8A6";

const cafeBase = (id: string) => make(id, "manual", [
  [5, "09:00", "estatica", "Horário de verão da loja", "Verão com a porta aberta até mais tarde.\n\nDe terça a domingo, das 8h às 20h. Na segunda a gente descansa.\n\n#cafeserraalta #cafeespecial", [art("sun", A, N, R, "Aberto", "até as 20h")]],
  [8, "12:00", "carrossel", "3 jeitos de coar em casa", "Mesmo grão, três xícaras bem diferentes. Arrasta pro lado e escolhe o seu.\n\nQual é o método da sua casa? Conta aqui nos comentários.\n\n#cafecoado #baristaemcasa", [
    art("type", V, C, A, "3 jeitos", "de coar", "em casa"), art("dripper", C, N, R, "V60", "Limpo e leve"), art("press", P, N, R, "Prensa", "Corpo e doçura"), art("moka", A, N, V, "Moka", "Curto e intenso")]],
  [13, "18:30", "reels", "Do pé à xícara", "14 meses entre a flor e o seu café da manhã. A gente resumiu em 20 segundos.\n\nCom a turma do Sítio Boa Vista, na Mantiqueira.\n\n#dopeaxicara #mantiqueira", [art("mountain", R, C, A, "Do pé", "à xícara")]],
  [16, "10:00", "estatica", "Grão do mês: Catuaí Amarelo", "Caramelo, laranja e um final bem doce.\n\nCatuaí Amarelo do Sítio Boa Vista, torra média. Pacote de 250 g na loja e no site.\n\n#graodomes #catuai", [art("beans", C, N, R, "Catuaí", "Amarelo")]],
]);

export const imports: Record<Provider, { sources: { name: string; info: string }[]; rows: Raw[] }> = {
  notion: {
    sources: [{ name: "Calendário editorial", info: "5 posts prontos para aprovação" }, { name: "Banco de ideias", info: "32 itens, sem data" }, { name: "Reuniões e pautas", info: "18 páginas" }],
    rows: [
      [7, "08:30", "reels", "Latte art em câmera lenta", "Coloca o som e respira.\n\nQuem fez foi a Bia, nossa barista há três anos.\n\n#latteart #barista", [art("cup", N, C, A, "Respira")]],
      [11, "11:00", "estatica", "Combo para dois", "Coado para dois, pão na chapa e bolo do dia por R$ 38.\n\nTodos os dias, das 8h ao meio-dia.\n\n#cafedamanha #cafeespecial", [art("plate", P, N, R, "Combo", "para dois")]],
      [19, "12:00", "carrossel", "Como guardar seu café", "Geladeira? Melhor não.\n\nQuatro cuidados simples para o pacote chegar cheiroso até a última xícara. Salva para não esquecer.\n\n#dicadecafe", [
        art("type", A, N, R, "Seu café", "merece", "durar"), art("jar", C, N, V, "Pote fechado", "Sem ar, sem luz"), art("beans", V, C, A, "Em grão", "Moa só na hora")]],
      [22, "18:30", "reels", "Bastidores da torra", "O primeiro estalo é a hora em que ninguém fala com o mestre de torra.\n\nAumenta o som aos 12 segundos.\n\n#torrafresca #bastidores", [art("roast", A, N, R, "O estalo")]],
      [27, "10:00", "estatica", "Clube do café", "Um grão diferente por mês, torrado na semana do envio.\n\nAs assinaturas do próximo mês vão até o último dia útil. Link na bio.\n\n#clubedocafe", [art("bag", V, C, A, "Clube", "do café")]],
    ],
  },
  trello: {
    sources: [{ name: "Produção de conteúdo", info: "3 cartões na lista Para aprovar" }, { name: "Onboarding", info: "Sem cartões prontos" }],
    rows: [
      [9, "17:00", "estatica", "Vaga de barista", "Tem vaga no balcão! Buscamos barista para o turno da tarde.\n\nManda seu currículo por direct.", [art("type", R, C, A, "Vem pro", "balcão")]],
      [20, "09:00", "estatica", "Moka na promoção", "Moka de 3 xícaras com 20% de desconto até domingo.", [art("moka", P, N, R, "Moka", "20% off")]],
      [25, "18:00", "reels", "Coado passo a passo", "Quatro minutos, uma receita: 15 g de café para 250 ml de água.", [art("dripper", V, C, A, "15 g", "250 ml")]],
    ],
  },
  clickup: {
    sources: [{ name: "Social media", info: "3 tarefas com status Pronto" }, { name: "Tráfego pago", info: "Sem peças finalizadas" }],
    rows: [
      [12, "12:00", "estatica", "Café gelado chegou", "Coado, gelo e uma rodela de laranja. Só no verão.", [art("sun", R, C, A, "Agora", "gelado")]],
      [23, "10:00", "carrossel", "Conheça o produtor", "Seu Antônio colhe à mão há 40 anos. Arrasta e conhece a história.", [art("mountain", V, C, A, "Seu", "Antônio"), art("beans", C, N, R, "40 anos", "de colheita")]],
      [28, "19:00", "reels", "Noite de degustação", "Seis cafés, uma mesa e bastante conversa. Inscrições no link da bio.", [art("cup", R, C, A, "Prova")]],
    ],
  },
};
export const importPosts = (p: Provider, clientId: string) => make(clientId, p, imports[p].rows);

const newClient = (c: Partial<Client>): Client => ({
  id: uid(), token: uid(), name: "", handle: "", color: V, approver: "", email: "", phone: "",
  maxRounds: 2, requireIdentity: true, finishedAt: null, ...c,
});

export function seed(): State {
  const cafe = newClient({ name: "Café Serra Alta", handle: "cafeserraalta", color: V, approver: "João Silva", email: "joao@empresa.com", phone: "(11) 95555-0142" });
  const casa = newClient({ name: "Ateliê Prumo", handle: "atelieprumo", color: "#6B4A3A", approver: "Helena Duarte", email: "helena@atelieprumo.com.br", phone: "(21) 95555-0178", maxRounds: 3 });
  const B = "#D9CFC1", M = "#6B4A3A", Z = "#33475B";
  const posts = [
    ...cafeBase(cafe.id),
    ...make(casa.id, "manual", [
      [6, "11:00", "estatica", "Cadeira Lume", "Freijó maciço e assento em palha natural. Feita à mão, uma por vez.\n\n#moveisautorais", [art("chair", B, M, "#C46A3F", "Lume")]],
      [14, "18:00", "carrossel", "Luz para ler", "Três luminárias para três cantos da casa.", [art("type", Z, B, "#E0B04C", "Luz", "para ler"), art("lamp", "#E0B04C", Z, B, "Arco"), art("lamp", M, B, "#E0B04C", "Mesa")]],
      [21, "10:00", "estatica", "Ateliê aberto", "No próximo sábado, das 10h às 16h, você vê de perto como tudo é feito.", [art("type", "#C46A3F", B, Z, "Ateliê", "aberto")]],
    ]),
  ];
  // Uma aprovação já feita, para o registro não abrir vazio.
  const p = posts[0]; p.status = "aprovado";
  const log = append([], {
    id: uid(), at: new Date(Date.now() - 26 * 3600e3).toISOString(), action: "aprovado", clientId: cafe.id, postId: p.id,
    postTitle: p.title, version: 1, content: contentHash(p), comment: "", extra: false, ip: null,
    who: { name: cafe.approver, email: cafe.email, method: "codigo", session: "exemplo0" },
  });
  return {
    rev: 1, brand: AGENCIA, clients: [cafe, casa], posts, log, notices: [], connections: {},
    settings: { notifyOnFinish: true, teamPhone: WHATSAPP_ATENDIMENTO }, seen: [],
  };
}
