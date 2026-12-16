// EWD Studio ⇄ Notion. One endpoint, several actions (POST JSON {action, ...}).
const L = require("./_lib");
const { IDS, notion } = L;

// ---------- Snapshot (full dashboard copy stored as JSON code blocks) ----------
async function loadSnapshot(pageId = IDS.snapshot) {
  const blocks = await L.listChildren(pageId);
  const groups = {};
  for (const b of blocks) {
    if (b.type !== "code") continue;
    const stamp = (b.code.caption || []).map((x) => x.plain_text).join("") || "0";
    const body = (b.code.rich_text || []).map((x) => x.plain_text).join("");
    (groups[stamp] = groups[stamp] || []).push(body);
  }
  const stamps = Object.keys(groups).sort((a, b) => Number(b) - Number(a));
  for (const s of stamps) {
    try { return { data: JSON.parse(groups[s].join("")), savedAt: Number(s) }; } catch (e) { /* incomplete group, try older */ }
  }
  return { data: null, savedAt: 0 };
}

async function saveSnapshot(data, expect, pageId = IDS.snapshot) {
  const json = JSON.stringify(data);
  if (json.length > 3_800_000) throw new Error(`Dados grandes demais para salvar (${Math.round(json.length / 1024)} KB). Use fotos menores ou remova algumas imagens da página de links.`);
  const stamp = String(Date.now());
  const perBlock = 100 * 1990;
  const children = [];
  for (let i = 0; i < json.length; i += perBlock) {
    children.push({ object: "block", type: "code", code: { language: "json", caption: L.rt(stamp, 1), rich_text: L.rt(json.slice(i, i + perBlock), 100) } });
  }
  const before = await L.listChildren(pageId);
  if (expect != null) {
    // Só grava se ninguém salvou depois da cópia que este aparelho leu (evita um aparelho apagar o que o outro acabou de salvar)
    const stamps = before.filter((b) => b.type === "code").map((b) => Number((b.code.caption || []).map((x) => x.plain_text).join("") || 0));
    const current = stamps.length ? Math.max(...stamps) : 0;
    if (current !== Number(expect)) return { conflict: true, savedAt: current };
  }
  // Um bloco por envio: o Notion recusa pedidos acima de ~500 KB (fotos da página deixam a cópia grande).
  for (const ch of children) await L.notion(`/blocks/${pageId}/children`, "PATCH", { children: [ch] });
  // Remove previous copies only after the new one is written.
  for (const b of before) {
    if (b.type === "code") await notion(`/blocks/${b.id}`, "DELETE").catch(() => {});
  }
  if (expect != null) {
    // Outro aparelho gravou ao mesmo tempo? Avisa para este aparelho juntar de novo.
    const after = await L.listChildren(pageId);
    const newer = after.some((b) => b.type === "code" && Number((b.code.caption || []).map((x) => x.plain_text).join("") || 0) > Number(stamp));
    if (newer) return { conflict: true, savedAt: Number(stamp) };
  }
  return { savedAt: Number(stamp), bytes: json.length };
}

// ---------- Turmas ----------
function studentProps(s, key, active) {
  const members = Array.isArray(s.members) && s.members.length ? s.members : String(s.name || "").split("+").map((x) => x.trim()).filter(Boolean);
  return {
    Turma: L.title(s.name),
    Chave: L.text(key),
    "Nível": L.select(s.level),
    Dia: L.select(s.day),
    "Horário": L.text(s.time),
    Tipo: L.select(s.group || "Individual"),
    Alunos: L.text(members.join(", ")),
    "Última aula": L.text(s.last),
    Progresso: L.num(s.progress === undefined || s.progress === "" ? null : Number(s.progress) / 100),
    "Link Google Meet": L.url(s.meet),
    "Observações": L.text(active ? s.notes : ["Inativo", s.reason].filter(Boolean).join(" — ")),
    Ativo: L.check(active),
  };
}

async function upsertStudent({ student, key, oldKey, active = true }) {
  if (!student || !key) throw new Error("Turma sem dados.");
  let page = (oldKey && oldKey !== key && (await L.findByText(IDS.turmas, "Chave", oldKey))) || (await L.findByText(IDS.turmas, "Chave", key));
  // Inactive students may have been stored with an empty-day key.
  if (!page) page = await L.findByText(IDS.turmas, "Chave", `${student.name}||`);
  const properties = studentProps(student, key, active);
  if (page) { await notion(`/pages/${page.id}`, "PATCH", { properties }); return { id: page.id, url: page.url }; }
  const created = await notion("/pages", "POST", { parent: { database_id: IDS.turmas }, properties });
  return { id: created.id, url: created.url };
}

async function turmaRelation(key, name) {
  let page = await L.findByText(IDS.turmas, "Chave", key);
  if (!page && name) {
    const r = await notion(`/databases/${IDS.turmas}/query`, "POST", { filter: { property: "Turma", title: { equals: name } }, page_size: 1 });
    page = r.results[0];
  }
  return page ? { relation: [{ id: page.id }] } : { relation: [] };
}

// ---------- Registros de aula ----------
function dateBR(iso) { if (!iso) return ""; const [, m, d] = String(iso).slice(0, 10).split("-"); return `${d}/${m}`; }

async function upsertRecord({ record }) {
  const r = record || {};
  if (!r.id) throw new Error("Registro sem ID.");
  const presencas = Array.isArray(r.attendance) ? r.attendance.map((a) => `${a.name}: ${a.status}`).join("\n") : r.status;
  const properties = {
    Aula: L.title(`${dateBR(r.makeupDate || r.date)} · ${r.student} · ${r.lesson || "Aula"}`.slice(0, 200)),
    "ID EWD": L.text(String(r.id)),
    Data: L.date(r.makeupDate || r.date),
    Turma: await turmaRelation(r.schedule, r.student),
    Status: L.select(r.status),
    "Presenças": L.text(presencas),
    "Warm-up": L.text(r.warmup),
    "Lição": L.text(r.lesson),
    Progresso: L.num(r.progress === undefined ? null : Number(r.progress) / 100),
    "Onde parou": L.text(r.stoppedAt),
    "Homework enviado": L.select(r.homeworkDone),
    "Observação": L.text(r.note),
    "Reposição manual": L.check(r.manualMakeup),
  };
  const page = await L.findByText(IDS.aulas, "ID EWD", String(r.id));
  if (page) { await notion(`/pages/${page.id}`, "PATCH", { properties }); return { id: page.id, url: page.url }; }
  const created = await notion("/pages", "POST", { parent: { database_id: IDS.aulas }, properties });
  return { id: created.id, url: created.url };
}

// ---------- Meeting notes + transcrições ----------
function h2(t) { return { object: "block", type: "heading_2", heading_2: { rich_text: L.rt(t, 1) } }; }

async function saveMeeting({ meeting }) {
  const m = meeting || {};
  if (!m.id) throw new Error("Meeting sem ID.");
  const properties = {
    "Título": L.title(m.title || `${m.student || "Meeting geral"} · ${m.date || m.week || ""}`),
    "ID EWD": L.text(String(m.id)),
    Data: L.date(m.date || m.createdAt || m.week),
    Semana: L.date(m.week),
    Turma: m.studentKey || m.student ? await turmaRelation(m.studentKey, m.student) : { relation: [] },
    "Aluno(s)": L.text(m.student || "Meeting geral"),
    "Duração (min)": L.num(m.durationMin),
    "Link Google Meet": L.url(m.meetLink),
    Resumo: L.text(m.summary),
    "Notas da professora": L.text(m.teacherNotes),
    Origem: L.select(m.source === "recorded" ? "🎙️ Gravada no painel" : "📋 Colada manualmente"),
  };
  const children = [];
  if (m.summary) { children.push(h2("✨ Resumo da aula")); children.push(...L.paragraphs(m.summary)); }
  if (m.teacherNotes) { children.push(h2("📝 Notas da professora")); children.push(...L.paragraphs(m.teacherNotes)); }
  for (const [name, r] of Object.entries(m.reports || {})) {
    const a = (r && r.ai) || {}, st = (r && r.stats) || {};
    children.push(h2(`📊 Feedback — ${name}`));
    const lines = [
      a.headline || "",
      `Fala: ${st.talkShare ?? "—"}% · Inglês: ${100 - (st.ptPct || 0)}% · Palavras em inglês: ${st.enWords ?? "—"}`,
      a.scores ? "Notas: " + Object.entries(a.scores).map(([k, v]) => `${k} ${v}`).join(" · ") : "",
      ...(a.errors || []).map((e) => `✗ ${e.said} → ${e.correct}${e.why ? ` (${e.why})` : ""}`),
      r.public && r.public.url ? `Link do aluno: ${r.public.url}` : "",
    ].filter(Boolean).join("\n");
    children.push(...L.paragraphs(lines));
  }
  children.push(h2("🎙️ Transcrição"));
  children.push(...(m.transcript ? L.paragraphs(m.transcript) : L.paragraphs("(sem transcrição)")));

  const existing = await L.findByText(IDS.meetings, "ID EWD", String(m.id));
  if (existing) await notion(`/pages/${existing.id}`, "PATCH", { archived: true });
  const created = await notion("/pages", "POST", { parent: { database_id: IDS.meetings }, properties, children: children.slice(0, 90) });
  if (children.length > 90) await L.appendChildren(created.id, children.slice(90));
  return { id: created.id, url: created.url };
}

async function deleteMeeting({ id }) {
  const page = await L.findByText(IDS.meetings, "ID EWD", String(id));
  if (page) await notion(`/pages/${page.id}`, "PATCH", { archived: true });
  return { ok: true };
}

// ---------- Relatórios de aula publicados (link para o aluno) ----------
async function publishReport({ report, pageId }) {
  if (!report || !report.key) throw new Error("Relatório sem chave.");
  if (pageId) await notion(`/pages/${pageId}`, "PATCH", { archived: true }).catch(() => {});
  const json = JSON.stringify(report);
  const children = [];
  for (let i = 0; i < json.length; i += 100 * 1990) children.push({ object: "block", type: "code", code: { language: "json", rich_text: L.rt(json.slice(i, i + 100 * 1990), 100) } });
  const created = await notion("/pages", "POST", {
    parent: { page_id: IDS.snapshot },
    properties: { title: L.title(`📊 Relatório · ${report.student || ""} · ${report.date || ""}`) },
    children: children.slice(0, 90),
  });
  return { pageId: created.id };
}
async function unpublishReport({ pageId }) {
  if (pageId) await notion(`/pages/${pageId}`, "PATCH", { archived: true }).catch(() => {});
  return { ok: true };
}

// ---------- Projetos 2027 ----------
async function upsertProject({ project }) {
  const pr = project || {};
  if (!pr.id) throw new Error("Projeto sem ID.");
  const steps = Array.isArray(pr.steps) ? pr.steps : [];
  const done = steps.filter((x) => x.done).length;
  const guests = Array.isArray(pr.guests) ? pr.guests : [];
  const properties = {
    Projeto: L.title(pr.name || "Projeto sem nome"),
    "ID EWD": L.text(String(pr.id)),
    Tipo: L.select(pr.type),
    Status: L.select(pr.status),
    Trimestre: L.select(pr.quarter || "Sem data"),
    "Data alvo": L.date(pr.targetDate),
    "Descrição": L.text(pr.description),
    "Público / objetivo": L.text(pr.goal),
    "Próximos passos": L.text(steps.map((x) => (x.done ? "☑ " : "☐ ") + x.text).join("\n")),
    Progresso: L.num(steps.length ? done / steps.length : 0),
    Convidados: L.text(guests.map((g) => [g.name, g.topic, g.status, g.date, g.contact].filter(Boolean).join(" · ")).join("\n")),
  };
  const page = await L.findByText(IDS.projects, "ID EWD", String(pr.id));
  if (page) { await notion(`/pages/${page.id}`, "PATCH", { properties }); return { id: page.id, url: page.url }; }
  const created = await notion("/pages", "POST", { parent: { database_id: IDS.projects }, properties });
  return { id: created.id, url: created.url };
}

// ---------- Instagram: posts & ideias ----------
async function upsertPost({ post }) {
  const p = post || {};
  if (!p.id) throw new Error("Post sem ID.");
  const m = p.metrics || {};
  const n = (v) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));
  const inter = [m.likes, m.comments, m.saves, m.shares].map((v) => n(v) || 0).reduce((a, b) => a + b, 0);
  let rel = { relation: [] };
  if (p.projectId) {
    const pg = await L.findByText(IDS.projects, "ID EWD", String(p.projectId));
    if (pg) rel = { relation: [{ id: pg.id }] };
  }
  const properties = {
    Post: L.title(p.title || "Sem título"),
    "ID EWD": L.text(String(p.id)),
    Etapa: L.select(p.stage),
    Formato: L.select(p.format),
    Data: L.date(p.date),
    Pilar: L.select(p.pillar),
    Objetivo: L.select(p.objective),
    "Nível": L.select(p.level),
    Projeto: rel,
    Alcance: L.num(n(m.reach)),
    Curtidas: L.num(n(m.likes)),
    "Comentários": L.num(n(m.comments)),
    Salvos: L.num(n(m.saves)),
    Compartilhamentos: L.num(n(m.shares)),
    Engajamento: L.num(n(m.reach) ? inter / n(m.reach) : null),
    "Notas / roteiro": L.text(p.notes),
  };
  const page = await L.findByText(IDS.posts, "ID EWD", String(p.id));
  if (page) { await notion(`/pages/${page.id}`, "PATCH", { properties }); return { id: page.id, url: page.url }; }
  const created = await notion("/pages", "POST", { parent: { database_id: IDS.posts }, properties });
  return { id: created.id, url: created.url };
}

async function deleteItem({ kind, id }) {
  const db = kind === "project" ? IDS.projects : kind === "post" ? IDS.posts : null;
  if (!db) throw new Error("Tipo desconhecido.");
  const page = await L.findByText(db, "ID EWD", String(id));
  if (page) await notion(`/pages/${page.id}`, "PATCH", { archived: true });
  return { ok: true };
}

async function ping() {
  const p = await notion(`/pages/${IDS.snapshot}`);
  await notion(`/databases/${IDS.turmas}`);
  await notion(`/databases/${IDS.aulas}`);
  await notion(`/databases/${IDS.meetings}`);
  await notion(`/databases/${IDS.projects}`);
  await notion(`/databases/${IDS.posts}`);
  return { ok: true, page: p.url, transcription: !!process.env.OPENAI_API_KEY };
}

/* ---------- Acesso da equipe (Liayna): vê e edita só diários, cronogramas, pendências e Culture Club ---------- */
const TEAM_READ = ["students", "inactiveStudents", "records", "schedules", "lessons", "customLessons", "a1OrderVersion", "pendencias", "cultureClub", "meetingNotes", "teamName", "saldoCfg", "teamCover", "teamNote", "teamRate", "seasonal", "seasonalV1", "persV1"];
const TEAM_WRITE = ["records", "schedules", "cultureClub", "meetingNotes"];
// Pendências: a equipe só vê e só mexe nas pendências dela (owner "liayna"); as da Denise ficam intactas.
const isTeamPend = (p) => p && p.owner === "liayna";
const MONEY = ["fee", "payMethod", "dueDay", "discount"];
function cleanSlot(st) {
  const o = { ...st };
  MONEY.forEach((k) => delete o[k]);
  if (o.memberInfo) { const mi = {}; Object.entries(o.memberInfo).forEach(([n, v]) => { const c = { ...(v || {}) }; MONEY.forEach((k) => delete c[k]); mi[n] = c; }); o.memberInfo = mi; }
  return o;
}
function teamView(data) {
  if (!data) return data;
  const out = { updatedAt: data.updatedAt, _kts: data._kts || {} };
  TEAM_READ.forEach((k) => { if (data[k] !== undefined) out[k] = data[k]; });
  out.pendencias = (data.pendencias || []).filter(isTeamPend);
  out.students = (data.students || []).map(cleanSlot);
  out.inactiveStudents = (data.inactiveStudents || []).map(cleanSlot);
  return out;
}
const slotKey = (s) => `${s.name}|${s.day}|${s.time}`;
function mergeTeam(full, inc) {
  const out = { ...(full || {}) }; out._kts = { ...(out._kts || {}) };
  TEAM_WRITE.forEach((k) => { if (inc[k] !== undefined) { out[k] = inc[k]; out._kts[k] = (inc._kts || {})[k] || Date.now(); } });
  if (inc.pendencias !== undefined) {
    const deDenise = (out.pendencias || []).filter((p) => !isTeamPend(p));
    const daEquipe = (inc.pendencias || []).map((p) => ({ ...p, owner: "liayna" }));
    out.pendencias = deDenise.concat(daEquipe);
    out._kts.pendencias = (inc._kts || {}).pendencias || Date.now();
  }
  ["students", "inactiveStudents"].forEach((list) => {
    const map = new Map((out[list] || []).map((s) => [slotKey(s), s]));
    (inc[list] || []).forEach((s) => {
      const cur = map.get(slotKey(s)); if (!cur) return;          // a equipe não cria nem apaga alunos
      Object.keys(s).forEach((k) => { if (k === "memberInfo" || MONEY.includes(k)) return; cur[k] = s[k]; });
      if (s.memberInfo) { cur.memberInfo = cur.memberInfo || {}; Object.entries(s.memberInfo).forEach(([n, v]) => { const c = (cur.memberInfo[n] = cur.memberInfo[n] || {}); Object.entries(v || {}).forEach(([k, val]) => { if (!MONEY.includes(k)) c[k] = val; }); }); }
    });
  });
  out.updatedAt = Date.now();
  return out;
}
async function teamLoad() { const r = await loadSnapshot(); return { ...r, data: teamView(r.data), role: "team" }; }
async function teamSave({ data, expect }) {
  const cur = await loadSnapshot();
  if (expect != null && Number(cur.savedAt || 0) !== Number(expect)) return { conflict: true, savedAt: cur.savedAt };
  return saveSnapshot(mergeTeam(cur.data, data || {}), cur.savedAt || 0);
}
const combinado = async () => ({ html: require("./_combinado.js") });
// ---------- Espaço particular de cada pessoa da equipe (alunos e financeiro dela) ----------
// Fica numa página filha da página do snapshot. A dona não recebe esses dados pelo Studio (não há ação para isso).
async function spacePage(who) {
  const titulo = "🌱 Espaço — " + who;
  const kids = await L.listChildren(IDS.snapshot);
  const found = kids.find((k) => k.type === "child_page" && k.child_page && k.child_page.title === titulo);
  if (found) return found.id;
  const p = await notion("/pages", "POST", { parent: { page_id: IDS.snapshot }, properties: { title: { title: L.rt(titulo, 1) } } });
  return p.id;
}
async function spaceLoad(body) { const id = await spacePage(body._who); return { ...(await loadSnapshot(id)), who: body._who }; }
async function spaceSave(body) { const id = await spacePage(body._who); return saveSnapshot(body.data || {}, body.expect, id); }

// ---------- Progress Checks (respostas das alunas; só a dona vê e corrige) ----------
const PCS = () => require("./_pcstore");
async function pcList({ code }) {
  const PC = require("./_pc");
  const { data } = await PCS().load();
  const subs = data.subs.filter((s) => !code || s.code === code).map((s) => ({ ...s, test: (PC.resolve(s.test) || {}).id || s.test, result: PC.grade(s.test, s.answers || {}, s.grades || {}) }));
  return { subs, tests: PC.LIST };
}
async function pcKey({ test }) { return { key: require("./_pc").teacherKey(test || "mid_a2") }; }
async function pcGrade({ id, grades, feedback, published }) {
  const PC = require("./_pc");
  const out = await PCS().mutate((d) => {
    const s = d.subs.find((x) => x.id === id); if (!s) return null;
    if (grades && typeof grades === "object") s.grades = Object.fromEntries(Object.entries(grades).map(([k, v]) => [k, v === "" || v == null ? null : Math.max(0, Math.min(5, Number(v)))]));
    if (feedback !== undefined) s.feedback = String(feedback || "").slice(0, 4000);
    if (published !== undefined) s.published = !!published;
    s.gradedAt = new Date().toISOString();
    return s;
  });
  if (!out) { const e = new Error("Avaliação não encontrada."); e.status = 404; throw e; }
  return { sub: { ...out, test: (PC.resolve(out.test) || {}).id || out.test, result: PC.grade(out.test, out.answers || {}, out.grades || {}) } };
}
async function pcAudio({ id }) { return { url: await PCS().audioUrl(String(id || "").replace(/^audio:/, "")) }; }
async function pcDelete({ id }) { await PCS().mutate((d) => { d.subs = d.subs.filter((x) => x.id !== id); }); return { ok: true }; }

const TEAM_ACTIONS = { spaceLoad, spaceSave, ping: async () => ({ ...(await ping()), role: "team" }), load: teamLoad, save: teamSave, upsertRecord, saveMeeting, combinado };

const ACTIONS = { ping: async () => ({ ...(await ping()), role: "owner" }), combinado, load: async () => ({ ...(await loadSnapshot()), role: "owner" }), save: ({ data, expect }) => saveSnapshot(data, expect), upsertStudent, upsertRecord, saveMeeting, deleteMeeting, publishReport, unpublishReport, upsertProject, upsertPost, deleteItem, pcList, pcKey, pcGrade, pcDelete, pcAudio };

module.exports = async (req, res) => {
  if (!L.checkAuth(req, res)) return;
  try {
    const body = await L.readJson(req);
    body._who = req.ewdEmail || "equipe";   // nunca vem do navegador
    const fn = req.ewdRole === "team" ? TEAM_ACTIONS[body.action] : ACTIONS[body.action];
    if (!fn && req.ewdRole === "team") return L.send(res, 403, { error: "Acesso da equipe não permite esta ação." });
    if (!fn) return L.send(res, 400, { error: "Ação desconhecida." });
    const out = await fn(body);
    L.send(res, 200, out);
  } catch (e) {
    L.send(res, e.status && e.status < 500 ? e.status : 500, { error: e.message || String(e) });
  }
};
module.exports.loadSnapshot = loadSnapshot;
module.exports.saveSnapshot = saveSnapshot;
module.exports._team = { teamView, mergeTeam };
