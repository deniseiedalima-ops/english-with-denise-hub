// Recebe os avisos do ASAAS. Pagou (Pix ou cartão) → marca "Pago" no Notion e envia na hora o e-mail com o link do Meet.
const L = require("./_lib");
const C = require("./_clube");

module.exports = async (req, res) => {
  if (req.method !== "POST") return L.send(res, 405, { error: "Use POST." });
  const token = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!token || req.headers["asaas-access-token"] !== token) return L.send(res, 401, { error: "Token inválido." });

  try {
    const body = await L.readJson(req);
    const ev = body.event;
    const pay = body.payment || {};
    const ref = pay.externalReference;
    if (!ref || !/^[0-9a-f-]{32,36}$/i.test(ref)) return L.send(res, 200, { ignored: true }); // cobrança que não é do Culture Club

    const page = await L.notion(`/pages/${ref}`);
    const ids = await C.ensureDbs();
    const dbId = page.parent && page.parent.database_id ? page.parent.database_id.replace(/-/g, "") : "";
    if (dbId !== String(ids.inscricoes).replace(/-/g, "")) return L.send(res, 200, { ignored: true });
    const insc = C.parseInscricao(page);

    if (ev === "PAYMENT_CONFIRMED" || ev === "PAYMENT_RECEIVED") {
      if (insc.status === "Pago") return L.send(res, 200, { ok: true, already: true });
      const agora = new Date();
      const sessoes = (await C.lerSessoes({ desde: new Date(agora.getTime() - 3 * 3600000) }))
        .filter((s) => C.inscricaoCobre(insc, s) && s.inicio.getTime() + 60 * 60000 > agora.getTime());
      if (insc.email) {
        await C.enviarEmail({
          para: insc.email,
          assunto: "Sua vaga no Culture Club está garantida 🎬",
          nome: (insc.nome || "").split(" ")[0] || "tudo bem",
          frase: "Pagamento confirmado, sua vaga está garantida! Aqui estão suas sessões e o link para entrar.",
          sessoes,
        });
      }
      await L.notion(`/pages/${ref}`, "PATCH", { properties: { "Status": L.select("Pago") } });
      return L.send(res, 200, { ok: true });
    }

    if (["PAYMENT_REFUNDED", "PAYMENT_DELETED", "PAYMENT_CHARGEBACK_REQUESTED"].includes(ev)) {
      await L.notion(`/pages/${ref}`, "PATCH", { properties: { "Status": L.select("Cancelado") } });
      return L.send(res, 200, { ok: true });
    }

    return L.send(res, 200, { ignored: true });
  } catch (e) {
    console.error("asaas-webhook:", e);
    return L.send(res, 500, { error: "Falha ao processar; o ASAAS vai tentar de novo." });
  }
};
