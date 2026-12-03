/* R146 - restaura rota de deep-link no GitHub Pages.
 *
 * Por que existe: o GitHub Pages nao reescreve rotas. Um acesso direto a
 * /hub-al-solucoes/projetos/pre-infra-erp/dashboard caia no 404.html, que
 * redireciona para /hub-al-solucoes/projetos/pre-infra-erp/#/dashboard.
 * Este script (carregado ANTES do bundle do React) troca o "#<rota>" por
 * uma rota real em history, para o React Router abrir a tela certa.
 *
 * Sem dependencias, sem custo, sem vazar nada.
 */
(function () {
  "use strict";
  try {
    var hash = window.location.hash || "";
    if (hash.length < 2) { return; }
    var rota = hash.slice(1);
    if (rota.charAt(0) !== "/") { return; }     // hash de ancora (#secao) e ignorado
    var base = window.__AL_BASE__ || "/";
    if (base !== "/" && base.slice(-1) === "/") { base = base.slice(0, -1); }
    var destino = (base === "/" ? "" : base) + rota;
    window.history.replaceState(null, "", destino);
  } catch (e) {
    /* nada: melhor abrir a home do que quebrar */
  }
})();
