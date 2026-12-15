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

module.exports = { load, mutate };
