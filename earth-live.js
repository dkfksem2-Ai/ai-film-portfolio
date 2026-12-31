window.PFLive = (() => {
  'use strict';
  const G = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&STYLES=&FORMAT=image/jpeg&BBOX=85,0,175,60', D = Math.PI / 180;
  const stamp = m => new Date(Math.floor((Date.now() - m * 6e4) / 6e5) * 6e5), late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('time')), ms))]);
  const pic = (layer, t, w) => late(new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(Error(layer)); i.src = `${G}&WIDTH=${w}&HEIGHT=${Math.round(w * 2 / 3)}&LAYERS=${layer}&TIME=${t.toISOString().slice(0, 19)}Z`; }).then(i => i.decode ? i.decode().then(() => i, () => i) : i), 14000);
  // 아직 올라오지 않은 시각이면 한 가지 색으로 비어 온다
  const filled = i => { const c = document.createElement('canvas'); c.width = 36; c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 36, 24); const d = g.getImageData(0, 0, 36, 24).data; let lo = 255, hi = 0, z = 0; for (let k = 0; k < d.length; k += 4) { const v = (d[k] + d[k + 1] + d[k + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); if (v < 3 || v > 252) z++; } return hi - lo > 24 && z < 520; };
  const sky = async w => { for (const m of [40, 60, 90, 150]) { const t = stamp(m); try { const ir = await pic('Himawari_AHI_Band13_Clean_Infrared', t, w); if (filled(ir)) return { ir, t }; } catch (e) { if (m > 60) throw e; } } throw Error('sky'); };
  const SKY = { 0: '맑음', 1: '대체로 맑음', 2: '구름 조금', 3: '흐림', 45: '안개', 48: '안개', 51: '이슬비', 53: '이슬비', 55: '이슬비', 56: '이슬비', 57: '이슬비', 61: '비', 63: '비', 65: '큰비', 66: '비', 67: '비', 71: '눈', 73: '눈', 75: '큰눈', 77: '눈', 80: '소나기', 81: '소나기', 82: '소나기', 85: '눈', 86: '눈', 95: '뇌우', 96: '뇌우', 99: '뇌우' };
  // 기온과 바람. 무료 한도(하루 1만 곳)를 아끼려고 처음에는 15도 간격 35곳 + 서울, '기온'을 누르면 5도 간격 247곳을 받는다. 어느 쪽이든 19×13 칸으로 편다
  const air = async st => { const la = st === 15 ? [37.5665] : [], lo = st === 15 ? [126.978] : [], X = 90 / st + 1, Y = 60 / st + 1; for (let y = 60; y >= 0; y -= st) for (let x = 85; x <= 175; x += st) { la.push(y); lo.push(x); }
    const r = await late(fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&wind_speed_unit=ms`), 12000); if (!r.ok) throw Error('air ' + r.status); const j = await r.json(), s = st === 15 ? j.shift().current : null, grid = new Uint8Array(19 * 13 * 4), b = v => Math.max(0, Math.min(255, Math.round(v * 255)));
    const P = j.map(q => { const c = q.current, a = c.wind_direction_10m * D; return [(c.temperature_2m + Math.max(0, q.elevation || 0) * .0062 + 50) / 95, -Math.sin(a) * c.wind_speed_10m / 80 + .5, -Math.cos(a) * c.wind_speed_10m / 80 + .5]; }), k = 5 / st;
    for (let y = 0; y < 13; y++) for (let x = 0; x < 19; x++) { const u = x * k, v = y * k, i = Math.min(X - 2, u | 0), n = Math.min(Y - 2, v | 0), fx = u - i, fy = v - n, at = (a, c) => P[c * X + a]; for (let m = 0; m < 3; m++) grid[(y * 19 + x) * 4 + m] = b((at(i, n)[m] * (1 - fx) + at(i + 1, n)[m] * fx) * (1 - fy) + (at(i, n + 1)[m] * (1 - fx) + at(i + 1, n + 1)[m] * fx) * fy); grid[(y * 19 + x) * 4 + 3] = 255; }
    return s ? { grid, temp: Math.round(s.temperature_2m), sky: SKY[s.weather_code] || '', wind: s.wind_speed_10m } : { grid }; };
  // 지금 해가 바로 위에 떠 있는 곳(지구 좌표)
  const sun = t => { const d = (t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5, la = -23.44 * Math.cos(2 * Math.PI * (d + 10) / 365.25) * D, lo = (180 - (t.getUTCHours() + t.getUTCMinutes() / 60) * 15) * D; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
  const hm = t => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(t);
  let at = 0, last = null, fine = 0;
  /* st: PFEarth, say(정보): 글자를 바꾼다. 10분 안에는 다시 받지 않는다 */
  const run = async (st, say) => { if (last && Date.now() - at < 6e5) { say(last); return last; } const w = Math.min(devicePixelRatio || 1, 2) * Math.max(innerWidth, innerHeight) < 1700 ? 1024 : 2048;
    const a = await air(15); at = Date.now(); last = { temp: a.temp, sky: a.sky, wind: a.wind, time: '' }; say(last); let k = null; try { k = await sky(w); } catch (e) { console.info('위성 구름을 받지 못해 원래 그림으로 둡니다', e.message); }
    let vis = null; if (k) { const s = sun(k.t), n = [Math.cos(37 * D) * Math.sin(127 * D), Math.sin(37 * D), Math.cos(37 * D) * Math.cos(127 * D)]; k.s = s; if (s[0] * n[0] + s[1] * n[1] + s[2] * n[2] > .22) vis = await pic('Himawari_AHI_Band3_Red_Visible_1km', k.t, w).then(i => filled(i) ? i : null, () => null); }
    await st.weather({ grid: a.grid, ir: k && k.ir, vis, sun: k ? k.s : [0, 0, 1] }); last.wx = 1; fine = 0; if (k && st.live) last.time = hm(k.t); say(last); return last; };
  run.fine = async st => { if (fine) return; fine = 1; try { await st.weather({ grid: (await air(5)).grid }); } catch (e) { fine = 0; } };
  return run;
})();
