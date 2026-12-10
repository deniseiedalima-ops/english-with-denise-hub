// Culture Club — funções compartilhadas (arquivos que começam com "_" não viram rota na Vercel).
// Sessões e inscrições ficam em duas bases do Notion, criadas sozinhas dentro da página
// "EWD Studio — Dashboard (Base de Dados)" na primeira vez que a venda é usada.
const L = require("./_lib");

const FUSO = "America/Fortaleza";
const FECHA_VENDA_MIN = 60;        // vendas fecham 1h antes de cada sessão
const JANELA_LEMBRETE_MIN = 15;     // o lembrete ainda sai até 15 min depois do horário (o cron roda a cada 5 min)

const LEMBRETES = [
  { tipo: "1h", min: 60, assunto: "Culture Club começa em 1 hora 🎬", frase: "Daqui a 1 hora começa o nosso Culture Club. Separa a pipoca e o fone!" },
  { tipo: "10min", min: 10, assunto: "Faltam 10 minutos para o Culture Club!", frase: "Faltam só 10 minutinhos. Já pode ir entrando na sala." },
  { tipo: "agora", min: 0, assunto: "Começou! Entra aqui no Culture Club 🍿", frase: "Começou! A sala já está aberta esperando por você." },
];

// Preços (R$). Alunos EWD têm dois cupons pessoais, criados no Studio (Culture Club → Cupons dos alunos):
//   cupom G (grátis): até GRATIS_POR_MES sessões avulsas grátis por mês
//   cupom D (desconto): sessão avulsa por PRECO_DESCONTO
const PRODUTOS = {
  avulso: { nome: "Sessão avulsa", preco: 20 },
  mes: { nome: "Combo do mês (todas as sessões do mês)", preco: 60 },
  trimestral: { nome: "Trimestral (3 meses de sessões)", preco: 150 },
};
const GRATIS_POR_MES = 2;
const PRECO_DESCONTO = 15;

const DB_SESSOES = "Culture Club — Sessões";
const DB_INSCRICOES = "Culture Club — Inscrições";

let cacheIds = null;

async function ensureDbs() {
  if (cacheIds) return cacheIds;
  if (process.env.NOTION_DB_CC_SESSOES && process.env.NOTION_DB_CC_INSCRICOES) {
    cacheIds = { sessoes: process.env.NOTION_DB_CC_SESSOES, inscricoes: process.env.NOTION_DB_CC_INSCRICOES };
    return cacheIds;
  }
  const kids = await L.listChildren(L.IDS.snapshot);
  const find = (t) => {
    const b = kids.find((k) => k.type === "child_database" && k.child_database && k.child_database.title === t);
    return b ? b.id : null;
  };
  let sessoes = find(DB_SESSOES);
  let inscricoes = find(DB_INSCRICOES);
  const parent = { type: "page_id", page_id: L.IDS.snapshot };
  if (!sessoes) {
    const db = await L.notion("/databases", "POST", {
      parent, is_inline: false,
      title: L.rt(DB_SESSOES, 1),
      properties: {
        "Sessão": { title: {} },
        "ID": { rich_text: {} },
        "Início": { date: {} },
        "Conteúdo": { rich_text: {} },
        "Parte": { number: {} },
        "Link do Meet": { url: {} },
        "Conduz": { select: { options: [{ name: "Liayna" }, { name: "Denise" }] } },
        "Ativa": { checkbox: {} },
      },
    });
    sessoes = db.id;
  }
  if (!inscricoes) {
    const db = await L.notion("/databases", "POST", {
      parent, is_inline: false,
      title: L.rt(DB_INSCRICOES, 1),
      properties: {
        "Nome": { title: {} },
        "E-mail": { email: {} },
        "WhatsApp": { phone_number: {} },
        "Produto": { select: { options: [{ name: "Sessão avulsa" }, { name: "Combo do mês" }, { name: "Trimestral" }, { name: "EWD grátis" }, { name: "Cortesia" }] } },
        "Sessões": { rich_text: {} },
        "Meses": { rich_text: {} },
        "Valor": { number: { format: "real" } },
        "Status": { select: { options: [{ name: "Aguardando pagamento", color: "yellow" }, { name: "Pago", color: "green" }, { name: "Cancelado", color: "red" }] } },
        "Aluno EWD": { checkbox: {} },
        "Cupom": { rich_text: {} },
        "ASAAS": { rich_text: {} },
        "Lembretes": { rich_text: {} },
        "Criado em": { date: {} },
      },
    });
    inscricoes = db.id;
  }
  // bases criadas por uma versão anterior: garante a coluna "Cupom"
  try {
    const info = await L.notion(`/databases/${inscricoes}`);
    if (!info.properties || !info.properties["Cupom"]) await L.notion(`/databases/${inscricoes}`, "PATCH", { properties: { "Cupom": { rich_text: {} } } });
  } catch (e) { /* segue sem travar a venda */ }
  cacheIds = { sessoes, inscricoes };
  return cacheIds;
}

// ---------- leitura ----------
const plain = (p) => (p && (p.rich_text || p.title) ? (p.rich_text || p.title).map((x) => x.plain_text).join("") : "");

function mesDe(d) {
  // "AAAA-MM" no fuso de Fortaleza
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit" }).formatToParts(d);
  return parts.find((x) => x.type === "year").value + "-" + parts.find((x) => x.type === "month").value;
}

function fmtData(d) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: "long", day: "2-digit", month: "2-digit" }).format(d);
}
function fmtHora(d) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).format(d);
}

async function lerSessoes({ desde } = {}) {
  const { sessoes } = await ensureDbs();
  const out = [];
  let cursor;
  do {
    const r = await L.notion(`/databases/${sessoes}/query`, "POST", {
      filter: { and: [{ property: "Ativa", checkbox: { equals: true } }, ...(desde ? [{ property: "Início", date: { on_or_after: desde.toISOString() } }] : [])] },
      sorts: [{ property: "Início", direction: "ascending" }],
      page_size: 100, ...(cursor ? { start_cursor: cursor } : {}),
    });
    for (const p of r.results) {
      const pr = p.properties;
      const ini = pr["Início"] && pr["Início"].date && pr["Início"].date.start;
      const id = plain(pr["ID"]).trim().toUpperCase();
      if (!ini || !id) continue;
      const inicio = new Date(ini.length <= 10 ? ini + "T19:00:00-03:00" : ini);
      out.push({
        pageId: p.id, id, inicio, mes: mesDe(inicio),
        titulo: plain(pr["Sessão"]), conteudo: plain(pr["Conteúdo"]),
        parte: pr["Parte"] && pr["Parte"].number, link: pr["Link do Meet"] && pr["Link do Meet"].url,
        conduz: pr["Conduz"] && pr["Conduz"].select ? pr["Conduz"].select.name : "",
      });
    }
    cursor = r.has_more ? r.next_cursor : null;
  } while (cursor);
  try {
    const ids = new Set(out.map((x) => x.id));
    sessoesDoStudio(await lerStudio()).forEach((x) => {
      if (ids.has(x.id)) return;
      if (desde && x.inicio < desde) return;
      out.push(x);
    });
    out.sort((a, b) => a.inicio - b.inicio);
  } catch (e) { /* sem o Studio, segue só com o Notion */ }
  return out;
}

function inscricaoCobre(insc, sessao) {
  return insc.sessoes.has(sessao.id) || insc.meses.has(sessao.mes);
}

function parseInscricao(p) {
  const pr = p.properties;
  const lista = (t) => new Set(plain(t).split(",").map((x) => x.trim().toUpperCase()).filter(Boolean));
  return {
    pageId: p.id,
    nome: plain(pr["Nome"]),
    email: pr["E-mail"] && pr["E-mail"].email,
    status: pr["Status"] && pr["Status"].select ? pr["Status"].select.name : "",
    sessoes: lista(pr["Sessões"]),
    meses: lista(pr["Meses"]),
    lembretes: lista(pr["Lembretes"]),
    lembretesTxt: plain(pr["Lembretes"]),
  };
}

async function lerInscricoesPagas() {
  const { inscricoes } = await ensureDbs();
  const out = [];
  let cursor;
  do {
    const r = await L.notion(`/databases/${inscricoes}/query`, "POST", {
      filter: { property: "Status", select: { equals: "Pago" } }, page_size: 100, ...(cursor ? { start_cursor: cursor } : {}),
    });
    out.push(...r.results.map(parseInscricao));
    cursor = r.has_more ? r.next_cursor : null;
  } while (cursor);
  return out;
}

// ---------- dados do Studio (snapshot no Notion), com cache curto ----------
let cacheSnap = { at: 0, data: null };
async function lerStudio() {
  if (cacheSnap.data && Date.now() - cacheSnap.at < 30000) return cacheSnap.data;
  const { loadSnapshot } = require("./notion.js");
  const { data } = await loadSnapshot();
  cacheSnap = { at: Date.now(), data: data || {} };
  return cacheSnap.data;
}

// Preços, textos e "como funciona" editáveis no Studio (Culture Club → Página de vendas)
const PAGINA_PADRAO = {
  titulo: "Culture Club",
  texto: "Filmes, séries, documentários e desenhos em inglês, ao vivo pelo Google Meet. A professora passa na tela e você só escuta, sem pressão para falar e sem precisar de streaming.",
  fatos: ["Sessões de até 1h", "4 sessões por mês", "Online", "Prêmio de frequência por semestre"],
  como: [
    { t: "Pagou, garantiu", d: "Assim que o Pix ou o cartão for aprovado, o link chega no seu e-mail." },
    { t: "Lembretes", d: "O link chega de novo 1h antes, 10 minutos antes e na hora da sessão." },
    { t: "Até 1h antes", d: "As vendas de cada sessão fecham 1 hora antes do início." },
    { t: "Sempre acontece", d: "Se você comprou, a sessão acontece, mesmo que seja só você." },
  ],
  vazio: "A programação do próximo mês sai no dia 15. Volte em breve!",
};
const INFO_PADRAO = { avulso: "Escolha 1 sessão da programação", mes: "Todas as sessões do mês escolhido", trimestral: "Todas as sessões de 3 meses seguidos" };
async function config() {
  let v = {};
  try { v = (await lerStudio()).ccVenda || {}; } catch (e) { v = {}; }
  const produtos = {};
  Object.entries(PRODUTOS).forEach(([k, d]) => {
    const o = (v.produtos || {})[k] || {};
    if (o.on === false) return;
    const preco = Number(o.preco);
    produtos[k] = { nome: String(o.nome || d.nome).slice(0, 80), preco: Number.isFinite(preco) && preco >= 0 ? preco : d.preco, info: String(o.info || INFO_PADRAO[k]).slice(0, 160) };
  });
  if (!Object.keys(produtos).length) produtos.avulso = { ...PRODUTOS.avulso, info: INFO_PADRAO.avulso };
  const p = v.pagina || {};
  const pagina = {
    titulo: String(p.titulo || PAGINA_PADRAO.titulo).slice(0, 80),
    texto: String(p.texto || PAGINA_PADRAO.texto).slice(0, 600),
    fatos: (Array.isArray(p.fatos) && p.fatos.length ? p.fatos : PAGINA_PADRAO.fatos).map((x) => String(x).slice(0, 60)).filter(Boolean).slice(0, 8),
    como: (Array.isArray(p.como) && p.como.length ? p.como : PAGINA_PADRAO.como).map((x) => ({ t: String(x.t || "").slice(0, 60), d: String(x.d || "").slice(0, 300) })).filter((x) => x.t || x.d).slice(0, 8),
    vazio: String(p.vazio || PAGINA_PADRAO.vazio).slice(0, 200),
  };
  const g = Number(v.gratisPorMes), dsc = Number(v.precoDesconto);
  return { produtos, pagina, gratisPorMes: Number.isFinite(g) && g >= 0 ? g : GRATIS_POR_MES, precoDesconto: Number.isFinite(dsc) && dsc >= 0 ? dsc : PRECO_DESCONTO };
}

// Sessões criadas no Studio (Culture Club → Sessões) com data e horário entram na programação
function sessoesDoStudio(data) {
  const cc = (data && data.cultureClub) || {};
  const out = [];
  (cc.sessions || []).forEach((s) => {
    if (!s || !s.date || s.venda === false) return;
    const m = String(s.time || "").match(/(\d{1,2})(?:\s*[:hH]\s*(\d{2}))?/);
    if (!m) return;
    const hh = String(Math.min(23, Number(m[1]))).padStart(2, "0"), mm = m[2] ? m[2] : "00";
    const inicio = new Date(`${s.date}T${hh}:${mm}:00-03:00`);
    if (isNaN(inicio)) return;
    const titulo = s.title || ("Sessão " + (s.num || "") + " do mês");
    out.push({
      pageId: null, id: String(s.id).toUpperCase(), inicio, mes: mesDe(inicio),
      titulo, conteudo: [s.type ? String(s.type).replace(/^\S+\s/, "") : "", titulo].filter(Boolean).join(" · "),
      parte: null, link: s.link || null, conduz: s.host || "",
    });
  });
  return out;
}

// ---------- cupons dos alunos (guardados no Studio) ----------
let cacheCupons = { at: 0, map: null };
async function lerCupons() {
  if (cacheCupons.map && Date.now() - cacheCupons.at < 30000) return cacheCupons.map;
  const data = await lerStudio();
  const map = {};
  Object.entries((data && data.ccCupons) || {}).forEach(([nome, c]) => {
    if (c && c.ativo === false) return;
    if (c && c.gratis) map[String(c.gratis).toUpperCase()] = { nome, tipo: "gratis" };
    if (c && c.desconto) map[String(c.desconto).toUpperCase()] = { nome, tipo: "desconto" };
  });
  cacheCupons = { at: Date.now(), map };
  return map;
}

async function usoGratis(codigo, mes) {
  const { inscricoes } = await ensureDbs();
  const r = await L.notion(`/databases/${inscricoes}/query`, "POST", {
    filter: { and: [
      { property: "Cupom", rich_text: { equals: codigo } },
      { property: "Meses", rich_text: { equals: mes } },
      { property: "Status", select: { equals: "Pago" } },
    ] }, page_size: 100,
  });
  return r.results.length;
}

// ---------- e-mail (SMTP do Google Workspace com senha de app) ----------
let transporter = null;
function mailer() {
  if (transporter) return transporter;
  const user = process.env.SMTP_USER, pass = process.env.SMTP_PASS;
  if (!user || !pass) throw new Error("Configure SMTP_USER e SMTP_PASS na Vercel para enviar e-mails.");
  const nodemailer = require("nodemailer");
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com", port: Number(process.env.SMTP_PORT || 465), secure: true,
    auth: { user, pass },
  });
  return transporter;
}

const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function blocoSessao(s) {
  const titulo = (s.conteudo || s.titulo) + (s.parte ? " · parte " + s.parte : "");
  const quando = fmtData(s.inicio) + " às " + fmtHora(s.inicio) + (s.conduz ? " · com a prof. " + s.conduz : "");
  return { titulo, quando };
}

function htmlEmail({ nome, frase, sessoes }) {
  const cards = sessoes.map((s) => {
    const b = blocoSessao(s);
    return '<div style="border:1px solid #e4dfea;border-radius:12px;padding:14px 16px;margin:0 0 10px">' +
      '<div style="font-weight:bold;font-size:16px">' + esc(b.titulo) + "</div>" +
      '<div style="color:#5a5360;font-size:14px;margin:2px 0 10px">' + esc(b.quando) + "</div>" +
      (s.link ? '<a href="' + esc(s.link) + '" style="display:inline-block;background:#E8821E;color:#141014;font-weight:bold;text-decoration:none;padding:10px 18px;border-radius:99px">Entrar no Meet</a>' +
        '<div style="font-size:12px;color:#857d8f;margin-top:8px">Link: ' + esc(s.link) + "</div>" : '<div style="font-size:13px;color:#857d8f">O link chega por aqui antes da sessão.</div>') +
      "</div>";
  }).join("");
  return '<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#141014">' +
    '<div style="background:#B19CD9;border-radius:14px 14px 0 0;padding:18px 22px">' +
    '<div style="font-size:13px;font-weight:bold">English with Denise</div>' +
    '<div style="font-size:22px;font-weight:bold;margin-top:4px">Culture Club</div></div>' +
    '<div style="border:1px solid #e4dfea;border-top:0;border-radius:0 0 14px 14px;padding:20px 22px">' +
    '<p style="margin:0 0 14px">Oi, ' + esc(nome) + "! " + esc(frase) + "</p>" + cards +
    '<p style="margin:14px 0 0;font-size:13px;color:#5a5360">Você vai receber o link de novo 1 hora antes, 10 minutos antes e na hora de cada sessão. Qualquer dúvida, é só responder este e-mail.</p>' +
    "</div></div>";
}

function textoEmail({ nome, frase, sessoes }) {
  return "Oi, " + nome + "! " + frase + "\n\n" + sessoes.map((s) => {
    const b = blocoSessao(s);
    return b.titulo + "\n" + b.quando + "\n" + (s.link ? "Link do Meet: " + s.link : "O link chega por aqui antes da sessão.");
  }).join("\n\n");
}

async function enviarCodigo(para, code) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  await mailer().sendMail({
    from: `English with Denise <${from}>`, to: para,
    subject: `Seu código de acesso ao EWD Studio: ${code}`,
    text: `Seu código de acesso ao EWD Studio é ${code}. Ele vale por cerca de 20 minutos. Se não foi você que pediu, ignore este e-mail.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:24px;background:#fffaf5;border-radius:16px;color:#2e241d">
      <div style="font-weight:700;color:#e8742a">★ English with Denise · Studio</div>
      <p style="font-size:16px">Seu código de acesso é:</p>
      <div style="font-size:34px;font-weight:800;letter-spacing:6px;background:#fff;border:2px solid #e8742a;border-radius:12px;padding:14px;text-align:center">${code}</div>
      <p style="font-size:13px;color:#86766a">Ele vale por cerca de 20 minutos. Se não foi você que pediu, é só ignorar este e-mail.</p></div>`,
  });
}

async function enviarEmail({ para, assunto, nome, frase, sessoes }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  await mailer().sendMail({
    from: { name: process.env.MAIL_FROM_NAME || "Denise | English with Denise", address: from },
    to: para, subject: assunto,
    text: textoEmail({ nome, frase, sessoes }),
    html: htmlEmail({ nome, frase, sessoes }),
    replyTo: process.env.MAIL_REPLY_TO || from,
  });
}

// ---------- ASAAS ----------
async function asaas(path, method = "GET", body) {
  const key = process.env.ASAAS_API_KEY;
  if (!key) throw new Error("Configure ASAAS_API_KEY na Vercel.");
  const base = process.env.ASAAS_BASE_URL || "https://api.asaas.com/v3";
  const r = await fetch(base + path, {
    method,
    headers: { access_token: key, "Content-Type": "application/json", "User-Agent": "ewd-studio" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = data && data.errors && data.errors[0] ? data.errors[0].description : "ASAAS respondeu " + r.status;
    const e = new Error(msg); e.status = r.status; throw e;
  }
  return data;
}

async function enviarConfirmacao(insc) {
  if (!insc.email) return;
  const agora = new Date();
  const sessoes = (await lerSessoes({ desde: new Date(agora.getTime() - 3 * 3600000) }))
    .filter((s) => inscricaoCobre(insc, s) && s.inicio.getTime() + 60 * 60000 > agora.getTime());
  await enviarEmail({
    para: insc.email,
    assunto: "Sua vaga no Culture Club está garantida 🎬",
    nome: (insc.nome || "").split(" ")[0] || "tudo bem",
    frase: "Sua vaga está garantida! Aqui estão suas sessões e o link para entrar.",
    sessoes,
  });
}

function hojeISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

module.exports = {
  FUSO, FECHA_VENDA_MIN, JANELA_LEMBRETE_MIN, LEMBRETES, PRODUTOS, GRATIS_POR_MES, PRECO_DESCONTO,
  lerCupons, usoGratis, enviarConfirmacao, config, lerStudio, enviarCodigo,
  ensureDbs, lerSessoes, lerInscricoesPagas, parseInscricao, inscricaoCobre, plain, mesDe, fmtData, fmtHora,
  enviarEmail, asaas, hojeISO,
};
