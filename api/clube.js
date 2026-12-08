// Público: lista as próximas sessões do Culture Club, confere cupons de aluno e cria a cobrança no ASAAS.
// Nunca devolve o link do Meet — ele só vai por e-mail para quem garantiu a vaga.
const L = require("./_lib");
const C = require("./_clube");

const MESES_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const nomeMes = (m) => { const [y, mm] = m.split("-"); return MESES_PT[Number(mm) - 1] + " de " + y; };
const somaMes = (m, n) => { let [y, mm] = m.split("-").map(Number); mm += n; while (mm > 12) { mm -= 12; y++; } return y + "-" + String(mm).padStart(2, "0"); };

function abertas(sessoes, agora) {
  const limite = agora.getTime() + C.FECHA_VENDA_MIN * 60000;
  const porMes = {};
  for (const s of sessoes) (porMes[s.mes] = porMes[s.mes] || []).push(s);
  return Object.keys(porMes).sort().map((m) => {
    const lista = porMes[m];
    return {
      mes: m, nome: nomeMes(m),
      comboAberto: lista[0].inicio.getTime() > limite,
      sessoes: lista.map((s) => ({
        id: s.id, mes: s.mes, conteudo: s.conteudo || s.titulo, parte: s.parte || null, conduz: s.conduz || "",
        inicio: s.inicio.toISOString(), data: C.fmtData(s.inicio), hora: C.fmtHora(s.inicio),
        aberta: s.inicio.getTime() > limite,
      })),
    };
  });
}

const limpa = (v, n = 120) => String(v == null ? "" : v).trim().slice(0, n);
const soDigitos = (v) => String(v || "").replace(/\D/g, "");

function cpfValido(cpf) {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  for (const t of [9, 10]) {
    let s = 0;
    for (let i = 0; i < t; i++) s += Number(cpf[i]) * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(cpf[t])) return false;
  }
  return true;
}

// Monta o pedido (o que está sendo comprado e quanto custa), aplicando o cupom se houver.
async function montarPedido(body, agora) {
  const produto = limpa(body.produto, 20);
  if (!C.PRODUTOS[produto]) return { erro: "Escolha uma opção de compra." };
  const sessoes = await C.lerSessoes({ desde: new Date(agora.getTime() - 3 * 3600000) });
  const meses = abertas(sessoes, agora);
  const def = C.PRODUTOS[produto];
  const pedido = { produto, valor: def.preco, sessoesTxt: "", mesesTxt: "", descricao: "", produtoNotion: "", cupom: null };

  if (produto === "avulso") {
    const id = limpa(body.sessaoId, 30).toUpperCase();
    const s = meses.flatMap((m) => m.sessoes).find((x) => x.id === id);
    if (!s) return { erro: "Escolha uma sessão da lista." };
    if (!s.aberta) return { erro: "As vendas desta sessão já fecharam (1h antes do início)." };
    pedido.sessao = s;
    pedido.sessoesTxt = s.id;
    pedido.mesesTxt = s.mes;  // ajuda a contar as sessões grátis do mês
    pedido.descricao = "Culture Club · " + s.conteudo + (s.parte ? " (parte " + s.parte + ")" : "") + " · " + s.data + " " + s.hora;
    pedido.produtoNotion = "Sessão avulsa";
  } else {
    const mes = limpa(body.mes, 7);
    const m = meses.find((x) => x.mes === mes);
    if (!m) return { erro: "Escolha o mês." };
    if (!m.comboAberto) return { erro: "O combo deste mês já fechou. Você ainda pode comprar sessões avulsas." };
    if (produto === "mes") {
      pedido.mesesTxt = mes; pedido.descricao = "Culture Club · combo de " + m.nome; pedido.produtoNotion = "Combo do mês";
    } else {
      pedido.mesesTxt = [mes, somaMes(mes, 1), somaMes(mes, 2)].join(", ");
      pedido.descricao = "Culture Club · trimestral a partir de " + m.nome; pedido.produtoNotion = "Trimestral";
    }
  }

  const codigo = limpa(body.cupom, 40).toUpperCase();
  if (codigo) {
    const cupons = await C.lerCupons();
    const c = cupons[codigo];
    if (!c) return { erro: "Cupom não encontrado. Confira se digitou igual ao que a Denise te enviou." };
    if (produto !== "avulso") return { erro: "Os cupons de aluno valem para sessões avulsas. Escolha “Sessão avulsa” e a sessão que você quer." };
    pedido.cupom = { codigo, ...c };
    if (c.tipo === "gratis") {
      const usadas = await C.usoGratis(codigo, pedido.sessao.mes);
      if (usadas >= C.GRATIS_POR_MES) return { erro: `Você já usou suas ${C.GRATIS_POR_MES} sessões grátis deste mês. Use seu outro cupom de aluno para a sessão sair por R$ ${C.PRECO_DESCONTO}.` };
      pedido.valor = 0;
      pedido.restantes = C.GRATIS_POR_MES - usadas - 1;
      pedido.produtoNotion = "EWD grátis";
    } else {
      pedido.valor = C.PRECO_DESCONTO;
    }
  }
  return { pedido };
}

module.exports = async (req, res) => {
  try {
    const body = req.method === "POST" ? await L.readJson(req) : {};
    const action = body.action || "sessoes";
    const agora = new Date();

    if (action === "sessoes") {
      const sessoes = await C.lerSessoes({ desde: new Date(agora.getTime() - 3 * 3600000) });
      return L.send(res, 200, {
        meses: abertas(sessoes, agora),
        produtos: Object.fromEntries(Object.entries(C.PRODUTOS).map(([k, v]) => [k, { nome: v.nome, preco: v.preco }])),
        fechaAntesMin: C.FECHA_VENDA_MIN,
      });
    }

    if (action === "cupom") {
      const r = await montarPedido(body, agora);
      if (r.erro) return L.send(res, 400, { error: r.erro });
      const p = r.pedido;
      if (!p.cupom) return L.send(res, 400, { error: "Digite o cupom." });
      return L.send(res, 200, {
        ok: true, tipo: p.cupom.tipo, valor: p.valor,
        msg: p.cupom.tipo === "gratis"
          ? `Cupom aplicado: esta sessão sai grátis.${p.restantes > 0 ? " Depois dela, você ainda tem " + p.restantes + " sessão grátis este mês." : " Era a sua última sessão grátis deste mês."}`
          : `Cupom aplicado: a sessão sai por R$ ${C.PRECO_DESCONTO}.`,
      });
    }

    if (action === "comprar") {
      const nome = limpa(body.nome, 100);
      const email = limpa(body.email, 120).toLowerCase();
      const whatsapp = soDigitos(body.whatsapp).slice(0, 13);
      const cpf = soDigitos(body.cpf);
      const forma = body.forma === "CREDIT_CARD" ? "CREDIT_CARD" : "PIX";
      if (nome.length < 3) return L.send(res, 400, { error: "Escreva seu nome completo." });
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return L.send(res, 400, { error: "Confira seu e-mail: é por ele que o link chega." });
      if (whatsapp.length < 10) return L.send(res, 400, { error: "Confira seu WhatsApp com DDD." });

      const r = await montarPedido(body, agora);
      if (r.erro) return L.send(res, 400, { error: r.erro });
      const p = r.pedido;
      const gratis = p.valor === 0;
      if (!gratis && !cpfValido(cpf)) return L.send(res, 400, { error: "Confira seu CPF (é exigido pelo sistema de pagamento)." });

      const ids = await C.ensureDbs();
      const page = await L.notion("/pages", "POST", {
        parent: { database_id: ids.inscricoes },
        properties: {
          "Nome": L.title(nome),
          "E-mail": { email },
          "WhatsApp": { phone_number: whatsapp },
          "Produto": L.select(p.produtoNotion),
          "Sessões": L.text(p.sessoesTxt),
          "Meses": L.text(p.mesesTxt),
          "Valor": L.num(p.valor),
          "Status": L.select(gratis ? "Pago" : "Aguardando pagamento"),
          "Aluno EWD": L.check(!!p.cupom),
          "Cupom": L.text(p.cupom ? p.cupom.codigo : ""),
          "Criado em": { date: { start: agora.toISOString() } },
        },
      });

      if (gratis) {
        await C.enviarConfirmacao(C.parseInscricao(page));
        return L.send(res, 200, { ok: true, gratis: true });
      }

      const busca = await C.asaas("/customers?cpfCnpj=" + cpf);
      const cliente = busca.data && busca.data[0] ? busca.data[0]
        : await C.asaas("/customers", "POST", { name: nome, cpfCnpj: cpf, email, mobilePhone: whatsapp, notificationDisabled: true });
      const cobranca = {
        customer: cliente.id, billingType: forma, value: p.valor, dueDate: C.hojeISO(),
        description: p.descricao.slice(0, 480), externalReference: page.id,
      };
      if (process.env.ASAAS_SUCCESS_URL) cobranca.callback = { successUrl: process.env.ASAAS_SUCCESS_URL, autoRedirect: true };
      const pag = await C.asaas("/payments", "POST", cobranca);
      await L.notion(`/pages/${page.id}`, "PATCH", { properties: { "ASAAS": L.text(pag.id) } });
      return L.send(res, 200, { ok: true, pagarEm: pag.invoiceUrl, valor: p.valor });
    }

    return L.send(res, 400, { error: "Ação desconhecida." });
  } catch (e) {
    console.error("clube:", e);
    return L.send(res, 500, { error: "Não deu para concluir agora. Tente de novo em instantes ou fale com a Denise no WhatsApp." });
  }
};
