// Público: Progress Check das alunas. O link leva o código da turma (?c=CODIGO).
// A aluna faz a prova, a correção automática acontece aqui no servidor (o gabarito nunca vai para o navegador)
// e tudo fica guardado no Notion, para a Denise ver e dar as notas no Studio.
const crypto = require("crypto");
const L = require("./_lib");
const PC = require("./_pc");
const S = require("./_pcstore");

const limpa = (v, n = 120) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
const hits = new Map();
function limitado(req, max = 20) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?").split(",")[0].trim();
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60000);
  arr.push(now); hits.set(ip, arr); return arr.length > max;
}

let snapCache = { at: 0, data: null };
async function turma(code) {
  const { loadSnapshot } = require("./notion.js");
  const c = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const find = () => (((snapCache.data && snapCache.data.pc && snapCache.data.pc.classes) || []).find((x) => String(x.code || "").toUpperCase() === c && !x.deleted) || null);
  if (!snapCache.data || Date.now() - snapCache.at > 20000) snapCache = { at: Date.now(), data: (await loadSnapshot()).data || {} };
  let t = find();
  // Turma criada agora há pouco? Lê o Notion de novo em vez de confiar na cópia guardada.
  if (!t && Date.now() - snapCache.at > 2000) { snapCache = { at: Date.now(), data: (await loadSnapshot()).data || {} }; t = find(); }
  return t;
}

// O que a aluna pode ver do próprio resultado
function paraAluna(sub, t) {
  const test = PC.resolve(sub.test);
  const r = PC.grade(sub.test, sub.answers || {}, sub.published ? sub.grades : {});
  const auto = PC.grade(sub.test, sub.answers || {}, {});
  const out = {
    id: sub.id, name: sub.name, at: sub.at, title: test ? test.title : "Test", kind: test ? test.kind : "", level: test ? test.level : "",
    turma: t ? t.title : "", published: !!sub.published,
    sections: (test ? test.sections : []).map((s) => {
      const x = (sub.published ? r : auto).sections[s.key] || {};
      return { key: s.key, title: s.key[0].toUpperCase() + s.key.slice(1), scaled: x.scaled ?? null, band: x.band ?? null, ok: x.ok, total: x.total, done: !!x.done };
    }),
  };
  if (sub.published) {
    out.overall = r.overall; out.total = r.total; out.totalMax = r.totalMax; out.feedback = sub.feedback || "";
    out.items = []; (test ? test.sections : []).forEach((s) => s.parts.forEach((p) => (p.items || []).forEach((it) => out.items.push({ section: s.key, q: it.q, ...(r.items[it.id] || {}) }))));
  }
  return out;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return L.send(res, 405, { error: "Use POST." });
  try {
    const body = await L.readJson(req);
    const action = body.action;

    if (action === "info") {
      const t = await turma(body.code);
      if (!t) return L.send(res, 404, { error: "Código de turma não encontrado. Confira o link com a Denise." });
      const test = PC.publicTest(t.test);
      if (!test) return L.send(res, 404, { error: "Avaliação não encontrada." });
      if (!test.ready) return L.send(res, 403, { error: "Este teste ainda não está liberado. Fale com a Denise." });
      return L.send(res, 200, { turma: { code: t.code, title: t.title, open: t.open !== false }, test });
    }

    if (action === "preview") {
      const test = PC.publicTest(String(body.test || ""));
      if (!test) return L.send(res, 404, { error: "Teste não encontrado." });
      return L.send(res, 200, { turma: { code: "", title: "Pré-visualização", open: true }, test, preview: true });
    }

    if (action === "audio") {
      if (limitado(req, 30)) return L.send(res, 429, { error: "Muitos envios seguidos. Espere alguns minutos." });
      const t = await turma(body.code);
      if (!t || t.open === false) return L.send(res, 403, { error: "Turma não encontrada ou encerrada." });
      const b64 = String(body.data || ""); if (!b64 || b64.length > 2800000) return L.send(res, 400, { error: "Gravação vazia ou longa demais." });
      const id = await S.saveAudio(Buffer.from(b64, "base64"), String(body.type || "audio/webm").slice(0, 40), `${limpa(body.name, 60) || "aluno"} — ${limpa(body.task, 20)} — ${t.code}`);
      return L.send(res, 200, { ok: true, audio: id });
    }

    if (action === "submit") {
      if (limitado(req, 12)) return L.send(res, 429, { error: "Muitos envios seguidos. Espere alguns minutos." });
      const t = await turma(body.code);
      if (!t) return L.send(res, 404, { error: "Código de turma não encontrado." });
      if (t.open === false) return L.send(res, 403, { error: "Esta avaliação já foi encerrada pela professora." });
      const name = limpa(body.name, 80);
      if (name.length < 2) return L.send(res, 400, { error: "Escreva o seu nome." });
      const test = PC.resolve(t.test);
      if (!test || !test.ready) return L.send(res, 403, { error: "Este teste ainda não está liberado." });
      const ids = new Set(); test.sections.forEach((s) => s.parts.forEach((p) => { if (p.type === "task" || p.type === "speak") ids.add(p.id); (p.items || []).forEach((it) => ids.add(it.id)); }));
      const answers = {};
      for (const [k, v] of Object.entries(body.answers || {})) if (ids.has(k)) answers[k] = String(v == null ? "" : v).slice(0, 4000);
      const result = PC.grade(t.test, answers);
      const sub = {
        id: crypto.randomBytes(5).toString("hex"), pin: Array.from(crypto.randomBytes(6), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join(""),
        code: t.code, test: t.test, name, at: new Date().toISOString(), answers, result,
        grades: {}, final: null, feedback: "", published: false,
      };
      await S.mutate((d) => { d.subs.push(sub); });
      return L.send(res, 200, { ok: true, id: sub.id, pin: sub.pin, me: paraAluna(sub, t) });
    }

    if (action === "mine") {
      if (limitado(req, 60)) return L.send(res, 429, { error: "Muitas tentativas. Espere alguns minutos." });
      const { data } = await S.load();
      const sub = data.subs.find((s) => s.id === String(body.id || "") && s.pin === String(body.pin || "").toUpperCase());
      if (!sub) return L.send(res, 404, { error: "Resultado não encontrado. Confira o seu link pessoal." });
      const t = await turma(sub.code);
      return L.send(res, 200, { me: paraAluna(sub, t) });
    }

    return L.send(res, 400, { error: "Ação desconhecida." });
  } catch (e) {
    console.error("progress:", e);
    return L.send(res, 500, { error: "Não deu para concluir agora. Tente de novo em instantes." });
  }
};
