// Módulo Insalubridade & Periculosidade por Convenção (NR-15 / NR-16 / CLT)
// Padrão TalmidDev SaaS: Inicialização imediata com base legal e enriquecimento assíncrono via Supabase.
(async function initAdicionaisConvencoes() {
  const box = document.getElementById("adicionaisBox");
  if (!box) return;

  const sel = document.getElementById("selCategoriaAdic");
  const salInput = document.getElementById("inpSalarioBase");
  const grauSel = document.getElementById("selGrauInsalub");
  const chkPeric = document.getElementById("chkPericulosidade");
  const out = document.getElementById("resultadoAdicional");
  const aviso = document.getElementById("avisoAdicionais");

  const fmt = (v) => "R$ " + Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  let categorias = [];
  let salarioMinimoRef = 1518;
  let avisoTexto = "Consulte as regras legais e simule adicionais por categoria sindical com base em convenções coletivas e na CLT.";

  function calcular() {
    const cat = categorias.find((x) => x.id === sel.value) || categorias[0];
    if (!cat) return;
    const sal = Math.max(0, Number(salInput.value) || 0);
    const sm = salarioMinimoRef;
    const grau = Number(grauSel.value) || 0;
    const valInsalubSM = sm * (grau / 100);
    const valInsalubSal = sal * (grau / 100);
    const valPeric = chkPeric.checked ? sal * 0.30 : 0;
    const melhor = Math.max(valInsalubSM, valPeric);

    const recomendacao =
      valPeric === 0 && valInsalubSM === 0
        ? "Nenhum adicional selecionado."
        : valPeric >= valInsalubSM
        ? `Periculosidade (30% sobre salário-base) = ${fmt(valPeric)} é mais vantajosa que Insalubridade s/ SM (${fmt(valInsalubSM)}).`
        : `Insalubridade (${grau}% sobre SM) = ${fmt(valInsalubSM)} é mais vantajosa que Periculosidade (${fmt(valPeric)}).`;

    const badgeOrigem = cat.origem === "cct"
      ? '<span class="adic-badge cct"><i data-lucide="check-circle-2"></i> Cláusula de CCT Registrada</span>'
      : '<span class="adic-badge clt"><i data-lucide="scale"></i> Referência Legal Geral (CLT / NR-15-16)</span>';

    out.innerHTML = `
      <div class="adic-grid">
        <div class="adic-card">
          <strong>${cat.categoria}</strong>
          ${badgeOrigem}
          <div style="font-size:13px;color:var(--sub);margin-top:6px;">Referência: ${cat.sindicatos_ref || "Norma Trabalhista"}</div>
          <p style="margin:10px 0 4px;"><b>Insalubridade (NR-15):</b> ${cat.insalubridade}</p>
          <p style="margin:4px 0;"><b>Base na CCT:</b> ${cat.insalubridade_base}</p>
          <p style="margin:4px 0;"><b>Periculosidade (NR-16):</b> ${cat.periculosidade}</p>
          <p style="margin:4px 0;"><b>Cumulação:</b> ${cat.cumulacao}</p>
          ${cat.clausula ? `<p style="margin:4px 0;font-size:12px;color:var(--sub);"><b>Cláusula:</b> ${cat.clausula}</p>` : ""}
        </div>
        <div class="adic-card">
          <strong>Simulação de Cálculo (CLT Art. 192 / 193)</strong>
          <ul style="margin:10px 0;padding-left:18px;line-height:1.6;">
            <li>Insalubridade (${grau}% s/ SM ${fmt(sm)}): <b>${fmt(valInsalubSM)}</b></li>
            <li>Insalubridade (${grau}% se CCT fixar piso/salário ${fmt(sal)}): <b>${fmt(valInsalubSal)}</b></li>
            <li>Periculosidade (30% s/ salário-base ${fmt(sal)}): <b>${fmt(valPeric)}</b></li>
          </ul>
          <div class="adic-destaque">
            <b>Opção legal mais vantajosa (sem cumulação):</b><br>${recomendacao}<br>
            <b style="display:inline-block;margin-top:6px;">Salário bruto total com adicional:</b> ${fmt(sal + melhor)}
          </div>
        </div>
      </div>`;

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function preencherSelect() {
    sel.innerHTML = "";
    categorias.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.categoria;
      sel.appendChild(opt);
    });
    sel.dispatchEvent(new Event("change"));
  }

  try {
    // 1. Carregamento imediato da base local de convenções e CLT (latência 0)
    const resp = await fetch("dados/adicionais_convencoes.json");
    if (resp.ok) {
      const data = await resp.json();
      salarioMinimoRef = Number(data.salario_minimo_referencia_brl) || 1518;
      avisoTexto = data.aviso_transparencia || avisoTexto;
      categorias = (data.categorias || []).map((c) => ({ ...c, origem: "clt" }));
      if (aviso) aviso.textContent = avisoTexto;
      preencherSelect();
    }
  } catch (eLocal) {
    console.warn("[ADICIONAIS] Falha ao carregar adicionais_convencoes.json:", eLocal);
  }

  // Event listeners
  sel.addEventListener("change", () => {
    const cat = categorias.find((x) => x.id === sel.value);
    if (cat) {
      grauSel.value = String(cat.grau_padrao_pct || 0);
      chkPeric.checked = Number(cat.periculosidade_padrao_pct || 0) > 0;
    }
    calcular();
  });

  salInput.addEventListener("input", calcular);
  grauSel.addEventListener("change", calcular);
  chkPeric.addEventListener("change", calcular);

  // Executa o cálculo inicial
  if (categorias.length > 0) {
    calcular();
  }

  // 2. Enriquecimento assíncrono via Supabase (com timeout de 2.5s)
  setTimeout(async () => {
    try {
      const sb = window.sb || (window.supabase && window.RADAR?.SUPABASE_URL && window.RADAR?.SUPABASE_ANON_KEY
        ? window.supabase.createClient(window.RADAR.SUPABASE_URL, window.RADAR.SUPABASE_ANON_KEY)
        : null);

      if (sb) {
        const { data: convs, error } = await sb
          .from("convencoes")
          .select("id, cnpj, ano, categoria, insalubridade_graus, insalubridade_base, periculosidade_pct, periculosidade_funcoes, clausula_adicionais, verificado")
          .eq("status", "publicado")
          .not("insalubridade_graus", "is", null)
          .limit(10);

        if (!error && convs && convs.length > 0) {
          const novas = convs.map((c) => ({
            id: "cct_" + c.id,
            categoria: (c.categoria || "Convenção " + (c.ano || "")) + " (" + (c.cnpj || "") + ")",
            insalubridade: c.insalubridade_graus || "10%, 20%, 40%",
            insalubridade_base: c.insalubridade_base === "piso_categoria" ? "Piso da categoria" : "Salário mínimo nacional (CLT)",
            periculosidade: c.periculosidade_pct ? c.periculosidade_pct + "% s/ salário base" : "30% s/ salário base (NR-16)",
            cumulacao: "Não cumulativo (Art. 193 § 2º CLT)",
            sindicatos_ref: c.cnpj || "Convenção coletiva registrada",
            origem: "cct",
            clausula: c.clausula_adicionais || "Cláusula de Adicionais da Convenção",
            grau_padrao_pct: 20,
            periculosidade_padrao_pct: c.periculosidade_pct ? Number(c.periculosidade_pct) : 0
          }));
          categorias = [...novas, ...categorias];
          preencherSelect();
        }
      }
    } catch (_) {
      // Falha silenciosa no enriquecimento remoto: base local continua ativa
    }
  }, 100);
})();
