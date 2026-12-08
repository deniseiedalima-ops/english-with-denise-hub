// Público: lista as próximas sessões do Culture Club e cria a cobrança no ASAAS.
// Nunca devolve o link do Meet — ele só vai por e-mail para quem pagou.
const L = require("./_lib");
const C = require("./_clube");

const MESES_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const nomeMes = (m) => { const [y, mm] = m.split("-"); return MESES_PT[Number(mm) - 1] + " de " + y; };
const somaMes = (m, n) => { let [y, mm] = m.split("-").map(Number); mm += n; while (mm > 12) { mm -= 12; y++; } return y + "-" + String(mm).padStart(2, "0"); };

function abertas(sessoes, agora) {
  const limite = agora.getTime() + C.FECHA_VENDA_MIN * 60000;
  const porMes = {};
  for (const s of sessoes) (porMes[s.mes] = porMes[s.mes] || []).push(s);
  const meses = Object.keys(porMes).sort().map((m) => {
    const lista = porMes[m];
    const primeira = lista[0];
    return {
      mes: m, nome: nomeMes(m),
      comboAberto: primeira.inicio.getTime() > limite,
      sessoes: lista.map((s) => ({
        id: s.id, conteudo: s.conteudo || s.titulo, parte: s.parte || null, conduz: s.conduz || "",
        inicio: s.inicio.toISOString(), data: C.fmtData(s.inicio), hora: C.fmtHora(s.inicio),
        aberta: s.inicio.getTime() > limite,
      })),
    };
  });
  return meses;
}

const limpa = (v, n = 120) => String(v == null ? "" : v).trim().slice(0, n);
const soDigitos = (v) => String(v || "").replace(/\D/g, "");

function cpfValido(cpf) {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  for (const t of [9, 10]) {
    let s = 0;
    for (let i = 0; i < t; i++) s += Number(cpf[i]) * (t + 1 - i);
    const d = ((s * 10) % 11) % 10;
    if (d !== Number(cpf[t])) return false;
  }
  return true;
}

module.exports = async (req, res) => {
  try {
    const body = req.method === "POST" ? await L.readJson(req) : {};
    const action = body.action || "sessoes";
    const agora = new Date();
    const inicioHoje = new Date(agora.getTime() - 3 * 3600000);

    if (action === "sessoes") {
      const sessoes = await C.lerSessoes({ desde: inicioHoje });
      res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
      return L.send(res, 200, {
        meses: abertas(sessoes, agora),
        produtos: C.PRODUTOS,
        fechaAntesMin: C.FECHA_VENDA_MIN,
      });
    }

    if (action === "comprar") {
      const produto = limpa(body.produto, 20);
      const nome = limpa(body.nome, 100);
      const email = limpa(body.email, 120).toLowerCase();
      const whatsapp = soDigitos(body.whatsapp).slice(0, 13);
      const cpf = soDigitos(body.cpf);
      const forma = body.forma === "CREDIT_CARD" ? "CREDIT_CARD" : "PIX";
      const cupomOk = !!(process.env.EWD_CUPOM && limpa(body.cupom, 40).toUpperCase() === process.env.EWD_CUPOM.trim().toUpperCase());

      if (!C.PRODUTOS[produto]) return L.send(res, 400, { error: "Escolha uma opção de compra." });
      if (nome.length < 3) return L.send(res, 400, { error: "Escreva seu nome completo." });
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return L.send(res, 400, { error: "Confira seu e-mail: é por ele que o link chega." });
      if (whatsapp.length < 10) return L.send(res, 400, { error: "Confira seu WhatsApp com DDD." });
      if (!cpfValido(cpf)) return L.send(res, 400, { error: "Confira seu CPF (é exigido pelo sistema de pagamento)." });
      if (body.cupom && !cupomOk) return L.send(res, 400, { error: "Cupom de aluno EWD inválido." });

      const sessoes = await C.lerSessoes({ desde: inicioHoje });
      const meses = abertas(sessoes, agora);
      const def = C.PRODUTOS[produto];
      let valor = cupomOk && def.ewd ? def.ewd : def.preco;
      let sessoesTxt = "", mesesTxt = "", descricao = "";
      let produtoNotion = "";

      if (produto === "avulso") {
        const id = limpa(body.sessaoId, 30).toUpperCase();
        const s = meses.flatMap((m) => m.sessoes).find((x) => x.id === id);
        if (!s) return L.send(res, 400, { error: "Escolha uma sessão da lista." });
        if (!s.aberta) return L.send(res, 400, { error: "As vendas desta sessão já fecharam (1h antes do início)." });
        sessoesTxt = s.id;
        descricao = "Culture Club · " + s.conteudo + (s.parte ? " (parte " + s.parte + ")" : "") + " · " + s.data + " " + s.hora;
        produtoNotion = "Sessão avulsa";
      } else {
        const mes = limpa(body.mes, 7);
        const m = meses.find((x) => x.mes === mes);
        if (!m) return L.send(res, 400, { error: "Escolha o mês." });
        if (!m.comboAberto) return L.send(res, 400, { error: "O combo deste mês já fechou. Você ainda pode comprar sessões avulsas." });
        if (produto === "mes") {
          mesesTxt = mes;
          descricao = "Culture Club · combo de " + m.nome;
          produtoNotion = "Combo do mês";
        } else {
          mesesTxt = [mes, somaMes(mes, 1), somaMes(mes, 2)].join(", ");
          descricao = "Culture Club · trimestral a partir de " + m.nome;
          produtoNotion = "Trimestral";
        }
      }

      // 1) registra a inscrição no Notion (aguardando pagamento)
      const ids = await C.ensureDbs();
      const page = await L.notion("/pages", "POST", {
        parent: { database_id: ids.inscricoes },
        properties: {
          "Nome": L.title(nome),
          "E-mail": { email },
          "WhatsApp": { phone_number: whatsapp },
          "Produto": L.select(produtoNotion),
          "Sessões": L.text(sessoesTxt),
          "Meses": L.text(mesesTxt),
          "Valor": L.num(valor),
          "Status": L.select("Aguardando pagamento"),
          "Aluno EWD": L.check(cupomOk),
          "Criado em": { date: { start: agora.toISOString() } },
        },
      });

      // 2) cliente + cobrança no ASAAS
      const busca = await C.asaas("/customers?cpfCnpj=" + cpf);
      const cliente = busca.data && busca.data[0] ? busca.data[0]
        : await C.asaas("/customers", "POST", { name: nome, cpfCnpj: cpf, email, mobilePhone: whatsapp, notificationDisabled: true });
      const cobranca = {
        customer: cliente.id, billingType: forma, value: valor, dueDate: C.hojeISO(),
        description: descricao.slice(0, 480), externalReference: page.id,
      };
      if (process.env.ASAAS_SUCCESS_URL) cobranca.callback = { successUrl: process.env.ASAAS_SUCCESS_URL, autoRedirect: true };
      const pag = await C.asaas("/payments", "POST", cobranca);

      await L.notion(`/pages/${page.id}`, "PATCH", { properties: { "ASAAS": L.text(pag.id) } });
      return L.send(res, 200, { ok: true, pagarEm: pag.invoiceUrl, valor });
    }

    return L.send(res, 400, { error: "Ação desconhecida." });
  } catch (e) {
    console.error("clube:", e);
    return L.send(res, 500, { error: "Não deu para concluir agora. Tente de novo em instantes ou fale com a Denise no WhatsApp." });
  }
};
