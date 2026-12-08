// Chamado a cada 5 minutos por um agendador externo (ex.: cron-job.org):
//   https://SEU-STUDIO.vercel.app/api/clube-lembretes?chave=CRON_SECRET
// Envia o link do Meet 1h antes, 10 min antes e na hora de cada sessão, uma única vez por pessoa.
const L = require("./_lib");
const C = require("./_clube");

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const url = new URL(req.url, "http://x");
  const got = url.searchParams.get("chave") || (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!secret || got !== secret) return L.send(res, 401, { error: "Chave inválida." });

  try {
    const agora = new Date();
    const janela = C.JANELA_LEMBRETE_MIN * 60000;
    // sessões que começam entre agora-15min e agora+75min
    const sessoes = (await C.lerSessoes({ desde: new Date(agora.getTime() - janela) }))
      .filter((s) => s.inicio.getTime() <= agora.getTime() + 75 * 60000);
    if (!sessoes.length) return L.send(res, 200, { ok: true, enviados: 0 });

    const inscritos = await C.lerInscricoesPagas();
    let enviados = 0;
    const erros = [];

    for (const p of inscritos) {
      if (!p.email) continue;
      const novas = [];
      for (const s of sessoes) {
        if (!C.inscricaoCobre(p, s) || !s.link) continue;
        for (const l of C.LEMBRETES) {
          const alvo = s.inicio.getTime() - l.min * 60000;
          if (agora.getTime() < alvo || agora.getTime() > alvo + janela) continue;
          const chave = (s.id + ":" + l.tipo).toUpperCase();
          if (p.lembretes.has(chave)) continue;
          try {
            await C.enviarEmail({ para: p.email, assunto: l.assunto, nome: (p.nome || "").split(" ")[0] || "tudo bem", frase: l.frase, sessoes: [s] });
            novas.push(chave); enviados++;
          } catch (e) {
            erros.push(p.email + " " + chave + ": " + e.message);
          }
        }
      }
      if (novas.length) {
        const todas = (p.lembretesTxt ? p.lembretesTxt.split(",").map((x) => x.trim()).filter(Boolean) : []).concat(novas).slice(-60);
        await L.notion(`/pages/${p.pageId}`, "PATCH", { properties: { "Lembretes": L.text(todas.join(", ")) } });
      }
    }
    return L.send(res, 200, { ok: true, enviados, erros });
  } catch (e) {
    console.error("clube-lembretes:", e);
    return L.send(res, 500, { error: e.message });
  }
};
