// Público: dados da página de inscrição do Culture Club (/culture).
// Monta tudo a partir do snapshot do Studio: sessões (aba Sessões do Culture Club) + configuração de venda
// (Culture Club → Inscrições, só da dona). Nunca devolve o link do Meet nem dados de participantes.
const L = require("./_lib");
const { loadSnapshot } = require("./notion.js");

const TERMOS_PADRAO = [
  { t: "Onde", d: "as sessões acontecem no Google Meet, com o acompanhamento de uma professora." },
  { t: "Vaga", d: "a vaga fica garantida depois que o pagamento é confirmado pelo WhatsApp. Sessões gratuitas de alunos EWD também precisam ser confirmadas." },
  { t: "Link", d: "o convite chega no e-mail informado. O link é pessoal e pode ser repassado para outra pessoa, desde que o aviso seja feito até 1 hora antes do início da sessão." },
  { t: "Entrada", d: "o nome ou o e-mail usado no Meet precisa ser o mesmo do cadastro. Caso contrário, a entrada não é autorizada. Se algum imprevisto acontecer, entre em contato pelo WhatsApp." },
  { t: "Faltas", d: "quem não puder ir deve avisar pelo WhatsApp até 1 hora antes do início da sessão, para tentar a troca por outra sessão do mesmo mês. Sem aviso, a sessão conta como usada." },
  { t: "Cancelamento", d: "se uma sessão for cancelada pelo Culture Club, o participante escolhe entre outra data ou o reembolso em até 48 horas." },
  { t: "Câmera e microfone", d: "são opcionais. Ninguém é obrigado a falar ou aparecer." },
  { t: "Convivência", d: "o clube é um espaço acolhedor. Comportamentos considerados suspeitos não serão tolerados." },
  { t: "Uso de imagem", d: "prints e fotos da sessão só são postados com autorização. Quem não autorizar pode participar do mesmo jeito." },
  { t: "Dados", d: "nome, e-mail e telefone são usados só para organizar as sessões e para o contato sobre o clube." },
];
const INTRO = "Uma pausa na semana para assistir a uma boa história em inglês, com áudio e legenda, sem prova e sem pressa. Preencha o formulário abaixo para participar!";
const IMAGEM = "Prints e fotos da sessão em que eu apareça podem ser postados no Instagram e na comunidade do English with Denise.";
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function mesAtual() { return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 7); } // fuso de Fortaleza
function addMes(m, n) { let [y, mo] = m.split("-").map(Number); mo += n; y += Math.floor((mo - 1) / 12); mo = (((mo - 1) % 12) + 12) % 12 + 1; return `${y}-${String(mo).padStart(2, "0")}`; }
function quando(s) {
  if (!s.date || !/^\d{4}-\d{2}-\d{2}/.test(s.date)) return "data a confirmar";
  const [y, m, d] = s.date.slice(0, 10).split("-").map(Number);
  const wd = DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${wd}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}` + (s.time ? ` · ${s.time}` : "");
}
function numero(v, site) {
  let n = String((v && v.whatsapp) || "").replace(/\D/g, "");
  if (!n && site && Array.isArray(site.links)) {
    const w = site.links.find((l) => l.type === "whatsapp" && l.url);
    if (w) { const u = String(w.url); const m = u.match(/wa\.me\/(\d+)/); n = m ? m[1] : (/^[\d\s()+-]{8,}$/.test(u) ? u.replace(/\D/g, "") : ""); }
  }
  if (n && n.length <= 11) n = "55" + n;
  return n;
}
const num = (x, d) => (x === "" || x == null || isNaN(+x) ? d : +x);

function montar(data) {
  const v = data.ccVenda || {}, c = data.cultureClub || {};
  const inicio = c.start || "2027-03", agora = mesAtual(), base = agora < inicio ? inicio : agora;
  const porMes = c.perMonth || 4, todas = Array.isArray(c.sessions) ? c.sessions : [];
  const meses = [base, addMes(base, 1)].map((m) => {
    let ss = todas.filter((x) => x.month === m).sort((a, b) => (a.num || 0) - (b.num || 0));
    if (!ss.length) ss = Array.from({ length: porMes }, (_, i) => ({ id: `${m}-${i + 1}`, num: i + 1 }));
    return { mes: m, sessoes: ss.map((s, i) => ({ id: String(s.id), titulo: s.title || `Sessão ${s.num || i + 1}`, detalhe: s.detail || s.type || (s.title ? "" : "programação a confirmar"), data: quando(s) })) };
  });
  const termos = (Array.isArray(v.termos) && v.termos.length ? v.termos : TERMOS_PADRAO).filter((t) => t && (t.t || t.d)).map((t) => ({ t: t.t || "", d: t.d || "" }));
  return {
    aberto: v.aberto !== false,
    whatsapp: numero(v, data.site),
    precoSessao: num(v.precoSessao, 20),
    precoCombo: num(v.precoCombo, 60),
    gratisAluno: num(v.gratisAluno, 2),
    intro: v.intro || INTRO,
    imagemTexto: v.imagemTexto || IMAGEM,
    termos,
    meses,
  };
}

let cache = { at: 0, out: null };
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    if (Date.now() - cache.at > 20000) { const { data } = await loadSnapshot(); cache = { at: Date.now(), out: montar(data || {}) }; }
    res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
    res.statusCode = 200; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify({ cc: cache.out }));
  } catch (e) {
    L.send(res, 500, { error: "Página indisponível no momento." });
  }
};
module.exports._padrao = { TERMOS_PADRAO, INTRO, IMAGEM, montar };
