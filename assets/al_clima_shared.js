(function () {
  'use strict';
  const OPEN_METEO =
    'https://api.open-meteo.com/v1/forecast?latitude=-29.9178&longitude=-51.1836' +
    '&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m' +
    '&hourly=wind_speed_120m,precipitation&forecast_days=1&timezone=America%2FSao_Paulo';

  function baseDadosUrl() {
    const p = window.location.pathname || '';
    if (p.includes('/projetos/') || p.includes('/dronehub-brasil/') || p.includes('/refrigeracao-al/') || p.includes('/salao-la-donna/')) {
      return p.includes('/projetos/') ? '../../dados/alertas_clima_ao_vivo.json' : '../dados/alertas_clima_ao_vivo.json';
    }
    return './dados/alertas_clima_ao_vivo.json';
  }

  function avaliarRegra(perfil, d) {
    const raj = d.rajada || 0;
    const v120 = d.vento120 || 0;
    const chuva = d.chuva || 0;
    const temp = d.temp || 0;
    const wmo = d.wmo || 0;
    const sev = (d.inmet_severidade || '').toUpperCase();
    const tempestade = [95, 96, 99].includes(wmo);

    if (perfil === 'dronehub') {
      if (raj >= 38 || v120 >= 45 || tempestade || chuva >= 2 || sev === 'LARANJA' || sev === 'VERMELHO') {
        return { cor: '#ef4444', st: '🔴 VOO PROIBIDO / CANCELAR', msg: `Rajada ${raj} km/h · Vento 120m ${v120} km/h · Chuva ${chuva} mm` };
      }
      if (raj >= 25 || sev === 'AMARELO') {
        return { cor: '#f59e0b', st: '🟡 ATENÇÃO EM VOO (DJI)', msg: `Rajada ${raj} km/h · Vento 120m ${v120} km/h — checar altura/bateria` };
      }
      return { cor: '#22c55e', st: '🟢 VOO LIBERADO (RAIO 50 KM)', msg: `Rajada ${raj} km/h · Vento 120m ${v120} km/h · Tempo firme` };
    }
    if (perfil === 'preinfra') {
      if (tempestade || raj >= 45 || chuva >= 10 || sev === 'LARANJA' || sev === 'VERMELHO') {
        return { cor: '#ef4444', st: '🔴 PAUSAR ALTURA (NR-35) / CONCRETAGEM', msg: `Chuva ${chuva} mm/h · Rajada ${raj} km/h` };
      }
      if (chuva > 0 || sev === 'AMARELO') {
        return { cor: '#f59e0b', st: '🟡 ATENÇÃO EM OBRA ABERTA', msg: `Chuva leve ${chuva} mm/h · Monitorar piso/altura` };
      }
      return { cor: '#22c55e', st: '🟢 OBRA LIBERADA (NBR 9062 / NR-35)', msg: `Sem chuva · Rajada ${raj} km/h · ${temp}°C` };
    }
    if (perfil === 'refrigeracao') {
      if (temp >= 34 || tempestade || raj >= 45 || sev === 'LARANJA' || sev === 'VERMELHO') {
        return { cor: '#ef4444', st: '🔴 ALERTA DEMANDA / SURTO ELÉTRICO', msg: `Temp ${temp}°C · Risco térmico/elétrico em Canoas/RS` };
      }
      if (temp >= 28) {
        return { cor: '#f59e0b', st: '🟡 ALTA DEMANDA CLIMATIZAÇÃO', msg: `Temp ${temp}°C · Preventiva Split/PMOC recomendada` };
      }
      return { cor: '#22c55e', st: '🟢 OPERAÇÃO NORMAL CANOAS/RS', msg: `Temp ${temp}°C · Sem surto severo agora` };
    }
    if (perfil === 'agrotrust') {
      const v10 = d.vento10 || 0;
      if (v10 >= 15 || chuva >= 5 || tempestade || sev === 'LARANJA' || sev === 'VERMELHO') {
        return { cor: '#ef4444', st: '🔴 SUSPENDER PULVERIZAÇÃO / RISCO LAVOURA', msg: `Vento ${v10} km/h · Chuva ${chuva} mm · ENSO: ${d.enso || 'Neutro'}` };
      }
      return { cor: '#22c55e', st: '🟢 JANELA AGRÍCOLA FAVORÁVEL', msg: `Vento ${v10} km/h · ENSO: ${d.enso || 'Neutro'}` };
    }
    if (perfil === 'uber99') {
      if (chuva >= 5 || tempestade || sev === 'LARANJA' || sev === 'VERMELHO') {
        return { cor: '#ef4444', st: '🔴 RISCO ALAGAMENTO / ALTA DEMANDA RMPOA', msg: `Chuva ${chuva} mm · Priorizar vias altas` };
      }
      if (chuva > 0 || sev === 'AMARELO') {
        return { cor: '#f59e0b', st: '🟡 PISTA MOLHADA · DEMANDA SUBINDO', msg: `Chuva ${chuva} mm em Canoas/RMPOA` };
      }
      return { cor: '#22c55e', st: '🟢 TRÂNSITO SECO CANOAS / RMPOA', msg: `Temp ${temp}°C · Sem alertas severos` };
    }
    return { cor: '#22c55e', st: '🟢 MONITORAMENTO ATIVO', msg: `${temp}°C · Vento ${d.vento10 || 0} km/h` };
  }

  async function carregarClima() {
    const [om, js] = await Promise.all([
      fetch(OPEN_METEO, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null),
      fetch(baseDadosUrl(), { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    if (!om || !om.current) return { ok: false, ts: (js && js.atualizado_em) || new Date().toLocaleString('pt-BR') };
    const cur = om.current;
    const v120 = (om.hourly && om.hourly.wind_speed_120m && om.hourly.wind_speed_120m[0]) || cur.wind_speed_10m || 0;
    return {
      ok: true,
      temp: Math.round(cur.temperature_2m * 10) / 10,
      chuva: cur.precipitation || 0,
      vento10: Math.round((cur.wind_speed_10m || 0) * 10) / 10,
      rajada: Math.round((cur.wind_gusts_10m || 0) * 10) / 10,
      vento120: Math.round(v120 * 10) / 10,
      wmo: cur.weather_code || 0,
      inmet_severidade: (js && js.inmet_severidade) || 'SEM_ALERTA',
      enso: (js && js.enso) || 'Neutro (NOAA)',
      ts: cur.time ? cur.time.replace('T', ' ') + ' BRT' : new Date().toLocaleString('pt-BR'),
    };
  }

  function renderWidget() {
    const host = document.querySelector('[data-clima-perfil]');
    if (!host) return;
    const perfil = host.getAttribute('data-clima-perfil');
    carregarClima().then(d => {
      if (!d.ok) {
        host.innerHTML =
          `<div style="background:#1c1917;border:1px solid #f59e0b;border-radius:10px;padding:12px;margin:12px 0;font:13px/1.45 system-ui,sans-serif;color:#fde68a">` +
          `<strong>⚠️ Feed indisponível no momento</strong> · Última tentativa: ${d.ts} · ` +
          `<a href="https://alertas2.inmet.gov.br/" target="_blank" rel="noopener" style="color:#38bdf8">Fonte oficial INMET</a></div>`;
        return;
      }
      const av = avaliarRegra(perfil, d);
      host.innerHTML =
        `<div style="background:#0a101a;border:1px solid ${av.cor};border-radius:12px;padding:12px 14px;margin:14px 0;font:13px/1.45 system-ui,sans-serif;color:#eaf0f8">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">` +
        `<strong style="color:${av.cor}">${av.st}</strong>` +
        `<span style="font-size:11px;color:#94a3b8">🟢 Ao Vivo (Open-Meteo + INMET) · ${d.ts}</span></div>` +
        `<div style="margin-top:6px;color:#cbd5e1">${av.msg}</div></div>`;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderWidget);
  else renderWidget();
})();
