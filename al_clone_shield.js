// AL Clone Shield v2 — Proteção Front-End Cloudflare Pages (R134)
(function () {
  'use strict';
  const CONFIG = {
    modo: 'FANTASIA',
    dominiosAutorizados: [
      'pages.dev',
      'workers.dev',
      'alsolucoes.com.br',
      'contatoalsolucoeseletricas-hue.github.io',
      'localhost',
      '127.0.0.1'
    ],
    pixOficial: 'andre8166@hotmail.com'
  };

  function aplicarModoFantasia() {
    document.body.innerHTML =
      '<div style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:system-ui,sans-serif;background:#08090d;color:#f8fafc;"><div style="text-align:center;padding:24px;"><h1>Serviço Indisponível</h1><p>Esta página não está autorizada para este domínio.</p></div></div>';
  }

  function protegerProducao(ehDev) {
    if (ehDev) return;
    window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('dragstart', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'F12' || (e.ctrlKey && ['u', 'U', 's', 'S'].indexOf(e.key) !== -1)) {
        e.preventDefault();
      }
    });
  }

  function validarAmbiente() {
    const host = (window.location.hostname || '').toLowerCase();
    const ehLocal = !host || host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'file:';
    const ehAutorizado = ehLocal || CONFIG.dominiosAutorizados.some(function (dom) {
      return host === dom || host.endsWith('.' + dom);
    });
    protegerProducao(ehLocal);
    if (!ehAutorizado) {
      document.querySelectorAll('[data-pix]').forEach(function (el) {
        el.textContent = CONFIG.pixOficial;
      });
      if (CONFIG.modo === 'FANTASIA') aplicarModoFantasia();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', validarAmbiente);
  } else {
    validarAmbiente();
  }
})();
