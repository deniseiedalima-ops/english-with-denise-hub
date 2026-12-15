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

const TESTS = { a2: A2 };

// Versão para o navegador: sem gabarito.
function publicTest(id) {
  const t = TESTS[id]; if (!t) return null;
  return {
    id: t.id, title: t.title, level: t.level, intro: t.intro,
    topics: t.topics.map((tp) => ({ key: tp.key, title: tp.title, items: tp.items.map((it) => ({ id: it.id, t: it.t, q: it.q, o: it.o, img: it.img, min: it.min, check: it.check })) })),
  };
}

const norm = (s) => String(s || "").toLowerCase().replace(/[’`´]/g, "'").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();

// Corrige o que é automático. Retorna {items:{id:{ok,given,right}}, topics:{key:{ok,total}}, auto:{ok,total,pct}}
function grade(id, answers) {
  const t = TESTS[id]; const out = { items: {}, topics: {}, auto: { ok: 0, total: 0, pct: 0 } };
  if (!t) return out;
  for (const tp of t.topics) {
    const g = { ok: 0, total: 0 };
    for (const it of tp.items) {
      if (it.t === "write") continue;
      const given = answers[it.id];
      let ok = false, right;
      if (it.t === "mc") { ok = Number(given) === it.a; right = it.o[it.a]; }
      if (it.t === "gap") { ok = it.a.map(norm).includes(norm(given)); right = it.a[0]; }
      out.items[it.id] = { ok, given: it.t === "mc" ? (it.o[Number(given)] ?? "") : String(given || ""), right };
      g.total++; if (ok) g.ok++;
    }
    if (g.total) out.topics[tp.key] = g;
    out.auto.ok += g.ok; out.auto.total += g.total;
  }
  out.auto.pct = out.auto.total ? Math.round((out.auto.ok / out.auto.total) * 100) : 0;
  return out;
}

// Gabarito completo, só para o Studio (dona).
function teacherKey(id) {
  const t = TESTS[id]; if (!t) return null;
  return { id: t.id, title: t.title, topics: t.topics.map((tp) => ({ key: tp.key, title: tp.title, goal: tp.goal, items: tp.items.map((it) => ({ id: it.id, t: it.t, q: it.q, o: it.o, a: it.a, img: it.img, check: it.check })) })) };
}

const LIST = Object.values(TESTS).map((t) => ({ id: t.id, title: t.title, level: t.level }));

module.exports = { TESTS, LIST, publicTest, grade, teacherKey };
