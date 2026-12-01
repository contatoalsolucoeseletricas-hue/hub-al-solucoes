(function () {
  'use strict';
  const PIX = 'andre8166@hotmail.com';
  const WA = '5551981350575';

  function lerContexto() {
    const b = document.body;
    const h1 = document.querySelector('h1');
    return {
      projeto: (b && b.dataset.projeto) || (h1 ? h1.textContent.trim() : document.title),
      categoria: (b && b.dataset.categoria) || 'Serviço Comercial AL',
      preco: (b && b.dataset.preco) || 'Sob orçamento',
      regras: (b && b.dataset.regras) || '',
      proxy: (b && b.dataset.aiProxy) || ''
    };
  }

  function responderOffline(pergunta, ctx) {
    const p = (pergunta || '').toLowerCase();
    const nome = ctx.projeto;
    if (ctx.regras.toLowerCase().includes('maquiagem') || nome.toLowerCase().includes('donna')) {
      if (p.includes('maquiag') || p.includes('noiva')) {
        return 'No Salão La Donna atendemos exclusivamente cabelos e unhas (não trabalhamos com maquiagem ou dia da noiva). Posso agendar cabelo ou manicure pelo WhatsApp.';
      }
      return `${nome}: atendimento exclusivo em Cabelos e Unhas com horário marcado em Canoas/RS (${ctx.preco}).`;
    }
    if (ctx.regras.toLowerCase().includes('dji') || nome.toLowerCase().includes('drone')) {
      return `${nome}: operamos todos os drones DJI (Mini 4 Pro, Air 3, Mavic 3 Thermal, Avata 2) no raio de até 50 km a partir de Canoas/RS.`;
    }
    if (ctx.regras.toLowerCase().includes('9062') || nome.toLowerCase().includes('pré-infra') || nome.toLowerCase().includes('pre-infra')) {
      return `${nome}: gestão de obras e pré-moldados em conformidade com NBR 9062 para galpões e infraestrutura.`;
    }
    if (p.includes('pix') || p.includes('pagar') || p.includes('preço') || p.includes('valor')) {
      return `${nome} (${ctx.preco}). Pagamento direto na chave PIX oficial ${PIX} ou fechamento no WhatsApp.`;
    }
    return `${nome} — ${ctx.categoria} (${ctx.preco}). Atendimento direto em Canoas/RS com nota e garantia. Clique abaixo para fechar no WhatsApp.`;
  }

  function montarUI() {
    const ctx = lerContexto();
    const css = document.createElement('style');
    css.textContent =
      '#al-av-btn{position:fixed;right:16px;bottom:16px;z-index:9998;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:999px;padding:10px 15px;font:700 13px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45);transition:transform 200ms cubic-bezier(0.23,1,0.32,1)}' +
      '#al-av-btn:active{transform:scale(0.97)}' +
      '#al-av-box{position:fixed;right:16px;bottom:68px;z-index:9999;width:min(340px,calc(100vw - 32px));background:#0b0f17;color:#f8fafc;border:1px solid #263145;border-radius:14px;padding:14px;font:13px/1.45 system-ui,sans-serif;display:none;box-shadow:0 12px 32px rgba(0,0,0,.6)}' +
      '#al-av-box.open{display:block}' +
      '#al-av-msg{background:#111827;border:1px solid #1f2937;border-radius:10px;padding:10px;margin:10px 0;min-height:54px;color:#e2e8f0}' +
      '#al-av-in{width:100%;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#070a10;color:#f8fafc;margin-bottom:8px}' +
      '.al-av-row{display:flex;gap:6px;flex-wrap:wrap}' +
      '.al-av-act{flex:1;padding:8px 10px;border-radius:8px;border:0;font-weight:700;font-size:12px;cursor:pointer;text-align:center;text-decoration:none;transition:transform 200ms cubic-bezier(0.23,1,0.32,1)}' +
      '.al-av-act:active{transform:scale(0.97)}';
    document.head.appendChild(css);

    const btn = document.createElement('button');
    btn.id = 'al-av-btn';
    btn.type = 'button';
    btn.textContent = 'Atendimento AL';

    const box = document.createElement('aside');
    box.id = 'al-av-box';
    box.setAttribute('aria-label', 'Assistente Comercial AL');
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:8px;">' +
      '<strong style="font-size:13px;">' + ctx.projeto.slice(0, 34) + '</strong>' +
      '<button type="button" id="al-av-x" style="background:none;border:0;color:#94a3b8;cursor:pointer;font-size:16px;">×</button></div>' +
      '<div id="al-av-msg">' + responderOffline('resumo', ctx) + '</div>' +
      '<input id="al-av-in" type="text" placeholder="Pergunte sobre prazo, preço ou escopo...">' +
      '<div class="al-av-row">' +
      '<button type="button" id="al-av-ask" class="al-av-act" style="background:#0284c7;color:#fff;">Responder</button>' +
      '<a id="al-av-wa" class="al-av-act" style="background:#16a34a;color:#fff;" target="_blank" rel="noopener">WhatsApp</a>' +
      '<button type="button" id="al-av-pix" class="al-av-act" style="background:#1e293b;color:#e2e8f0;border:1px solid #334155;">PIX</button>' +
      '</div>';

    document.body.appendChild(btn);
    document.body.appendChild(box);

    const wa = box.querySelector('#al-av-wa');
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Olá AL Soluções! Quero orçamento para: ' + ctx.projeto);

    btn.addEventListener('click', function () { box.classList.toggle('open'); });
    box.querySelector('#al-av-x').addEventListener('click', function () { box.classList.remove('open'); });
    box.querySelector('#al-av-pix').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(PIX).catch(function () {});
      box.querySelector('#al-av-msg').textContent = 'Chave PIX oficial copiada: ' + PIX;
    });
    box.querySelector('#al-av-ask').addEventListener('click', function () {
      const q = box.querySelector('#al-av-in').value.trim();
      const out = box.querySelector('#al-av-msg');
      if (ctx.proxy) {
        fetch(ctx.proxy, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projeto: ctx.projeto, pergunta: q, regras: ctx.regras })
        })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) { out.textContent = (d && d.resposta) ? d.resposta : responderOffline(q, ctx); })
          .catch(function () { out.textContent = responderOffline(q, ctx); });
      } else {
        out.textContent = responderOffline(q, ctx);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarUI);
  else montarUI();
})();
