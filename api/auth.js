// Entrada da equipe por e-mail: pede um código (chega no e-mail) e troca o código por uma sessão de 30 dias.
// Só e-mails listados em EWD_TEAM_EMAILS (Vercel) recebem código. Nada é guardado: o código vale ~20 minutos.
const L = require("./_lib");

const SLOT_MS = 10 * 60 * 1000;
const tentativas = new Map(); // limite simples por e-mail nesta instância

module.exports = async (req, res) => {
  if (req.method !== "POST") return L.send(res, 405, { error: "Use POST." });
  try {
    const body = await L.readJson(req);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 120);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return L.send(res, 400, { error: "Digite um e-mail válido." });
    const permitido = L.teamEmails().includes(email);

    if (body.action === "code") {
      // mesma resposta para e-mail permitido ou não (não revela quem tem acesso)
      if (permitido) {
        const slot = Math.floor(Date.now() / SLOT_MS);
        const code = L.loginCode(email, slot);
        const { enviarCodigo } = require("./_clube");
        await enviarCodigo(email, code);
      }
      return L.send(res, 200, { ok: true });
    }

    if (body.action === "verify") {
      const t = tentativas.get(email) || { n: 0, at: Date.now() };
      if (Date.now() - t.at > 15 * 60 * 1000) { t.n = 0; t.at = Date.now(); }
      if (t.n >= 8) return L.send(res, 429, { error: "Muitas tentativas. Peça um código novo daqui a alguns minutos." });
      t.n++; tentativas.set(email, t);
      const code = String(body.code || "").replace(/\D/g, "");
      const slot = Math.floor(Date.now() / SLOT_MS);
      const ok = permitido && [slot, slot - 1].some((s) => L.loginCode(email, s) === code);
      if (!ok) return L.send(res, 401, { error: "Código incorreto ou vencido. Confira o e-mail ou peça outro." });
      tentativas.delete(email);
      return L.send(res, 200, { ok: true, session: L.signSession(email), email });
    }
    return L.send(res, 400, { error: "Ação desconhecida." });
  } catch (e) {
    console.error("auth:", e);
    return L.send(res, 500, { error: "Não deu para enviar o código agora. Tente de novo em instantes." });
  }
};
