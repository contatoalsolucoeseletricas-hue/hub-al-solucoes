# -*- coding: utf-8 -*-
"""Coletor leve de clima ao vivo (Open-Meteo Canoas/RS + INMET RSS) -> dados/alertas_clima_ao_vivo.json."""
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dados" / "alertas_clima_ao_vivo.json"
BRT = timezone(timedelta(hours=-3))


def main():
    agora = datetime.now(BRT).strftime("%Y-%m-%d %H:%M:%S BRT")
    om_url = (
        "https://api.open-meteo.com/v1/forecast?latitude=-29.9178&longitude=-51.1836"
        "&current=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m"
        "&hourly=wind_speed_120m&forecast_days=1&timezone=America%2FSao_Paulo"
    )
    om_data = {}
    try:
        with urllib.request.urlopen(urllib.request.Request(om_url, headers={"User-Agent": "AL-Clima/1.0"}), timeout=10) as r:
            om_data = json.load(r)
    except Exception:
        pass

    inmet_sev = "SEM_ALERTA"
    inmet_tit = "Sem alertas ativos para Canoas/RS no feed INMET."
    try:
        req = urllib.request.Request("https://apiprevmet3.inmet.gov.br/avisos/rss", headers={"User-Agent": "AL-Clima/1.0"})
        with urllib.request.urlopen(req, timeout=10) as r:
            xml_txt = r.read().decode("utf-8", errors="ignore")
        root = ET.fromstring(xml_txt)
        for item in root.findall(".//item"):
            t = (item.findtext("title") or "") + " " + (item.findtext("description") or "")
            if "rio grande do sul" in t.lower() or "canoas" in t.lower():
                inmet_tit = (item.findtext("title") or "").strip()[:140]
                if "grande perigo" in t.lower() or "vermelho" in t.lower():
                    inmet_sev = "VERMELHO"
                elif "perigo" in t.lower() or "laranja" in t.lower():
                    inmet_sev = "LARANJA"
                else:
                    inmet_sev = "AMARELO"
                break
    except Exception:
        pass

    cur = om_data.get("current") or {}
    v120 = ((om_data.get("hourly") or {}).get("wind_speed_120m") or [cur.get("wind_speed_10m", 0)])[0]
    payload = {
        "atualizado_em": agora,
        "cidade": "Canoas/RS",
        "fonte": "Open-Meteo + INMET RSS",
        "temp_c": cur.get("temperature_2m"),
        "vento_10m_kmh": cur.get("wind_speed_10m"),
        "rajada_10m_kmh": cur.get("wind_gusts_10m"),
        "vento_120m_kmh": v120,
        "precipitacao_mm": cur.get("precipitation"),
        "wmo_code": cur.get("weather_code"),
        "inmet_severidade": inmet_sev,
        "inmet_titulo": inmet_tit,
        "enso": "Neutro (NOAA)",
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print("CLIMA_JSON_OK:", payload["atualizado_em"], "temp=", payload["temp_c"], "inmet=", inmet_sev)


if __name__ == "__main__":
    main()
