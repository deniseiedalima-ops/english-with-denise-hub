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
  id: "mid_a2", alias: ["a2"], kind: "mid", level: "A2", ready: true, title: "Mid Course Test A2", topics: Object.fromEntries(A2.topics.map((tp) => [tp.key, tp.title])),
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

// ======================================================================
// END COURSE A2 — cobre o A2 inteiro (aulas 16 a 37), com peso maior nas aulas 28 a 37,
// que o Mid course não avalia.
// ======================================================================
const END_A2_TOPICS = {
  home: "Home sweet home", dodoes: "Do or does?", routines: "Routines", scheduled: "A scheduled routine",
  would: "I would…", fridge: "What is it in your fridge?", cancould: "I can or I could?!", rules: "House rules",
  outfits: "Talking about outfits", compare: "Bigger, better, cheaper", bag: "What's in my bag?",
  childhood: "In my childhood...", didnt: "I didn't propose!", didyou: "What did you do?",
  lost: "The lost backpack", recap: "My month recap", plans: "My plans for next year", mixed: "My mixed life",
  vocab: "A2 vocabulary (real words)",
};

// Listening do End A2: os MP3 da Denise vão em /pc/audio/ (ex.: /pc/audio/end_a2_L1.mp3).
// Enquanto os áudios e as perguntas de cada um não chegam, fica a conversa de demonstração.
const END_A2_LISTEN = A2_LISTEN;

const END_A2_READ1 = { type: "passage", id: "ER1", title: "The Lost Backpack",
  text: "Last Friday, Marina had a terrible day. She was going to the university by bus, and she was listening to music on her phone. The bus was very full, so she put her backpack on the floor. When she arrived at the university, she got off the bus quickly because she was late for an important class. Five minutes later, she noticed a problem: her backpack wasn't with her!\n\nMarina went to the bus company office and talked to the attendant. \"My backpack is purple and it's medium size,\" she explained. \"Inside there is a laptop, a notebook, my wallet and a black umbrella.\" The attendant asked, \"What time did you take the bus?\" \"At seven forty,\" Marina answered.\n\nMarina didn't find her backpack that day, and she was very sad. But on Monday, the attendant called her. A student found the backpack under a seat and gave it to the driver. Marina was so happy! Now she always holds her backpack on her lap.",
  items: [
    { id: "erq1", t: "mc", q: "What was Marina doing on the bus?", o: ["She was reading a book.", "She was listening to music.", "She was talking to a friend."], a: 1, topic: "lost" },
    { id: "erq2", t: "mc", q: "Why did Marina get off the bus quickly?", o: ["She was late for a class.", "She saw a friend.", "The bus was very full."], a: 0, topic: "lost" },
    { id: "erq3", t: "mc", q: "Which item was NOT in the backpack?", o: ["A laptop.", "An umbrella.", "A jacket."], a: 2, topic: "bag" },
    { id: "erq4", t: "mc", q: "What time did Marina take the bus?", o: ["At seven fourteen.", "At seven forty.", "At four seventy."], a: 1, topic: "scheduled" },
    { id: "erq5", t: "mc", q: "Who found the backpack?", o: ["The attendant.", "The driver.", "A student."], a: 2, topic: "didyou" },
    { id: "erq6", t: "mc", q: "What does Marina do now?", o: ["She never takes the bus.", "She always holds her backpack on her lap.", "She puts her backpack on the floor."], a: 1, topic: "routines" },
  ] };

const END_A2_READ2 = { type: "passage", id: "ER2", title: "A Message from Julia",
  text: "Hi Carol!\n\nHow are you? I'm writing this message from a café in São Paulo. I'm wearing my new red jacket, and it's perfect for the cold weather here!\n\nThis month was very busy. I started a new job at a big company, and I visited my grandparents in Recife. When I was a child, I spent every vacation there. I could swim in the sea all day, but I couldn't ride a bike. Now I can!\n\nYesterday I went shopping. I wanted a new pair of sneakers. The white sneakers were cheaper than the black ones, but the black sneakers were more comfortable. In the end, I bought the black ones. They were the most expensive, but my feet are happy!\n\nNext year, I'm going to study Spanish and I'm going to travel to Argentina. Are you going to visit me in December?\n\nKisses,\nJulia",
  items: [
    { id: "erq7", t: "mc", q: "What is Julia wearing right now?", o: ["A new red jacket.", "A pair of white sneakers.", "A black dress."], a: 0, topic: "outfits" },
    { id: "erq8", t: "mc", q: "What could Julia do when she was a child?", o: ["Ride a bike.", "Swim in the sea.", "Speak Spanish."], a: 1, topic: "childhood" },
    { id: "erq9", t: "mc", q: "Why did Julia buy the black sneakers?", o: ["They were cheaper.", "They were more comfortable.", "They were on sale."], a: 1, topic: "compare" },
    { id: "erq10", t: "mc", q: "Which sentence is TRUE?", o: ["Julia didn't visit her grandparents this month.", "Julia started a new job this month.", "Julia bought the white sneakers."], a: 1, topic: "recap" },
    { id: "erq11", t: "mc", q: "What is Julia going to do next year?", o: ["Study Spanish and travel to Argentina.", "Move to Recife.", "Start a new job."], a: 0, topic: "plans" },
  ] };

// Perguntas de língua por aula (Reading — parte 2)
const END_A2_SETS = [
  { key: "review", title: "Review: lessons 16 to 26", items: [
    { id: "ea1", t: "mc", q: "There ___ a lamp next to the sofa.", o: ["are", "is", "have"], a: 1, topic: "home" },
    { id: "ea2", t: "mc", q: "___ your mother work on Sundays?", o: ["Do", "Is", "Does"], a: 2, topic: "dodoes" },
    { id: "ea3", t: "mc", q: "Waiter: Are you ready to order?  You: Yes, ___ a chicken salad, please.", o: ["I'd like", "I like", "I would"], a: 0, topic: "would" },
    { id: "ea4", t: "mc", q: "My son is 3 years old. He ___ read, but he ___ sing many songs!", o: ["can't / can", "can / can't", "could / can't"], a: 0, topic: "cancould" },
    { id: "ea5", t: "mc", q: "In my house, we ___ take off our shoes at the door. It's a rule!", o: ["should to", "have to", "has to"], a: 1, topic: "rules" },
    { id: "ea6", t: "mc", q: "You look tired. You ___ go to bed early tonight.", o: ["should", "don't have to", "could to"], a: 0, topic: "rules" },
  ]},
  { key: "outfits", title: "Talking about outfits", items: [
    { id: "eo1", t: "mc", q: "Look at Paulo! He ___ a blue shirt and jeans today.", o: ["wears", "is wearing", "wearing"], a: 1, topic: "outfits" },
    { id: "eo2", t: "mc", q: "At the store — Customer: Can I ___ this dress?  Assistant: Sure! The fitting room is over there.", o: ["try on", "put", "wear on"], a: 0, topic: "outfits" },
    { id: "eo3", t: "mc", q: "Assistant: What ___ are you?  Customer: Medium, please.", o: ["color", "price", "size"], a: 2, topic: "outfits" },
    { id: "eo4", t: "gap", q: "— How ________ is this jacket?  — It's eighty dollars.", a: ["much"], topic: "outfits" },
  ]},
  { key: "compare", title: "Bigger, better, cheaper", items: [
    { id: "ec1", t: "mc", q: "This phone is ___ than my old phone.", o: ["more fast", "faster", "fastest"], a: 1, topic: "compare" },
    { id: "ec2", t: "mc", q: "This is the ___ restaurant in the city. Everyone loves it!", o: ["better", "most good", "best"], a: 2, topic: "compare" },
    { id: "ec3", t: "mc", q: "The red bag is R$ 90 and the green bag is R$ 60. The green bag is ___.", o: ["cheaper", "more expensive", "the most expensive"], a: 0, topic: "compare" },
    { id: "ec4", t: "gap", q: "A diamond ring is ________ expensive than a silver ring.", a: ["more"], topic: "compare" },
  ]},
  { key: "bag", title: "What's in my bag?", items: [
    { id: "eb1", t: "mc", q: "I always have my ___ in my bag. I use it to open the door of my house.", o: ["keys", "wallet", "sunglasses"], a: 0, topic: "bag" },
    { id: "eb2", t: "mc", q: "I never leave home without my ___ because I need money and my cards.", o: ["charger", "wallet", "umbrella"], a: 1, topic: "bag" },
    { id: "eb3", t: "mc", q: "Choose the correct sentence:", o: ["I use often my charger.", "Often I use my charger always.", "I often use my charger."], a: 2, topic: "bag" },
  ]},
  { key: "childhood", title: "In my childhood...", items: [
    { id: "eh1", t: "mc", q: "When I was a child, I ___ in a small house near the beach.", o: ["live", "lived", "living"], a: 1, topic: "childhood" },
    { id: "eh2", t: "mc", q: "Last summer, we ___ to my grandmother's farm.", o: ["goed", "went", "go"], a: 1, topic: "childhood" },
    { id: "eh3", t: "gap", q: "My father ________ (buy) me a bike for my 7th birthday.", a: ["bought"], topic: "childhood" },
    { id: "eh4", t: "gap", q: "I ________ (play) soccer with my cousins every weekend.", a: ["played"], topic: "childhood" },
  ]},
  { key: "didnt", title: "I didn't propose!", items: [
    { id: "en1", t: "mc", q: "I ___ go to the party last night. I was tired.", o: ["didn't", "don't", "wasn't"], a: 0, topic: "didnt" },
    { id: "en2", t: "mc", q: "She didn't ___ the email. She called me.", o: ["sent", "send", "sending"], a: 1, topic: "didnt" },
    { id: "en3", t: "mc", q: "— Did you eat my chocolate?  — No! I ___ eat your chocolate!", o: ["don't", "didn't", "not"], a: 1, topic: "didnt" },
  ]},
  { key: "didyou", title: "What did you do?", items: [
    { id: "ed1", t: "mc", q: "___ you watch the game yesterday?", o: ["Do", "Did", "Were"], a: 1, topic: "didyou" },
    { id: "ed2", t: "mc", q: "What ___ last weekend?", o: ["did you do", "you did", "did you did"], a: 0, topic: "didyou" },
    { id: "ed3", t: "mc", q: "— Did they travel to Rio?  — Yes, they ___.", o: ["do", "traveled", "did"], a: 2, topic: "didyou" },
    { id: "ed4", t: "gap", q: "Where ________ you go on your last vacation?", a: ["did"], topic: "didyou" },
  ]},
  { key: "lost", title: "The lost backpack", items: [
    { id: "el1", t: "mc", q: "I ___ to work when I lost my phone.", o: ["was walking", "were walking", "walking"], a: 0, topic: "lost" },
    { id: "el2", t: "mc", q: "They ___ TV when the lights went out.", o: ["was watching", "were watching", "watched were"], a: 1, topic: "lost" },
    { id: "el3", t: "mc", q: "Attendant: What does your backpack look like?  You: ___", o: ["It's black and it has a small pocket.", "It's in the bus.", "I like it very much."], a: 0, topic: "lost" },
  ]},
  { key: "future", title: "My plans and my mixed life", items: [
    { id: "ef1", t: "mc", q: "Next year, I ___ learn to drive.", o: ["going to", "am going to", "am go to"], a: 1, topic: "plans" },
    { id: "ef2", t: "mc", q: "___ she going to travel in July?", o: ["Is", "Does", "Are"], a: 0, topic: "plans" },
    { id: "ef3", t: "mc", q: "Last year I ___ my course. Now I ___ in a hospital. Next year I ___ a new course.", o: ["finished / am working / am going to start", "finish / worked / started", "finished / work / starting"], a: 0, topic: "mixed" },
    { id: "ef4", t: "mc", q: "Choose the sentence about something happening NOW:", o: ["I studied English last night.", "I'm studying English these days.", "I'm going to study English."], a: 1, topic: "mixed" },
  ]},
];

// ======================================================================
// Questões no estilo Duolingo English Test
//  real     → "Is this a real English word?" (o = palavras, a = índices das palavras reais; 1 ponto por palavra)
//  fill     → Fill in the blanks: uma frase com {começo|resto} da palavra; o aluno digita o resto (1 ponto)
//  complete → Read and complete: um texto com várias lacunas {começo|resto} (1 ponto por lacuna)
//  dict     → Listen and type: o aluno ouve uma frase e escreve o que ouviu (audio = MP3; say = texto da voz do navegador)
// ======================================================================
const END_A2_DUO_READ = [
  { type: "set", id: "ED_real", title: "Is this a real English word?", items: [
    { id: "edr1", t: "real", topic: "vocab", q: "Select the real English words in this list.",
      o: ["kitchen", "frodge", "wallet", "sweater", "pocklet", "outfit", "breakfeast", "cheaper", "umbrell", "yesterday", "shirtle", "childhood"],
      a: [0, 2, 3, 5, 7, 9, 11] },
  ]},
  { type: "set", id: "ED_fill", title: "Fill in the blanks", items: [
    { id: "edf1", t: "fill", topic: "outfits", q: "Type the missing letters to complete the sentence.", text: "I'm cold. I need to put on my {jac|ket}." },
    { id: "edf2", t: "fill", topic: "compare", q: "Type the missing letters to complete the sentence.", text: "This phone is very expensive. Do you have a {chea|per} one?" },
    { id: "edf3", t: "fill", topic: "bag", q: "Type the missing letters to complete the sentence.", text: "My keys, my phone and my {wal|let} are always in my bag." },
    { id: "edf4", t: "fill", topic: "childhood", q: "Type the missing letters to complete the sentence.", text: "When I was a child, I {cou|ld} swim very well." },
    { id: "edf5", t: "fill", topic: "didyou", q: "Type the missing letters to complete the sentence.", text: "— What did you do last {week|end}?  — I visited my parents." },
  ]},
  { type: "set", id: "ED_complete", title: "Read and complete", items: [
    { id: "edc1", t: "complete", topic: "recap", q: "Type the missing letters to complete the text.",
      text: "Last Saturday, I went shopping with my sister. We {wa|nted} new clothes for a party. First, we {vis|ited} a big store downtown. My sister {tr|ied} on a red dress, but it {w|as} too small. Then I {fo|und} a pair of black {sho|es}. They {we|re} cheaper {th|an} the brown ones, so I {bou|ght} them. After that, we {ha|d} lunch at a small café." },
  ]},
];
const END_A2_DUO_LISTEN = { type: "set", id: "ED_dict", title: "Listen and type", items: [
  { id: "edd1", t: "dict", topic: "scheduled", q: "Type the sentence you hear.", say: "I usually wake up at six thirty.", a: ["I usually wake up at 6 30", "I usually wake up at 6:30"] },
  { id: "edd2", t: "dict", topic: "outfits", q: "Type the sentence you hear.", say: "She is wearing a blue dress today.", a: ["She's wearing a blue dress today."] },
  { id: "edd3", t: "dict", topic: "didnt", q: "Type the sentence you hear.", say: "We didn't go to the beach last weekend.", a: ["We did not go to the beach last weekend."] },
  { id: "edd4", t: "dict", topic: "plans", q: "Type the sentence you hear.", say: "I'm going to visit my grandmother next month.", a: ["I am going to visit my grandmother next month."] },
] };

const END_A2 = {
  id: "end_a2", kind: "end", level: "A2", ready: false, title: "End Course Test A2", topics: END_A2_TOPICS,
  intro: "This test has 4 sections: Listening, Reading, Writing and Speaking. Read the directions in each section carefully. 🙂",
  sections: [
    { key: "listening", directions: "In this section, you will listen to conversations and answer questions about them. Then you will listen to sentences and type what you hear. You can play each audio up to 3 times.", parts: [...END_A2_LISTEN, END_A2_DUO_LISTEN] },
    { key: "reading", directions: "In this section, you will find real English words, complete words in sentences and in a text, read two texts and answer questions about them. Then you will answer questions about the language we studied in A2.", parts: [
      ...END_A2_DUO_READ,
      END_A2_READ1, END_A2_READ2,
      ...END_A2_SETS.map((g) => ({ type: "set", id: "ES_" + g.key, title: g.title, items: g.items })),
    ] },
    { key: "writing", directions: "In this section, you will write two texts. Read each task and the checklist carefully.", parts: [
      { type: "task", id: "ew1", topic: "childhood", min: 60,
        prompt: "Write about a special memory from your childhood. Where were you? Who was with you? What happened?",
        check: ["Write at least 60 words.", "Use at least 6 verbs in the simple past (regular and irregular: played, visited, went, had, saw…).", "Use didn't + verb at least once (I didn't go…).", "Use could or couldn't at least once (I could swim / I couldn't ride a bike).", "Say where and when it happened (in 2005, when I was 8, at my grandmother's house…).", "Finish with how you feel about this memory today."] },
      { type: "task", id: "ew2", topic: "mixed", min: 70,
        prompt: "My mixed life: write a message to a friend who lives far away. Tell your friend what you did last month, what you are doing these days, and what you are going to do next year.",
        check: ["Write at least 70 words.", "Use the simple past for last month (I visited, I started, I went…).", "Use the present continuous for these days (I'm working, I'm studying…).", "Use going to for at least 2 plans (I'm going to travel…).", "Compare two things at least once (better, cheaper, more interesting…).", "Start and finish like a message (Hi…! / See you soon, …)."] },
    ] },
    { key: "speaking", directions: "In this section, you will answer 4 questions out loud. For each question, you will have 15 seconds to prepare and 45 seconds to speak. Your answer is recorded.", parts: [
      { type: "speak", id: "es1", topic: "outfits", prep: 15, time: 45, prompt: "What are you wearing right now? Describe your clothes and colors. Then describe your favorite outfit for a party." },
      { type: "speak", id: "es2", topic: "compare", prep: 15, time: 45, prompt: "Compare two stores, restaurants or cities you know. Which one is better? Which one is cheaper? Explain why." },
      { type: "speak", id: "es3", topic: "didyou", prep: 15, time: 45, prompt: "What did you do last weekend? Talk about where you went, who you were with and something you didn't do." },
      { type: "speak", id: "es4", topic: "plans", prep: 15, time: 45, prompt: "What are you going to do next year? Talk about 3 plans and explain why they are important to you." },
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

// Lacunas no texto: "{vis|ited}" → começo visível + quantidade de letras que faltam
const GAP_RE = /\{([^|}]*)\|([^}]*)\}/g;
function gapsOf(text) { const g = []; String(text || "").replace(GAP_RE, (_, a, b) => { g.push({ start: a, rest: b }); return ""; }); return g; }
function segsOf(text) { const out = []; let last = 0; const t = String(text || ""); t.replace(GAP_RE, (m, a, b, i) => { out.push(t.slice(last, i) + a); out.push({ n: b.length }); last = i + m.length; return m; }); out.push(t.slice(last)); return out; }
function publicItem(it) {
  const base = { id: it.id, t: it.t, q: it.q, img: it.img };
  if (it.t === "mc" || it.t === "real") base.o = it.o;
  if (it.t === "fill" || it.t === "complete") base.segs = segsOf(it.text);
  if (it.t === "dict") { base.audio = it.audio; if (!it.audio) base.say = it.say; }
  return base;
}

// Versão para o navegador: sem gabarito.
function publicTest(id) {
  const t = resolve(id); if (!t) return null;
  return {
    id: t.id, kind: t.kind, level: t.level, title: t.title, intro: t.intro, ready: t.ready,
    sections: t.sections.map((s) => ({ key: s.key, title: SECTION_TITLES[s.key], directions: s.directions, parts: s.parts.map((p) => ({
      type: p.type, id: p.id, title: p.title, text: p.text, setting: p.setting, audio: p.audio, script: p.audio ? undefined : p.script, img: p.img,
      prompt: p.prompt, check: p.check, min: p.min, prep: p.prep, time: p.time,
      items: (p.items || []).map(publicItem),
    })) })),
  };
}

const norm = (s) => String(s || "").toLowerCase().replace(/[’`´]/g, "'").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();

const arr = (v) => { if (Array.isArray(v)) return v; try { const x = JSON.parse(v); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
const normGap = (s) => String(s || "").toLowerCase().replace(/[’`´']/g, "").replace(/[^a-z]/g, "");
const normSent = (s) => String(s || "").toLowerCase().replace(/[’`´]/g, "'").replace(/:/g, " ").replace(/'/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// Nota de uma pergunta: {ok, total, given, right} (ok/total em pontos)
function scoreItem(it, given) {
  if (it.t === "mc") { const good = given !== "" && given != null && Number(given) === it.a; return { ok: good ? 1 : 0, total: 1, given: it.o[Number(given)] ?? "", right: it.o[it.a] }; }
  if (it.t === "gap") { const good = it.a.map(norm).includes(norm(given)); return { ok: good ? 1 : 0, total: 1, given: String(given || ""), right: it.a[0] }; }
  if (it.t === "real") {
    const sel = new Set(arr(given).map(Number)), real = new Set(it.a); let ok = 0;
    it.o.forEach((w, j) => { if (sel.has(j) === real.has(j)) ok++; });
    return { ok, total: it.o.length, given: it.o.filter((w, j) => sel.has(j)).join(", ") || "(nenhuma)", right: it.o.filter((w, j) => real.has(j)).join(", ") };
  }
  if (it.t === "fill" || it.t === "complete") {
    const gs = gapsOf(it.text), typed = arr(given); let ok = 0;
    const words = gs.map((g, j) => { const v = String(typed[j] || ""); const good = normGap(v) === normGap(g.rest) || normGap(v) === normGap(g.start + g.rest); if (good) ok++; return g.start + (normGap(v).startsWith(normGap(g.start)) && v ? v.slice(g.start.length) : v || "___"); });
    return { ok, total: gs.length, given: words.join(" · "), right: gs.map((g) => g.start + g.rest).join(" · ") };
  }
  if (it.t === "dict") { const ok = [it.say, ...(it.a || [])].map(normSent).includes(normSent(given)); return { ok: ok ? 1 : 0, total: 1, given: String(given || ""), right: it.say }; }
  return { ok: 0, total: 0, given: "", right: "" };
}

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
        const r = scoreItem(it, answers[it.id]);
        out.items[it.id] = { ok: r.ok === r.total, given: r.given, right: r.right, pts: r.ok, of: r.total };
        total += r.total; ok += r.ok;
        if (it.topic) { const g = (out.topics[it.topic] = out.topics[it.topic] || { ok: 0, total: 0 }); g.total += r.total; g.ok += r.ok; }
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
    topics: t.topics || {},
    sections: t.sections.map((s) => ({ key: s.key, title: SECTION_TITLES[s.key], parts: s.parts.map((p) => ({ type: p.type, id: p.id, title: p.title, prompt: p.prompt, check: p.check, items: (p.items || []).map((it) => ({ id: it.id, t: it.t, q: it.q, o: it.o, a: it.a, text: it.text, say: it.say, topic: it.topic })) })) })) };
}

const LIST = ALL.map((t) => {
  let n = 0; eachItem(t, () => n++);
  return { id: t.id, kind: t.kind, level: t.level, title: t.title, ready: t.ready, sections: t.sections.map((s) => s.key), questions: n, tasks: t.sections.reduce((a, s) => a + s.parts.filter((p) => p.type === "task" || p.type === "speak").length, 0) };
});

module.exports = { TESTS, LIST, resolve, publicTest, grade, teacherKey, band, BAND_MIN };
