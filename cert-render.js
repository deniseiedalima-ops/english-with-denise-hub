/* EWD — certificado do aluno (A4 paisagem). Usado pelo Studio para pré-visualizar, imprimir/PDF e baixar PNG. */
(function (root) {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STAR = '<path d="M12 1.8l3.05 6.2 6.83 1-4.94 4.82 1.17 6.8L12 17.4l-6.11 3.22 1.17-6.8L2.12 9l6.83-1z"/>';
  const SPARK = '<path d="M12 0c.8 6.2 5 10.6 12 12-7 1.4-11.2 5.8-12 12-.8-6.2-5-10.6-12-12C7 10.6 11.2 6.2 12 0z"/>';
  const LEVELS = {
    A1: "Básico", A2: "Pré-intermediário", B1: "Intermediário", B2: "Intermediário avançado", C1: "Avançado", C2: "Proficiente", CONV: "Conversação",
  };
  const THEMES = {
    noite: { bg: "#1D1612", panel: "#231A15", ink: "#FFF8F0", soft: "rgba(255,248,240,.72)", mute: "rgba(255,248,240,.5)", line: "rgba(255,248,240,.16)", or: "#F08A24", or2: "#FFB25E", dot: "rgba(255,248,240,.35)", badgeInk: "#fff" },
    claro: { bg: "#FBF7F2", panel: "#FFFDF9", ink: "#3A2E26", soft: "rgba(58,46,38,.78)", mute: "rgba(58,46,38,.55)", line: "rgba(58,46,38,.14)", or: "#E8821E", or2: "#C96A12", dot: "rgba(232,130,30,.35)", badgeInk: "#fff" },
  };
  function dateLong(iso) {
    if (!iso) return "";
    const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
    try { return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return iso; }
  }
  // pontinhos e brilhos fixos (mesma posição sempre, para o certificado não "mudar" a cada abertura)
  const DOTS = [[35, 13, 2.4], [44, 15, 2], [62, 9, 2.6], [80, 14, 2], [92, 30, 2.6], [12, 26, 2.2], [8, 70, 2], [88, 60, 2.2], [93, 47, 1.8], [52, 8, 1.6], [70, 92, 2], [40, 93, 1.8], [96, 76, 2]];
  const SPARKS = [[11, 20, 18], [47, 13, 9], [83, 16, 12], [16, 74, 10], [87, 68, 20], [60, 88, 8]];

  function render(c, opts) {
    opts = opts || {};
    const t = THEMES[c.theme] || THEMES.noite;
    const lv = c.level || "";
    const isLevel = c.type !== "participacao";
    const title = c.title || (isLevel ? "Certificado de conclusão" : "Certificado de participação");
    const body = c.text || (isLevel
      ? `por concluir o nível ${lv} do curso de inglês English with Denise com dedicação e constância, demonstrando proficiência equivalente ao nível`
      : `por participar com dedicação de`);
    const badgeBig = isLevel ? esc(lv) : "★";
    const badgeTitle = isLevel ? esc(c.levelDesc || LEVELS[lv] || "") : esc(c.program || "");
    const badgeSub = isLevel ? "Quadro Comum Europeu · CEFR" : (c.hours ? `Carga horária: ${esc(c.hours)} horas` : "English with Denise");
    const dots = DOTS.map(([x, y, r]) => `<i class="dot" style="left:${x}%;top:${y}%;width:${r}mm;height:${r}mm"></i>`).join("");
    const sparks = SPARKS.map(([x, y, s]) => `<svg class="spark" style="left:${x}%;top:${y}%;width:${s / 3.2}mm;height:${s / 3.2}mm" viewBox="0 0 24 24">${SPARK}</svg>`).join("");
    const css = `
@page{size:A4 landscape;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${opts.page || "#2a211c"}}
body{display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:'Montserrat',system-ui,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cert{position:relative;width:297mm;height:210mm;background:${t.bg};color:${t.ink};overflow:hidden}
.frame{position:absolute;inset:9mm;border:.35mm solid ${t.line};border-radius:7mm}
.frame2{position:absolute;inset:12mm;border:.25mm solid ${t.or};opacity:.55;border-radius:5mm}
.arc{position:absolute;border:.35mm solid ${t.or};border-radius:50%;opacity:.55}
.arc.a1{width:70mm;height:70mm;left:-22mm;top:-26mm;border-color:${t.line};opacity:1}
.arc.a2{width:120mm;height:120mm;right:-40mm;bottom:-58mm}
.dot{position:absolute;border-radius:50%;background:${t.dot}}
.spark{position:absolute;fill:${t.or}}
.logo{position:absolute;left:22mm;top:19mm;display:flex;align-items:center;gap:3mm}
.logo svg{width:11mm;height:11mm;fill:${t.or}}
.logo b{display:block;font-family:'Fraunces',Georgia,serif;font-weight:700;font-size:7mm;line-height:1;letter-spacing:-.1mm}
.logo span{display:block;font-size:2.6mm;letter-spacing:.6mm;text-transform:uppercase;color:${t.mute};margin-top:1mm}
.code{position:absolute;right:22mm;top:19mm;border:.35mm solid ${t.line};border-radius:20mm;padding:2.2mm 5mm;font-size:2.8mm;font-weight:700;letter-spacing:.5mm;color:${t.soft}}
.center{position:absolute;left:0;right:0;top:${(c.hours||c.period)?38:42}mm;text-align:center;padding:0 40mm}
.kicker{font-size:4mm;font-weight:700;letter-spacing:2.2mm;text-transform:uppercase;color:${t.or}}
.given{margin-top:7mm;font-size:3.9mm;color:${t.soft}}
.name{margin-top:3mm;font-family:'Fraunces',Georgia,serif;font-weight:700;font-size:${(c.name || "").length > 26 ? 12 : 15}mm;line-height:1.08;letter-spacing:-.2mm}
.rule{width:80mm;height:.7mm;background:${t.or};margin:5mm auto 0;border-radius:1mm}
.text{margin:6mm auto 0;max-width:190mm;font-size:3.9mm;line-height:1.65;color:${t.soft}}
.badge{margin:7mm auto 0;display:inline-flex;align-items:center;gap:6mm;background:linear-gradient(120deg,${t.or},${t.or2});color:${t.badgeInk};border-radius:4mm;padding:5mm 12mm 5mm 9mm;box-shadow:0 3mm 8mm rgba(232,130,30,.28)}
.badge .big{font-family:'Fraunces',Georgia,serif;font-weight:700;font-size:12mm;line-height:1;min-width:18mm;text-align:center}
.badge .sep{width:.3mm;align-self:stretch;background:rgba(255,255,255,.45)}
.badge .tt{text-align:left}.badge .tt b{display:block;font-size:5mm;font-weight:700}.badge .tt span{display:block;margin-top:1mm;font-size:2.6mm;letter-spacing:.7mm;text-transform:uppercase;opacity:.85}
.extra{margin-top:5mm;display:flex;justify-content:center;gap:4mm;flex-wrap:wrap}
.extra span{border:.3mm solid ${t.line};border-radius:20mm;padding:1.6mm 4.5mm;font-size:3.2mm;color:${t.soft}}
.extra b{color:${t.ink};font-weight:700}
.foot{position:absolute;left:28mm;right:28mm;bottom:19mm;display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;text-align:center}
.foot .val{font-size:4mm;font-weight:700;padding-bottom:2mm}
.foot .ln{height:.3mm;background:${t.line};margin:0 6mm}
.foot .lb{margin-top:2.5mm;font-size:2.6mm;letter-spacing:.8mm;text-transform:uppercase;color:${t.mute}}
.lb-dir{color:${t.or}!important;font-weight:700}.lb-sub{margin-top:1.2mm!important}
.seal{display:flex;flex-direction:column;align-items:center}
.seal .c{width:16mm;height:16mm;border-radius:50%;border:.5mm solid ${t.or};display:grid;place-items:center}
.seal .c svg{width:9mm;height:9mm;fill:${t.or}}
@font-face{font-family:'EWDSig';src:local('Authentic Signature'),local('AuthenticSignature'),local('Authentic Signature Regular'),local('AuthenticSignature-Regular')${opts.sigFont?`,url(${opts.sigFont})`:""};font-display:block}
.sig{font-family:'EWDSig','Great Vibes','Allura',cursive;font-size:8.5mm;line-height:1.15;color:${t.ink};padding-bottom:1.5mm;white-space:nowrap}
@media screen{.cert{box-shadow:0 10mm 30mm rgba(0,0,0,.35);border-radius:4mm}}
@media print{html,body{background:${t.bg}}body{min-height:0}.noprint{display:none!important}.cert{border-radius:0;box-shadow:none}}
.tools{position:fixed;top:14px;right:14px;display:flex;gap:8px;z-index:9;font-family:system-ui,sans-serif}
.tools button{border:0;border-radius:999px;padding:10px 16px;font-weight:700;cursor:pointer;background:#E8821E;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.tools button.alt{background:#fff;color:#3A2E26}
${opts.tools?"@media screen and (max-width:1150px){body{align-items:flex-start;padding:70px 0 20px}.cert{zoom:var(--z,1)}}":"body{min-height:0;display:block}.cert{border-radius:0;box-shadow:none}"}
`;
    const cert = `<div class="cert" id="cert">
  <div class="arc a1"></div><div class="arc a2"></div>
  ${dots}${sparks}
  <div class="frame"></div><div class="frame2"></div>
  <div class="logo"><svg viewBox="0 0 24 24">${STAR}</svg><div><b>English with Denise</b><span>Escola de inglês</span></div></div>
  <div class="code">Nº ${esc(c.code || "")}</div>
  <div class="center">
    <div class="kicker">${esc(title)}</div>
    <div class="given">Este certificado é concedido com orgulho a</div>
    <div class="name">${esc(c.name || "Nome do aluno")}</div>
    <div class="rule"></div>
    <div class="text">${esc(body)}</div>
    <div class="badge"><div class="big">${badgeBig}</div><div class="sep"></div><div class="tt"><b>${badgeTitle}</b><span>${badgeSub}</span></div></div>
    ${(isLevel&&c.hours)||c.period?`<div class="extra">${isLevel&&c.hours?`<span><b>${esc(c.hours)} horas</b> de carga horária</span>`:""}${c.period?`<span>Período: <b>${esc(c.period)}</b></span>`:""}</div>`:""}
  </div>
  <div class="foot">
    <div><div class="val">${esc(dateLong(c.date))}</div><div class="ln"></div><div class="lb">Data de emissão</div></div>
    <div class="seal"><div class="c"><svg viewBox="0 0 24 24">${STAR}</svg></div><div class="lb">Código ${esc(c.code || "")}</div></div>
    <div><div class="sig">Denise Ieda Lima</div><div class="ln"></div><div class="lb lb-dir">Direção Geral</div><div class="lb lb-sub">Professora de inglês</div></div>
  </div>
</div>`;
    const tools = opts.tools ? `<div class="tools noprint"><button onclick="window.print()">⬇️ Salvar PDF / imprimir</button><button class="alt" id="pngBtn" onclick="dlPng()">🖼️ Baixar imagem</button></div>
<script>
function loadH2C(){return window.html2canvas?Promise.resolve():new Promise(function(ok,no){var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";s.onload=ok;s.onerror=function(){no(new Error("sem internet para gerar a imagem"))};document.head.appendChild(s);});}
function fit(){var w=(window.innerWidth||document.documentElement.clientWidth||1200)-24,cw=297*3.7795;var z=w>200?Math.min(1,w/cw):1;document.documentElement.style.setProperty('--z',z);}
fit();addEventListener('resize',fit);addEventListener('load',fit);setTimeout(fit,300);
async function dlPng(){var b=document.getElementById('pngBtn');b.textContent='Gerando…';var el=document.getElementById('cert');var z=el.style.zoom;el.style.zoom=1;document.documentElement.style.setProperty('--z',1);
try{await loadH2C();await document.fonts.ready;var cv=await html2canvas(el,{scale:2,backgroundColor:null,useCORS:true});var a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download=${JSON.stringify(`Certificado_${(c.name || "aluno").replace(/\s+/g, "_")}.png`)};a.click();}catch(e){alert('Não foi possível gerar a imagem: '+e.message);}
fit();b.textContent='🖼️ Baixar imagem';}
</script>` : "";
    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Certificado · ${esc(c.name || "")} · English with Denise</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Great+Vibes&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body>${cert}${tools}</body></html>`;
  }
  root.EWDCert = { render, LEVELS };
})(typeof window !== "undefined" ? window : globalThis);
