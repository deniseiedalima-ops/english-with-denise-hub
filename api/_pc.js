// Progress Checks do EWD: perguntas (sem gabarito para o navegador) e correção automática no servidor.
// Arquivos que começam com "_" não viram rotas na Vercel.

const I = (n) => "/pc/img/" + n + ".jpg";

// Tipos: mc (múltipla escolha, a = índice certo) · gap (digitar; a = respostas aceitas) · write (corrigido pela professora, nota 0–10)
const A2 = {
  id: "a2",
  title: "Progress Check A2",
  level: "A2",
  intro: "Read each question carefully and do your best. There's no time limit. 🙂",
  topics: [
    { key: "welcome", title: "Welcome to A2", goal: "Revisar os assuntos do A1 e definir uma meta para o A2", items: [
      { id: "w1", t: "mc", q: "___ your sister a teacher?", o: ["Is", "Are", "Do"], a: 0 },
      { id: "w2", t: "mc", q: "My parents ___ from Brazil.", o: ["is", "are", "am"], a: 1 },
      { id: "w3", t: "gap", q: "This is my friend Carla. ___ name is Carla.", a: ["her"] },
    ]},
    { key: "home", title: "Home sweet home", goal: "Descrever a casa e os cômodos com vocabulário de móveis, there is/are e preposições de lugar", items: [
      { id: "h1", t: "mc", q: "There ___ two bedrooms in my apartment.", o: ["is", "are", "be"], a: 1 },
      { id: "h2", t: "mc", q: "There ___ a big sofa in the living room.", o: ["are", "have", "is"], a: 2 },
      { id: "h3", t: "mc", q: "The cat is sleeping ___ the bed. (embaixo da cama)", o: ["under", "on", "between"], a: 0 },
      { id: "h4", t: "gap", q: "We cook and have breakfast in the ________.", a: ["kitchen"] },
    ]},
    { key: "dodoes", title: "Do or does?", goal: "Perguntar e responder sobre hábitos com do/does e don't/doesn't", items: [
      { id: "d1", t: "mc", q: "___ she work on Saturdays?", o: ["Do", "Does", "Is"], a: 1 },
      { id: "d2", t: "mc", q: "I ___ like coffee. I prefer tea.", o: ["doesn't", "not", "don't"], a: 2 },
      { id: "d3", t: "mc", q: "My brother ___ play video games. He thinks they're boring.", o: ["doesn't", "don't", "isn't"], a: 0 },
      { id: "d4", t: "mc", q: "— Do you live with your parents?  — Yes, I ___.", o: ["does", "do", "am"], a: 1 },
    ]},
    { key: "chores", title: "Household chores", goal: "Falar sobre quem faz as tarefas de casa e quais você gosta ou não de fazer", items: [
      { id: "c1", t: "mc", img: I("chore_dishes"), q: "What is she doing?", o: ["She's doing the laundry.", "She's washing the dishes.", "She's mopping the floor."], a: 1 },
      { id: "c2", t: "mc", img: I("chore_trash"), q: "What is he doing?", o: ["He's putting out the trash.", "He's making the bed.", "He's cleaning the windows."], a: 0 },
      { id: "c3", t: "mc", img: I("chore_laundry"), q: "What is she doing?", o: ["She's vacuuming the floor.", "She's dusting the furniture.", "She's doing the laundry."], a: 2 },
      { id: "c4", t: "mc", img: I("chore_bed"), q: "Complete: Every morning, I ___ the bed.", o: ["do", "make", "clean"], a: 1 },
    ]},
    { key: "routines", title: "Routines", goal: "Descrever a rotina com pelo menos 8 verbos, advérbios de frequência e then/after that", items: [
      { id: "r1", t: "mc", img: I("rt_wakeup"), q: "What does she do first in the morning?", o: ["She goes to bed.", "She wakes up.", "She gets home."], a: 1 },
      { id: "r2", t: "mc", img: I("rt_brush"), q: "What is he doing?", o: ["He's brushing his teeth.", "He's taking a shower.", "He's getting dressed."], a: 0 },
      { id: "r3", t: "gap", img: I("rt_breakfast"), q: "Every day at 7 a.m., she ________ breakfast.", a: ["has", "eats"] },
      { id: "r4", t: "mc", q: "Choose the correct sentence:", o: ["I wake always up at 6.", "Always I wake up at 6.", "I always wake up at 6."], a: 2 },
      { id: "r5", t: "gap", q: "First, I take a shower. ________ that, I get dressed.", a: ["after"] },
    ]},
    { key: "scheduled", title: "A scheduled routine", goal: "Falar as horas e comparar rotinas: early bird ou night owl", items: [
      { id: "s1", t: "mc", q: "🕢 7:30 — What time is it?", o: ["It's thirty seven.", "It's seven thirty.", "It's seven and thirty."], a: 1 },
      { id: "s2", t: "mc", q: "🕘 8:45 — What time is it?", o: ["It's eight forty-five.", "It's forty-five eight.", "It's nine forty-five."], a: 0 },
      { id: "s3", t: "mc", q: "Paula goes to bed at 2 a.m. and loves working at night. She's ___.", o: ["an early bird", "a night owl", "a morning person"], a: 1 },
    ]},
    { key: "would", title: "I would…", goal: "Pedir comida e bebida com I would like / I'd like e falar de preferências com would", items: [
      { id: "o1", t: "mc", q: "Waiter: What would you like to drink?  You: ___", o: ["I like an orange juice.", "I'd like an orange juice, please.", "I would an orange juice."], a: 1 },
      { id: "o2", t: "mc", q: "___ you like some cake? (formal request)", o: ["Do", "Are", "Would"], a: 2 },
      { id: "o3", t: "gap", q: "If I had a lot of money, I ________ travel around the world.", a: ["would", "'d", "d"] },
    ]},
    { key: "fridge", title: "What is it in your fridge?", goal: "Falar sobre as comidas da geladeira e oferecer ou pedir comida com educação", items: [
      { id: "f1", t: "mc", img: I("fr_cheese_z"), q: "Zoomed-in! What food is it?", o: ["butter", "cheese", "bread"], a: 1, reveal: I("fr_cheese_f") },
      { id: "f2", t: "mc", img: I("fr_salmon_z"), q: "Zoomed-in! What food is it?", o: ["salmon", "chicken", "pumpkin"], a: 0, reveal: I("fr_salmon_f") },
      { id: "f3", t: "mc", q: "Which one is a vegetable?", o: ["shrimp", "zucchini", "guava"], a: 1 },
      { id: "f4", t: "mc", q: "Polite request: ___ I have a glass of water, please?", o: ["Could", "Would", "Do"], a: 0 },
    ]},
    { key: "cancould", title: "I can or I could?!", goal: "Falar sobre o que você consegue fazer hoje (can) e o que conseguia fazer no passado (could)", items: [
      { id: "k1", t: "mc", q: "When I was five, I ___ swim.", o: ["can", "could", "cans"], a: 1 },
      { id: "k2", t: "mc", q: "Now I ___ speak English much better!", o: ["could", "can", "can to"], a: 1 },
      { id: "k3", t: "mc", q: "___ you ride a bike when you were a child?", o: ["Can", "Did could", "Could"], a: 2 },
      { id: "k4", t: "gap", q: "Sorry, I ________ (não consigo) come to the party tonight.", a: ["can't", "cannot", "can not", "cant"] },
    ]},
    { key: "project", title: "My routine project", goal: "Apresentar a própria rotina, ou a de alguém que você ama, de forma organizada", items: [
      { id: "x1", t: "write", q: "Write a text about YOUR daily routine or the routine of someone you love (from the morning to the night).", min: 60,
        check: ["Write at least 60 words.", "Use at least 8 different routine verbs (wake up, take a shower, have breakfast, go to work…).", "Use at least 3 frequency adverbs (always, usually, often, sometimes, never).", "Say the time of at least 2 activities (at 7 a.m., at 6:30…).", "Organize the text with first, then and after that.", "If it's about another person, use he/she + verbs with -s (she wakes up, he goes…)."] },
      { id: "x2", t: "write", q: "A friend is visiting your house and you're in the kitchen. Write a short dialogue between you and your friend.", min: 25,
        check: ["Offer 3 different foods or drinks from your fridge with “Would you like…?”.", "Your friend answers each offer (Yes, please! / No, thanks.).", "Ask for something politely at least once with “Could I…?” or “Can I…?”.", "Use at least 3 food words from our classes (cheese, salmon, carrots, pineapple…).", "Write at least 25 words."] },
    ]},
  ],
};

// ======================================================================
// TESTS do EWD (Mid course e End course), no formato do TOEFL iBT:
// seções Listening · Reading · Writing (· Speaking no End course), nota de 0–30 por seção e band de 1 a 6.
// ======================================================================

// Tabela de bands do TOEFL (nota mínima de cada band, por seção, na escala 0–30)
const BAND_MIN = {
  reading:   [[6, 29], [5.5, 27], [5, 24], [4.5, 22], [4, 18], [3.5, 12], [3, 6], [2.5, 4], [2, 3], [1.5, 2], [1, 0]],
  listening: [[6, 28], [5.5, 26], [5, 22], [4.5, 20], [4, 17], [3.5, 13], [3, 9], [2.5, 6], [2, 4], [1.5, 2], [1, 0]],
  writing:   [[6, 29], [5.5, 27], [5, 24], [4.5, 21], [4, 17], [3.5, 15], [3, 13], [2.5, 11], [2, 7], [1.5, 3], [1, 0]],
  speaking:  [[6, 28], [5.5, 27], [5, 25], [4.5, 23], [4, 20], [3.5, 18], [3, 16], [2.5, 13], [2, 10], [1.5, 5], [1, 0]],
};
function band(skill, scaled) { for (const [b, min] of BAND_MIN[skill] || []) if (scaled >= min) return b; return 1; }
const roundHalf = (x) => Math.round(x * 2) / 2;
const SECTION_TITLES = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };

// Listening de exemplo (voz do navegador) — a estrutura do acervo: conversa + perguntas, até 3 vezes
const A2_LISTEN = [
  { type: "audio", id: "L1", title: "Conversation 1", setting: "Two friends are talking about their routines.",
    script: [
      { who: "Mia", v: "f", text: "Hey Lucas! You look tired today." },
      { who: "Lucas", v: "m", text: "I am! I usually wake up at seven, but today I woke up at five thirty." },
      { who: "Mia", v: "f", text: "Five thirty? Why?" },
      { who: "Lucas", v: "m", text: "My new job starts at seven, so I have breakfast at six and take the bus at six fifteen." },
      { who: "Mia", v: "f", text: "Wow. I'm a night owl. I never wake up before eight!" },
      { who: "Lucas", v: "m", text: "Lucky you! After work, I always go to the gym. Then I cook dinner and go to bed at ten." },
    ],
    items: [
      { id: "lq1", t: "mc", q: "What time did Lucas wake up today?", o: ["At seven.", "At five thirty.", "At six fifteen."], a: 1, topic: "routines" },
      { id: "lq2", t: "mc", q: "How does Lucas go to work?", o: ["By bus.", "By car.", "On foot."], a: 0, topic: "routines" },
      { id: "lq3", t: "mc", q: "Why does Mia say she is a night owl?", o: ["She goes to the gym at night.", "She never wakes up before eight.", "She works at night."], a: 1, topic: "scheduled" },
    ] },
];
const A2_READ_PASSAGE = { type: "passage", id: "R1", title: "A Day in Ana's Life",
  text: "Ana is a nurse and she lives in a small apartment in Fortaleza. There is a living room, a kitchen and one bedroom. She usually wakes up at six o'clock. First, she takes a shower and gets dressed. Then she has breakfast in the kitchen: she always eats fruit and drinks coffee.\n\nAna works at a hospital from eight to four. After that, she goes to the supermarket because her fridge is almost empty. At home, she cooks dinner and washes the dishes. She doesn't like doing the laundry, so her brother does it on Saturdays. At night, she sometimes watches TV on the sofa, but she never goes to bed after eleven.",
  items: [
    { id: "rq1", t: "mc", q: "What is Ana's job?", o: ["She is a teacher.", "She is a nurse.", "She works at a supermarket."], a: 1, topic: "welcome" },
    { id: "rq2", t: "mc", q: "How many bedrooms are there in Ana's apartment?", o: ["One.", "Two.", "Three."], a: 0, topic: "home" },
    { id: "rq3", t: "mc", q: "Why does Ana go to the supermarket after work?", o: ["She wants to cook a special dinner.", "Her fridge is almost empty.", "Her brother asks her to go."], a: 1, topic: "fridge" },
    { id: "rq4", t: "mc", q: "Which chore does Ana NOT do?", o: ["Washing the dishes.", "Cooking dinner.", "Doing the laundry."], a: 2, topic: "chores" },
  ] };

const writeItems = A2.topics.find((t) => t.key === "project").items;
const MID_A2 = {
  id: "mid_a2", alias: ["a2"], kind: "mid", level: "A2", ready: true, title: "Mid Course Test A2",
  intro: "This test has 3 sections: Listening, Reading and Writing. Read the directions in each section carefully. 🙂",
  sections: [
    { key: "listening", directions: "In this section, you will listen to conversations and answer questions about them. You can play each audio up to 3 times.", parts: A2_LISTEN },
    { key: "reading", directions: "In this section, you will read a text and answer questions about it. Then you will answer questions about the language we studied in A2.", parts: [
      A2_READ_PASSAGE,
      ...A2.topics.filter((t) => t.key !== "project").map((t) => ({ type: "set", id: "S_" + t.key, title: t.title, items: t.items.map((it) => ({ ...it, topic: t.key })) })),
    ] },
    { key: "writing", directions: "In this section, you will write two texts. Read each task and the checklist carefully.", parts: writeItems.map((w) => ({ type: "task", id: w.id, prompt: w.q, check: w.check, min: w.min, topic: "project" })) },
  ],
};

// Exemplo de estrutura do End course (com Speaking) — ainda não liberado para as alunas
const END_A2 = {
  id: "end_a2", kind: "end", level: "A2", ready: false, title: "End Course Test A2",
  intro: "This test has 4 sections: Listening, Reading, Writing and Speaking. Read the directions in each section carefully.",
  sections: [
    { key: "listening", directions: "Listen to the conversation and answer the questions. You can play each audio up to 3 times.", parts: A2_LISTEN },
    { key: "reading", directions: "Read the text and answer the questions.", parts: [A2_READ_PASSAGE] },
    { key: "writing", directions: "Write your answer to the task below.", parts: [{ type: "task", id: "ew1", prompt: writeItems[0].q, check: writeItems[0].check, min: writeItems[0].min }] },
    { key: "speaking", directions: "In this section, you will answer questions out loud. You will have time to prepare and then 45 seconds to speak. Your answer is recorded.", parts: [
      { type: "speak", id: "es1", prompt: "Describe your house. How many rooms are there? What is your favorite room and why?", prep: 15, time: 45 },
      { type: "speak", id: "es2", prompt: "Talk about your routine on a typical weekday, from the morning to the night.", prep: 15, time: 45 },
    ] },
  ],
};

const empty = (kind, level) => ({ id: kind + "_" + level.toLowerCase(), kind, level, ready: false, title: (kind === "mid" ? "Mid Course Test " : "End Course Test ") + level, intro: "", sections: [] });
const ALL = [empty("mid", "A1"), MID_A2, empty("mid", "B1"), empty("mid", "B2"), empty("end", "A1"), END_A2, empty("end", "B1"), empty("end", "B2")];
const TESTS = {}; for (const t of ALL) { TESTS[t.id] = t; (t.alias || []).forEach((a) => (TESTS[a] = t)); }
const resolve = (id) => TESTS[id] || null;

// Percorre as perguntas de um teste
function eachItem(t, fn) { for (const s of t.sections) for (const p of s.parts) for (const it of p.items || []) fn(it, s, p); }
function tasks(t, key) { const s = t.sections.find((x) => x.key === key); return s ? s.parts.filter((p) => p.type === "task" || p.type === "speak") : []; }

// Versão para o navegador: sem gabarito.
function publicTest(id) {
  const t = resolve(id); if (!t) return null;
  return {
    id: t.id, kind: t.kind, level: t.level, title: t.title, intro: t.intro, ready: t.ready,
    sections: t.sections.map((s) => ({ key: s.key, title: SECTION_TITLES[s.key], directions: s.directions, parts: s.parts.map((p) => ({
      type: p.type, id: p.id, title: p.title, text: p.text, setting: p.setting, audio: p.audio, script: p.script, img: p.img,
      prompt: p.prompt, check: p.check, min: p.min, prep: p.prep, time: p.time,
      items: (p.items || []).map((it) => ({ id: it.id, t: it.t, q: it.q, o: it.o, img: it.img })),
    })) })),
  };
}

const norm = (s) => String(s || "").toLowerCase().replace(/[’`´]/g, "'").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();

// Corrige as partes automáticas (Listening e Reading) e calcula as bands.
// grades: {taskId: 0–5} dados pela professora para Writing e Speaking.
function grade(id, answers, grades) {
  const t = resolve(id); const out = { items: {}, topics: {}, sections: {}, auto: { ok: 0, total: 0, pct: 0 } };
  if (!t) return out;
  grades = grades || {};
  for (const s of t.sections) {
    if (s.key === "listening" || s.key === "reading") {
      let ok = 0, total = 0;
      for (const p of s.parts) for (const it of p.items || []) {
        const given = answers[it.id]; let good = false, right;
        if (it.t === "mc") { good = Number(given) === it.a && given !== "" && given != null; right = it.o[it.a]; }
        if (it.t === "gap") { good = it.a.map(norm).includes(norm(given)); right = it.a[0]; }
        out.items[it.id] = { ok: good, given: it.t === "mc" ? (it.o[Number(given)] ?? "") : String(given || ""), right };
        total++; if (good) ok++;
        if (it.topic) { const g = (out.topics[it.topic] = out.topics[it.topic] || { ok: 0, total: 0 }); g.total++; if (good) g.ok++; }
      }
      const scaled = total ? Math.round((ok / total) * 30) : 0;
      out.sections[s.key] = { ok, total, scaled, band: band(s.key, scaled), done: true };
      out.auto.ok += ok; out.auto.total += total;
    } else {
      const ts = s.parts.filter((p) => p.type === "task" || p.type === "speak");
      const vals = ts.map((p) => { let v = grades[p.id]; if (v == null || v === "") return null; v = Number(v); if (v > 5) v = v / 2; return Math.max(0, Math.min(5, v)); });
      const done = vals.length > 0 && vals.every((v) => v != null);
      const avg = done ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      const scaled = done ? Math.round((avg / 5) * 30) : null;
      out.sections[s.key] = { tasks: ts.length, graded: vals.filter((v) => v != null).length, scaled, band: done ? band(s.key, scaled) : null, done };
    }
  }
  out.auto.pct = out.auto.total ? Math.round((out.auto.ok / out.auto.total) * 100) : 0;
  const secs = Object.values(out.sections);
  out.complete = secs.length > 0 && secs.every((x) => x.done);
  out.total = out.complete ? secs.reduce((a, x) => a + x.scaled, 0) : null;
  out.totalMax = secs.length * 30;
  out.overall = out.complete ? roundHalf(secs.reduce((a, x) => a + x.band, 0) / secs.length) : null;
  return out;
}

// Gabarito completo, só para o Studio (dona).
function teacherKey(id) {
  const t = resolve(id); if (!t) return null;
  return { id: t.id, kind: t.kind, level: t.level, title: t.title, ready: t.ready,
    topics: Object.fromEntries(A2.topics.map((tp) => [tp.key, tp.title])),
    sections: t.sections.map((s) => ({ key: s.key, title: SECTION_TITLES[s.key], parts: s.parts.map((p) => ({ type: p.type, id: p.id, title: p.title, prompt: p.prompt, check: p.check, items: (p.items || []).map((it) => ({ id: it.id, t: it.t, q: it.q, o: it.o, a: it.a, topic: it.topic })) })) })) };
}

const LIST = ALL.map((t) => {
  let n = 0; eachItem(t, () => n++);
  return { id: t.id, kind: t.kind, level: t.level, title: t.title, ready: t.ready, sections: t.sections.map((s) => s.key), questions: n, tasks: t.sections.reduce((a, s) => a + s.parts.filter((p) => p.type === "task" || p.type === "speak").length, 0) };
});

module.exports = { TESTS, LIST, resolve, publicTest, grade, teacherKey, band, BAND_MIN };
