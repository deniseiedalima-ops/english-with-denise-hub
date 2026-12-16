// Respostas dos Progress Checks: ficam numa página filha da página do snapshot ("📝 Progress Check — respostas"),
// separadas da cópia do Studio para que as alunas enviando não briguem com o salvamento do painel.
const L = require("./_lib");

const TITULO = "📝 Progress Check — respostas";
let pageCache = null;

async function subsPage() {
  if (pageCache) return pageCache;
  const kids = await L.listChildren(L.IDS.snapshot);
  const found = kids.find((k) => k.type === "child_page" && k.child_page && k.child_page.title === TITULO);
  if (found) return (pageCache = found.id);
  const p = await L.notion("/pages", "POST", { parent: { page_id: L.IDS.snapshot }, properties: { title: { title: L.rt(TITULO, 1) } } });
  return (pageCache = p.id);
}

async function load() {
  const { loadSnapshot } = require("./notion.js");
  const r = await loadSnapshot(await subsPage());
  const data = r.data && Array.isArray(r.data.subs) ? r.data : { subs: [] };
  return { data, savedAt: r.savedAt || 0 };
}

// Altera com segurança: lê, aplica fn, grava só se ninguém gravou no meio; tenta de novo se houver conflito.
async function mutate(fn) {
  const { saveSnapshot } = require("./notion.js");
  const pid = await subsPage();
  for (let i = 0; i < 6; i++) {
    const { data, savedAt } = await load();
    const result = fn(data);
    const r = await saveSnapshot(data, savedAt, pid);
    if (!r.conflict) return result;
    await L.sleep(300 + Math.random() * 700);
  }
  throw new Error("Muitas pessoas enviando ao mesmo tempo. Tente de novo em alguns segundos.");
}

// Gravações do Speaking: sobem para o Notion como arquivo de áudio numa página filha "🎙️ Speaking — gravações".
let audioPage = null;
async function speakingPage() {
  if (audioPage) return audioPage;
  const parent = await subsPage();
  const kids = await L.listChildren(parent);
  const T = "🎙️ Speaking — gravações";
  const found = kids.find((k) => k.type === "child_page" && k.child_page && k.child_page.title === T);
  if (found) return (audioPage = found.id);
  const p = await L.notion("/pages", "POST", { parent: { page_id: parent }, properties: { title: { title: L.rt(T, 1) } } });
  return (audioPage = p.id);
}
async function saveAudio(buf, type, caption) {
  const ext = /wav/.test(type) ? "wav" : /mp4|m4a|aac/.test(type) ? "m4a" : /ogg/.test(type) ? "ogg" : "webm";
  const up = await L.notion("/file_uploads", "POST", { mode: "single_part", filename: "speaking." + ext, content_type: type });
  const fd = new FormData();
  fd.append("file", new Blob([buf], { type }), "speaking." + ext);
  const r = await fetch(`https://api.notion.com/v1/file_uploads/${up.id}/send`, { method: "POST", headers: { Authorization: "Bearer " + process.env.NOTION_TOKEN, "Notion-Version": "2022-06-28" }, body: fd });
  if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error("Notion não aceitou a gravação: " + (d.message || r.status)); }
  const page = await speakingPage();
  const res = await L.notion(`/blocks/${page}/children`, "PATCH", { children: [{ object: "block", type: "audio", audio: { type: "file_upload", file_upload: { id: up.id }, caption: L.rt(caption, 1) } }] });
  return res.results && res.results[0] ? res.results[0].id : up.id;
}
async function audioUrl(blockId) {
  const b = await L.notion(`/blocks/${blockId}`);
  const a = b.audio || b.file || {};
  return (a.file && a.file.url) || (a.external && a.external.url) || null;
}

module.exports = { load, mutate, saveAudio, audioUrl };
