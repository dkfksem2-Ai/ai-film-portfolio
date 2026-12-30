W4.modules["reality"] = (() => {
'use strict';


const el = id => document.getElementById(id);
const scripts = new Map();
let reveal;
let installed = false;

function classic(name) {
  if (scripts.has(name)) return scripts.get(name);
  const ready = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL(name, document.baseURI).href;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      scripts.delete(name);
      reject(Error(name));
    };
    document.head.append(script);
  });
  scripts.set(name, ready);
  return ready;
}

async function prepare(material, pixels) {
  if (installed) return;
  await classic("./walk-pages-v1.js");
  await classic("./walk-pages-v2.js");

  if (pages.E.length !== 5) throw Error("현실 자료 수 " + pages.E.length);
  const buttons = document.createDocumentFragment();
  pages.E.forEach(([name], index) => {
    const button = document.createElement("button");
    button.type = "button";
    const number311 = document.createElement("kbd");
    number311.textContent = String(index + 1);
    const text311 = document.createElement("span");
    text311.textContent = name;
    button.append(number311,text311);
    button.setAttribute("aria-label", `${name} ${index + 1}`);
    button.setAttribute("aria-keyshortcuts", String(index + 1));
    button.onclick = () => {
      if (el("panel").open) return;
      W4.enterViewer4(el("panel"));
      showPanel("E", index);
      el("heading").textContent = "현실 · " + name;
    };
    buttons.append(button);
  });

  const anchor = "#include <colorspace_fragment>";
  if (material.fragmentShader.split(anchor).length !== 2)
    throw Error("현실 후처리 삽입 위치");

  // walk-123.js의 realView123 원형 공개식.
  // col은 현재 디오라마의 기존 후처리 색이다.
  reveal = {value: 1};
  material.uniforms.realAmount = reveal;
  material.uniforms.realPixels = {value: pixels};
  material.fragmentShader =
    "uniform vec2 realPixels;\nuniform float realAmount;\n" +
    material.fragmentShader.replace(anchor, `
      if (realAmount < 1.) {
        vec2 p = gl_FragCoord.xy;
        vec2 lens=(p-.5*realPixels)/length(.5*realPixels);
        float r=length(lens);
        float front=realAmount*1.58-r;
        float cover=1.-smoothstep(.01,.31,front);
        float opacity=1.-smoothstep(.0,.17,realAmount);
        vec3 sceneRGB=gl_FragColor.rgb;
        vec3 veil=vec3(1.,.955,.816)*cover+vec3(.114,.152,.24)*cover*cover;
        vec3 col=sceneRGB+veil*(1.-sceneRGB);
        float flare=exp2(-95.*(front-.155)*(front-.155));
        col+=vec3(.59,.438,.257)*flare*(1.-.3*sceneRGB);
        col=mix(col,vec3(1.),opacity);
        gl_FragColor.rgb = col;
      }
      ${anchor}`);
  material.needsUpdate = true;
  const article = el("body");
  const cookieSelector = 'video[src="assets/team/cookie.mp4"]';
  const releaseCookie = video => {
    if (article.contains(video)) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(cookieSelector)) releaseCookie(node);
        node.querySelectorAll(cookieSelector).forEach(releaseCookie);
      }
    }
  }).observe(article, {childList: true});
  el("real-actions").replaceChildren(buttons);
  installed = true;
}

function handleKey(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing)
    return false;
  const nav = el("real-actions");
  const items = Array.from(nav.children);
  const index = items.indexOf(document.activeElement);
  const digit = /^[1-5]$/.test(e.key);
  const menuArrows = index >= 0 ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (digit) {
    e.preventDefault();
    if (!e.repeat) items[Number(e.key) - 1].click();
    return true;
  }
  if (!menuArrows || !["ArrowLeft","ArrowRight","ArrowUp"].includes(e.key))
    return false;

  e.preventDefault();
  if (e.repeat) return true;
  if (e.key === "ArrowUp") {
    items[Math.max(index, 0)].click();
  } else {
    const step = e.key === "ArrowRight" ? 1 : -1;
    const base = index >= 0 ? index : step > 0 ? -1 : 0;
    items[(base + step + items.length) % items.length].focus();
  }
  return true;
}

function animate(ms, reduced, paint) {
  const start = performance.now();
  return new Promise(resolve => {
    function frame() {
      if (reduced.matches) {
        resolve(false);
        return;
      }
      const t = Math.min(1, (performance.now() - start) / ms);
      paint(t);
      if (t === 1) resolve(true);
      else requestAnimationFrame(frame);
    }
    frame();
  });
}

function clearEffect() {
  if (reveal) reveal.value = 1;
  el("real-white").style.opacity = "0";
}

async function transition({
  T, camera, reduced, startPosition, startRotation, exit, switchToFront
}) {
  const body = document.body;
  const white = el("real-white");
  let showRing = !reduced.matches;
  try {
    if (showRing) {
      body.dataset.realStep = "advance";
      const turn = Math.atan2(Math.sin(-startRotation.y), Math.cos(-startRotation.y));
      showRing = await animate(1250, reduced, raw => {
        const t = raw * raw * (3 - 2 * raw);
        camera.position.lerpVectors(startPosition, exit, t);
        camera.rotation.set(startRotation.x * (1 - t),
                            startRotation.y + turn * t, 0, "YXZ");
        white.style.opacity = String(T.MathUtils.smoothstep(t, .25, 1));
      });
    }

    showRing = showRing && !reduced.matches;
    reveal.value = showRing ? 0 : 1;
    switchToFront();
    white.style.opacity = "0";

    if (showRing) {
      body.dataset.realStep = "hologram";
      await animate(1500, reduced, t => { reveal.value = t; });
    }
  } finally {
    clearEffect();
  }
}

const REAL267 = {"bytes":1553396,"groups":[{"set":"hero","mat":"white","color":[0.8,0.8,0.79],"power":0,"kind":"lit","count":364,"pos":[0,1092],"nor":[4368,1092],"lm":[5460,728],"pic":null,"index":[6916,1464]},{"set":"hero","mat":"led","color":[1.0,0.93,0.82],"power":9,"kind":"glow","count":48,"pos":[12772,144],"nor":[13348,144],"lm":[13492,96],"pic":null,"index":[13684,72]},{"set":"hero","mat":"dark","color":[0.035,0.036,0.04],"power":0,"kind":"lit","count":264,"pos":[13972,792],"nor":[17140,792],"lm":[17932,528],"pic":null,"index":[18988,684]},{"set":"hero","mat":"black","color":[0.012,0.012,0.014],"power":0,"kind":"lit","count":2757,"pos":[21724,8271],"nor":[54808,8271],"lm":[63080,5514],"pic":null,"index":[74108,9744]},{"set":"hero","mat":"label","color":[1,1,1],"power":2.2,"kind":"tex","count":8,"pos":[113084,24],"nor":[113180,24],"lm":[113204,16],"pic":[113236,16],"index":[113268,12]},{"set":"hero","mat":"purple","color":[0.42,0.2,1.0],"power":6,"kind":"glow","count":48,"pos":[113316,144],"nor":[113892,144],"lm":[114036,96],"pic":null,"index":[114228,72]},{"set":"hero","mat":"shell","color":[0.83,0.83,0.83],"power":0,"kind":"lit","count":3608,"pos":[114516,10824],"nor":[157812,10824],"lm":[168636,7216],"pic":null,"index":[183068,14832]},{"set":"hero","mat":"seam","color":[0.02,0.02,0.022],"power":0,"kind":"lit","count":160,"pos":[242396,480],"nor":[244316,480],"lm":[244796,320],"pic":null,"index":[245436,432]},{"set":"hero","mat":"face","color":[0.085,0.083,0.09],"power":0,"kind":"lit","count":1489,"pos":[247164,4467],"nor":[265032,4467],"lm":[269500,2978],"pic":null,"index":[275456,5352]},{"set":"hero","mat":"lens","color":[0.006,0.006,0.008],"power":0,"kind":"gloss","count":512,"pos":[296864,1536],"nor":[303008,1536],"lm":[304544,1024],"pic":null,"index":[306592,1452]},{"set":"hero","mat":"smoke","color":[0.1,0.105,0.11],"power":0,"kind":"gloss","count":225,"pos":[312400,675],"nor":[315100,675],"lm":[315776,450],"pic":null,"index":[316676,648]},{"set":"hero","mat":"iris","color":[0.05,0.09,0.16],"power":0,"kind":"gloss","count":174,"pos":[319268,522],"nor":[321356,522],"lm":[321880,348],"pic":null,"index":[322576,504]},{"set":"hero","mat":"strap","color":[0.78,0.78,0.78],"power":0,"kind":"lit","count":2016,"pos":[324592,6048],"nor":[348784,6048],"lm":[354832,4032],"pic":null,"index":[362896,2256]},{"set":"hero","mat":"seamg","color":[0.33,0.33,0.34],"power":0,"kind":"lit","count":222,"pos":[371920,666],"nor":[374584,666],"lm":[375252,444],"pic":null,"index":[376140,600]},{"set":"hall","mat":"floor","color":[0.055,0.057,0.062],"power":0,"kind":"lit","count":24,"pos":[378540,72],"nor":[378828,72],"lm":[378900,48],"pic":null,"index":[378996,36]},{"set":"hall","mat":"white","color":[0.8,0.8,0.79],"power":0,"kind":"lit","count":6208,"pos":[379140,18624],"nor":[453636,18624],"lm":[472260,12416],"pic":null,"index":[497092,21468]},{"set":"hall","mat":"black","color":[0.012,0.012,0.014],"power":0,"kind":"lit","count":5808,"pos":[582964,17424],"nor":[652660,17424],"lm":[670084,11616],"pic":null,"index":[693316,19692]},{"set":"hall","mat":"dark","color":[0.035,0.036,0.04],"power":0,"kind":"lit","count":4814,"pos":[772084,14442],"nor":[829852,14442],"lm":[844296,9628],"pic":null,"index":[863552,11400]},{"set":"hall","mat":"led","color":[1.0,0.93,0.82],"power":9,"kind":"glow","count":2304,"pos":[909152,6912],"nor":[936800,6912],"lm":[943712,4608],"pic":null,"index":[952928,5616]},{"set":"hall","mat":"cyan","color":[0.1,0.8,1.0],"power":7,"kind":"glow","count":744,"pos":[975392,2232],"nor":[984320,2232],"lm":[986552,1488],"pic":null,"index":[989528,1428]},{"set":"hall","mat":"grey","color":[0.3,0.31,0.33],"power":0,"kind":"lit","count":2066,"pos":[995240,6198],"nor":[1020032,6198],"lm":[1026232,4132],"pic":null,"index":[1034496,9756]},{"set":"hall","mat":"slat","color":[0.36,0.37,0.39],"power":0,"kind":"lit","count":1632,"pos":[1073520,4896],"nor":[1093104,4896],"lm":[1098000,3264],"pic":null,"index":[1104528,2448]},{"set":"hall","mat":"metal","color":[0.55,0.56,0.58],"power":0,"kind":"lit","count":3252,"pos":[1114320,9756],"nor":[1153344,9756],"lm":[1163100,6504],"pic":null,"index":[1176108,10752]},{"set":"hall","mat":"glass","color":[0.75,0.9,0.95],"power":0,"kind":"glass","count":24,"pos":[1219116,72],"nor":[1219404,72],"lm":[1219476,48],"pic":null,"index":[1219572,36]},{"set":"hall","mat":"screen","color":[1,1,1],"power":1.5,"kind":"tex","count":20,"pos":[1219716,60],"nor":[1219956,60],"lm":[1220016,40],"pic":[1220096,40],"index":[1220176,30]},{"set":"hall","mat":"warm","color":[0.78,0.7,0.6],"power":0,"kind":"lit","count":96,"pos":[1220296,288],"nor":[1221448,288],"lm":[1221736,192],"pic":null,"index":[1222120,144]},{"set":"hall","mat":"day","color":[0.86,0.94,1.0],"power":2.2,"kind":"glow","count":4,"pos":[1222696,12],"nor":[1222744,12],"lm":[1222756,8],"pic":null,"index":[1222772,6]},{"set":"hall","mat":"exit","color":[0.05,0.8,0.35],"power":2.4,"kind":"glow","count":24,"pos":[1222796,72],"nor":[1223084,72],"lm":[1223156,48],"pic":null,"index":[1223252,36]},{"set":"hall","mat":"mural","color":[1,1,1],"power":0.9,"kind":"tex","count":4,"pos":[1223396,12],"nor":[1223444,12],"lm":[1223456,8],"pic":[1223472,8],"index":[1223488,6]},{"set":"hall","mat":"seat","color":[0.27,0.27,0.29],"power":0,"kind":"lit","count":148,"pos":[1223512,444],"nor":[1225288,444],"lm":[1225732,296],"pic":null,"index":[1226324,564]},{"set":"hall","mat":"sign","color":[1,1,1],"power":0.8,"kind":"tex","count":4,"pos":[1228580,12],"nor":[1228628,12],"lm":[1228640,8],"pic":[1228656,8],"index":[1228672,6]},{"set":"hall","mat":"blue","color":[0.05,0.22,0.95],"power":1.5,"kind":"glow","count":2288,"pos":[1228696,6864],"nor":[1256152,6864],"lm":[1263016,4576],"pic":null,"index":[1272168,5928]},{"set":"hall","mat":"shell","color":[0.83,0.83,0.83],"power":0,"kind":"lit","count":2976,"pos":[1295880,8928],"nor":[1331592,8928],"lm":[1340520,5952],"pic":null,"index":[1352424,12600]},{"set":"hall","mat":"seam","color":[0.02,0.02,0.022],"power":0,"kind":"lit","count":516,"pos":[1402824,1548],"nor":[1409016,1548],"lm":[1410564,1032],"pic":null,"index":[1412628,1008]},{"set":"hall","mat":"face","color":[0.085,0.083,0.09],"power":0,"kind":"lit","count":1794,"pos":[1416660,5382],"nor":[1438188,5382],"lm":[1443572,3588],"pic":null,"index":[1450748,6048]},{"set":"hall","mat":"strap","color":[0.78,0.78,0.78],"power":0,"kind":"lit","count":3216,"pos":[1474940,9648],"nor":[1513532,9648],"lm":[1523180,6432],"pic":null,"index":[1536044,3888]},{"set":"hall","mat":"purple","color":[0.42,0.2,1.0],"power":6,"kind":"glow","count":72,"pos":[1551596,216],"nor":[1552460,216],"lm":[1552676,144],"pic":null,"index":[1552964,108]}],"origin":[60,0,-60],"light":{"hall":2.6433,"hero":2.4496}};
const standPower1222={value:.94},stillStand=matchMedia("(prefers-reduced-motion: reduce)");
async function installQuest285(T, world, hallGroup, info) {
  if (window.__quest285) return;
  const scene = world.scene;
  const ids = ["q3s", "q3"];
  const names = {q3s:"Meta Quest 3S", q3:"Meta Quest 3"};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const doc = document, body = doc.body;
  const ray = new T.Raycaster(), point = new T.Vector2();
  const origin = new T.Vector3(...info.origin);
  const centers = ids.map((id, i) => {
    const a = i ? -.24 : .24;
    return new T.Vector3(
      (i ? .44 : -.44)+Math.sin(a)*.087,
      1.108, .02+Math.cos(a)*.087
    ).add(origin);
  });
  const meshes = hallGroup.children.filter(o =>
    o.isMesh && o.name.startsWith("real267_hero_")
  );
  const distant = meshes.filter(m => /^real267_hero_(shell|seam|face|lens|smoke|iris|strap|seamg)$/.test(m.name));
  const closeModels = new T.Group();
  closeModels.name = "quest_near_1222";
  const stands = new T.Group();
  stands.name = "quest_plinths_1222";
  const displayPick = [];
  const product = new T.Scene();
  const cam = new T.PerspectiveCamera(32, 1, .005, 4);
  const pivot = new T.Group();
  product.add(pivot);
  product.background = new T.Color(0x10131B);
  const roots = {};
  let renderer, camera, canvas, baseRender;
  let ready = false, pending = null, failed = false;
  let active = false, selected = "q3s", nearby = null;
  let focus;
  let requested = null, snapshot = null, entered = false;
  let entryDistance = 0, nextCheck = 0, radius = .16;
  let yaw = 0, pitch = 0, zoom = 1, vx = 0, vy = 0;
  let start = 0, last = 0, intro = false, approach = false;
  let held = null, pinch = 0, previous = 0, serial = 0;
  const pointers = new Map();
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const now = () => performance.now();
  const style = doc.createElement("style");
  style.textContent = (location.protocol==="file:" ? "" : `
@font-face{font-family:QuestMono4;src:url('assets/team/fonts/JetBrainsMono-400.woff2') format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:QuestK4;src:url('assets/v4-final-1222/fonts5/ui-600.woff2') format('woff2');font-weight:600;font-display:swap}
`) + `
#qh285{
 --ice:#8ff9ee;--quiet:#b2c6db;--edge:clamp(26px,4.8vw,145px);--pad:clamp(20px,4.7vh,65px);
 --cut:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%);
 position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;
 padding:0;border:0;background:transparent;color:#f3faff;overflow:hidden;touch-action:none;
 font:600 16px/1.4 QuestK4,"Malgun Gothic",sans-serif;user-select:none;cursor:grab;isolation:isolate;
}
#qh285[data-model311=q3s]{--ice:#a2deff}
#qh285:active{cursor:grabbing}
#qh285::backdrop{background:none}
#qh285 *{box-sizing:border-box}
#qh285 :is(p,h2,dl,dd,dt){margin:0;padding:0}
#qh285 svg{display:block;width:1.45em;height:1.45em;flex:none}
#qh285 button{
 all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;position:relative;justify-content:center;align-items:center;gap:.7em;
 color:#dbebf8;transition:color .18s,background .18s,transform .18s;min-height:44px;
}
#qh285:not([data-nav4]) button:focus-visible{outline:none}
#qh285 button:focus-visible{outline:2px solid var(--ice);outline-offset:-4px}
#qh285 button:active{transform:scale(.96)}
#qh285 .mono4{font:400 clamp(12px,.86vw,17px)/1.1 QuestMono4,monospace;letter-spacing:.115em;text-transform:uppercase}
#qh285 .qbar4{position:absolute;display:flex;gap:1.25em;align-items:center;top:max(env(safe-area-inset-top),var(--pad));left:var(--edge);right:var(--edge);color:#eaf5ff;z-index:4}
#qh285 .brand4{display:flex;align-items:center;gap:.72em;font-size:clamp(15px,1.1vw,21px)}
#qh285 .brand4 svg{width:1.9em;height:1.9em;color:var(--ice)}
#qh285 .track4 {height:1px;flex:1;background:linear-gradient(90deg,#d3edff62,#bce3ff19 75%,#d3edff5c)}
#qh285 .num4{color:var(--ice);white-space:nowrap}
#qh285 .num4 i{color:#b1c7dc;font-style:normal;margin-left:.4em}
#qh285 button.close{padding:0 .35em 0 .55em;font-size:clamp(14px,1.03vw,20px);color:#f7fafc}
#qh285 .close svg{height:1.55em;width:1.55em;transition:transform .24s}
#qh285 button.close:hover svg{transform:rotate(90deg)}
#qh285 .close:hover,#qh285 .hint4:hover{color:var(--ice)}
#qh285 .copy4{position:absolute;left:calc(var(--edge) + 1vw);width:34vw;top:48.8%;transform:translateY(-50%);pointer-events:none;text-shadow:0 3px 25px #0003}
#qh285 .over4{display:flex;align-items:center;gap:13px;color:var(--ice);margin-bottom:clamp(16px,3.4vh,50px);letter-spacing:.19em}
#qh285 .over4::before{content:"";width:2.65em;height:2px;background:var(--ice);box-shadow:0 0 14px #63f3e891}
#qh285 .title{font:500 min(6.1vw,11.3vh)/1.1 QuestInter4,sans-serif;letter-spacing:-.065em;white-space:nowrap;overflow:visible;padding:.025em .18em .14em 0}
#qh285 .title span{display:block;font-size:.50em;letter-spacing:-.037em;margin-bottom:.075em}
#qh285 .title b{font:inherit;color:var(--ice);display:inline-block;padding:0 .15em .04em 0;letter-spacing:-.05em}
#qh285 .facts4{margin-top:clamp(21px,4.5vh,65px);width:min(100%,27vw,490px)}
#qh285 .facts4>div{border-top:1px solid #bbccdf36;display:flex;align-items:center;justify-content:space-between;padding:clamp(12px,1.95vh,30px) 0;gap:12px}
#qh285 dt{display:flex;gap:.67em;align-items:center;font:600 clamp(13px,1.02vw,21px)/1.1 QuestK4,"Malgun Gothic",sans-serif;letter-spacing:-.025em;color:var(--quiet)}
#qh285 dt svg{width:1.36em;height:1.36em;color:var(--ice)}
#qh285 dd{font:500 clamp(15px,1.29vw,28px)/1.18 QuestInter4,QuestK4,"Malgun Gothic",sans-serif;letter-spacing:-.025em;white-space:nowrap}
#qh285 .tray4{position:absolute;bottom:max(env(safe-area-inset-bottom),var(--pad));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:clamp(8px,1.05vw,24px);z-index:3}
#qh285 .models311{display:flex;gap:6px}
#qh285 .models311 button{font:500 clamp(15px,1.18vw,24px)/1 QuestInter4,sans-serif;letter-spacing:-.025em;color:#cad6e2;
  width:clamp(138px,11.8vw,248px);height:clamp(52px,6.8vh,85px);white-space:nowrap;clip-path:var(--cut);background:#b8d5f322}
#qh285 .models311 button::after{position:absolute;content:"";bottom:0;left:0;width:0;height:3px;background:var(--ice);transition:width .35s}
#qh285 .models311 button[aria-pressed=true]{color:#071629;background:var(--ice)}
#qh285 .models311 button svg{width:1.7em;height:1.16em}
#qh285 .models311 button:hover::after{width:100%}
#qh285 .models311 button[aria-pressed=true]:hover{background:#fff}
#qh285 :is(.prev,.next){width:clamp(46px,4vw,85px);height:56px;color:#ebf7ff}
#qh285 :is(.prev,.next) svg{width:clamp(34px,2.55vw,55px);height:auto}
#qh285 .prev:hover{color:var(--ice);transform:translateX(-5px)}
#qh285 .next:hover{color:var(--ice);transform:translateX(5px)}
#qh285 .how4{position:absolute;bottom:var(--pad);right:var(--edge);text-align:right;font-size:clamp(13px,.92vw,19px);z-index:5}
#qh285 .hint4{color:#d5e4f2;gap:.5em}
#qh285 .help{position:absolute;right:0;bottom:100%;padding:14px 19px;white-space:nowrap;background:#071321de;border-left:2px solid var(--ice);
 clip-path:var(--cut);transition:.28s;opacity:0;visibility:hidden;transform:translateY(8px);pointer-events:none}
#qh285 .help>div{display:flex;gap:1em;align-items:center;min-height:2.35em}
#qh285 .help svg{color:var(--ice)}
#qh285 .help .touch311{display:none}

#qh285 .bearing4{position:absolute;bottom:var(--pad);left:var(--edge);height:clamp(52px,6.8vh,85px);display:flex;align-items:center;gap:1.1em;color:#aec8da}
#qh285 .bearing4 svg{width:2.1em;height:2.1em;color:var(--ice)}
#qh285 .marks4{width:clamp(65px,6.2vw,142px);height:11px;background:repeating-linear-gradient(to right,#bcdfff94 0 1px,transparent 1px 9%);position:relative}
#qh285 .marks4::after{content:"";position:absolute;left:var(--dial,50%);top:-35%;height:170%;width:2px;background:var(--ice)}
#qh285 .library4{pointer-events:none}
@media(pointer:coarse){#qh285 .help .desktop311{display:none}#qh285 .help .touch311{display:flex}}
@media(max-aspect-ratio:11/10){
 #qh285{--edge:6vw;--pad:clamp(14px,3.6vh,35px)}
 #qh285 .copy4{position:absolute;inset:0;transform:none;width:auto}
 #qh285 .over4{display:none}
 #qh285 .title{position:absolute;left:var(--edge);top:13%;font-size:min(11.2vw,7.5vh)}
 #qh285 .title span{display:inline;font-size:inherit;letter-spacing:inherit}
 #qh285 .facts4{position:absolute;width:auto;left:var(--edge);right:var(--edge);bottom:17.8%;display:flex;justify-content:space-between;margin:0;border-top:1px solid #b6daff64}
 #qh285 .facts4>div{display:grid;gap:9px;border:none;padding:2vh 0 0}
 #qh285 dt{font-size:clamp(11px,2.95vw,16px)}
 #qh285 dd{font-size:clamp(13px,3.65vw,22px)}
 #qh285 dt svg,#qh285 .marks4,#qh285 .bearing4,#qh285 .close span{display:none}
 #qh285 .how4{bottom:calc(100% - var(--pad) - 44px);right:calc(var(--edge) + 48px)}
 #qh285 .help{top:100%;bottom:auto;right:-46px}
 #qh285 .hint4{font-size:0;width:44px}
 #qh285 .hint4 svg{width:21px;height:21px}
 #qh285 .qbar4{gap:.48em}
 #qh285 .qbar4 .close{width:44px;padding:0}
 #qh285 .num4{margin-right:45px}
 #qh285 .tray4{gap:2px;bottom:5.5%;width:100%;justify-content:center}
 #qh285 .models311 button{width:min(33vw,190px);height:clamp(44px,6vh,65px);font-size:clamp(13px,3.5vw,19px);gap:5px}
 #qh285 :is(.prev,.next){width:11.5vw}
}
@media(max-height:550px) and (min-aspect-ratio:11/10){
 #qh285{--pad:9px;--edge:3.7vw}
 #qh285 .title{font-size:min(5.8vw,10vh)}
 #qh285 .title span{display:inline;font-size:.7em}
 #qh285 .over4,#qh285 .bearing4,#qh285 dt svg{display:none}
 #qh285 .facts4{margin-top:12px;width:33vw}
 #qh285 .facts4>div{padding:6px 0}
 #qh285 .models311 button{height:44px}
 #qh285 dt{font-size:11px}#qh285 dd{font-size:14px}
 #qh285 button.hint4{font-size:0;width:44px}#qh285 button.hint4 svg{width:23px;height:23px}
}
@media(prefers-reduced-motion:reduce){#qh285 *{animation:none!important;transition:none!important}}
#qh285 .copy4.near4{opacity:0;visibility:hidden}
#qh285 .copy4.away4{opacity:0;transition:opacity .22s}
@keyframes qText4{0%{opacity:0;translate:0 12px}100%{opacity:1;translate:0 0}}
#qh285 .enter4 .title,#qh285 .enter4 .over4,#qh285 .enter4 .facts4>div{animation:qText4 .32s .09s both}
#qh285 .enter4 .title{animation-delay:.16s}
#qh285 .enter4 .facts4>div:nth-child(1){animation-delay:.23s}
#qh285 .enter4 .facts4>div:nth-child(2){animation-delay:.28s}
#qh285 .enter4 .facts4>div:nth-child(3){animation-delay:.33s}
#qh285 .help{font-size:clamp(12px,.88vw,17px)}
#qh285 .help>div{min-height:2em}
#qh285 .how4.helpOn4 .help{visibility:visible;opacity:1;transform:none}
#qh285 .close{filter:drop-shadow(0 1px 3px #001b)}
#qh285 .models311 button[aria-pressed=false]{background:#142947e6;box-shadow:inset 0 0 0 1px #80b5d04a}
#qh285 .tray4 :is(.prev,.next){filter:drop-shadow(0 0 6px #061232)}
#qh285 .qbar4 .close:focus:not(:focus-visible){outline:none}
@media(max-aspect-ratio:11/10){
  #qh285 .help{top:calc(100dvh - 27vh - var(--pad));right:-46px;transform:translateY(-100%)!important}
}
@media(max-height:550px) and (orientation:landscape){#qh285 .help{padding:6px 10px;font-size:11px}}

#qh285hint{
  position:fixed;z-index:2;left:50%;bottom:175px;
  transform:translateX(-50%);padding:9px 16px;
  border-radius:7px;border:1px solid #62cddd;
  background:#061625f5;color:#fff;pointer-events:none;text-align:center;
  font:500 15px/1.4 var(--font311);width:max-content;max-width:90vw
}
#qh285hint[hidden],#qh285:not([open]){display:none!important}
body.qh285open>*:not(#qh285):not(canvas):not(script):not(style){
  visibility:hidden!important
}
body.qh285open canvas{visibility:visible!important}
`;
  doc.head.append(style);
  const hint = doc.createElement("div");
  hint.id = "qh285hint";
  hint.hidden = true;
  hint.setAttribute("role", "status");
  hint.setAttribute("aria-live", "polite");
  const dlg = doc.createElement("dialog");
  dlg.id = "qh285";
  dlg.setAttribute("role", "dialog");
  dlg.setAttribute("aria-modal", "true");
  dlg.setAttribute("aria-labelledby", "qh285name");
  dlg.setAttribute("aria-describedby", "qh285help");
  const svg311 = (content,box="0 0 24 24") =>
    `<svg aria-hidden="true" viewBox="${box}" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
  const mouse311 = extra => svg311(
    '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v8M5 10h14"/>'+extra
  );
  const drag311 = mouse311(
    '<path fill="currentColor" stroke="none" d="M11 3Q6 4 6 9h5z"/>'
  );
  const wheel311 = mouse311(
    '<rect x="10.5" y="4" width="3" height="5" rx="1.5" fill="currentColor"/>'
  );
  const twice311 = mouse311(
    '<path d="M2 3 4 5M3 8H1M6 1l1 2"/>'
  );
  const hand311 = svg311(
    '<path d="M8 12V4a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v5q0 7-7 7h-1q-4 0-6-4l-3-5q-1-3 2-3z"/>'
  );
  const pinch311 = svg311(
    '<path d="M3 9V3h6M3 3l7 7m11 5v6h-6m6 0-7-7"/><circle cx="8" cy="16" r="2"/><circle cx="16" cy="8" r="2"/>'
  );
  const q3icon311 = svg311(
    '<rect x="6" y="5" width="5" height="16" rx="2.5"/>'+
    '<rect x="19" y="5" width="5" height="16" rx="2.5"/>'+
    '<rect x="32" y="5" width="5" height="16" rx="2.5"/>',
    "0 0 43 26"
  );
  const q3sicon311 = svg311(
    '<circle cx="6" cy="13" r="3"/><circle cx="14" cy="7" r="3"/>'+
    '<circle cx="14" cy="19" r="3"/><circle cx="37" cy="13" r="3"/>'+
    '<circle cx="29" cy="7" r="3"/><circle cx="29" cy="19" r="3"/>',
    "0 0 43 26"
  );

  dlg.innerHTML = `
<div class="qbar4">
 <div class="brand4">${svg311('<path d="M2 10Q2 6 6 6h12q4 0 4 4v5q0 4-4.5 3L13 16q-1-.5-2 0L6.5 18Q2 19 2 15zm4-1v3m6-3v3m6-3v3"/>')}기기 살펴보기</div>
 <div class="track4"></div><div class="mono4 num4"><span>01</span><i>/ 02</i></div>
 <button type="button" class="close" aria-label="닫기"><span>닫기</span>${svg311('<path d="m4 4 16 16m0-16L4 20"/>')}</button>
</div>
<section class="copy4">
 <p class="mono4 over4" lang="en">Mixed reality</p>
 <h2 class="title" id="qh285name" aria-live="polite" lang="en"></h2>
 <dl class="facts4">
  <div><dt>${svg311('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9V8h2m8 8h2v-1"/>')}한쪽 눈 해상도</dt><dd></dd></div>
  <div><dt>${svg311('<circle cx="10" cy="12" r="8"/><path d="M14 4a8 8 0 0 1 0 16M6 12a4 4 0 0 1 4-4"/>')}렌즈</dt><dd></dd></div>
  <div><dt>${svg311('<path d="m3 6 9 14 9-14M3 11q9-8 18 0m-1-4 1 4-4 .5M4 7l-1 4 4 .5"/>')}수평 시야각</dt><dd></dd></div>
 </dl>
</section>
<div class="mono4 bearing4">${svg311('<path d="M7 7a10 5 0 1 0 10 0M9 14l3 3-3 3M12 4v7"/>')}360° <span class="marks4"></span></div>
<nav class="tray4" aria-label="기종 선택">
 <button class="prev" type="button" aria-label="이전 기종">${svg311('<path d="M34 12H3m10-9L3 12l10 9"/>',"0 0 37 24")}</button>
 <div class="models311">
  <button type="button" data-model311="q3" aria-pressed="false">${q3icon311}<span>Quest 3</span></button>
  <button type="button" data-model311="q3s" aria-pressed="false">${q3sicon311}<span>Quest 3S</span></button>
 </div>
 <button class="next" type="button" aria-label="다음 기종">${svg311('<path d="M3 12h31m-10-9 10 9-10 9"/>',"0 0 37 24")}</button>
</nav>
<div class="how4">
 <button class="hint4" type="button" aria-controls="qh285help" aria-label="조작법">${wheel311}조작법</button>
 <div class="help" id="qh285help">
  <div class="desktop311">${drag311}끌어서 회전</div><div class="desktop311">${wheel311}휠로 확대·축소</div><div class="desktop311">${twice311}두 번 클릭해 초기화</div>
  <div class="touch311">${hand311}밀어서 회전</div><div class="touch311">${pinch311}두 손가락으로 확대·축소</div>
 </div>
</div>`;
  body.append(hint, dlg);
  const closeButton = dlg.querySelector(".close");
  const title = dlg.querySelector(".title");
  const modelButtons311 = [...dlg.querySelectorAll("[data-model311]")];
  for (const button of modelButtons311) {
    button.onclick = () => {
      if (active && desired4 !== button.dataset.model311)
        choose(button.dataset.model311,false);
    };
  }

  function message(s) {
    if (hint.textContent !== s) hint.textContent = s;
    hint.hidden = !s;
    if(s){
      const row=doc.getElementById("real-actions");
      if(row&&!row.hidden){
        const top=row.getBoundingClientRect().top;
        hint.style.bottom=Math.max(10,innerHeight-top+14)+"px";
      }
    }
  }

  function environment(r=renderer) {
    const w = 256, h = 128, a = new Uint8Array(w*h*4);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const u=x/w, v=y/h, i=(y*w+x)*4;
      const strip = (cx,cy,sx,sy) =>
        Math.exp(-((u-cx)**2/sx+(v-cy)**2/sy));
      const key = strip(.24,.70,.010,.023);
      const rim = strip(.76,.60,.003,.045);
      const floor = strip(.48,.17,.06,.014);
      const b = 12+37*v;
      a[i]   = Math.min(255,b+197*key+151*rim+42*floor);
      a[i+1] = Math.min(255,b+177*key+164*rim+42*floor);
      a[i+2] = Math.min(255,b+155*key+182*rim+46*floor);
      a[i+3] = 255;
    }
    const t = new T.DataTexture(a,w,h,T.RGBAFormat);
    t.mapping = T.EquirectangularReflectionMapping;
    t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    const pm = new T.PMREMGenerator(r);
    try {
      const target = pm.fromEquirectangular(t);
      product.environment = target.texture;
      product.userData.environmentTarget = target;
    } finally {
      t.dispose();
      pm.dispose();
    }
    const light = (color,power,x,y,z) => {
      const l = new T.DirectionalLight(color,power);
      l.position.set(x,y,z);
      product.add(l);
      return l;
    };
    light(0xfff1e2,3.58,-.53,.91,.67);
    lights241.rim=light(0x9ce8fa,3.12,.61,.42,-.81);
    lights241.floor=light(0xb4c5e9,.22,0,-3,1);
    lights241.fill=light(0xc8dfff,.44,.86,.16,.55);
    lights241.sky=new T.HemisphereLight(0xe5e8ff,0x483451,.31);
    product.add(lights241.sky);
  }

  // One lighting program for both sets of 14 surfaces. The hall is lightmapped,
  // so sample an analytic key, strip reflections and cool window around the stand.

  // Reuse the source model's 64-sided shells and six loops per module.
  // Set all depths in millimetres, measured from the curved injection-molded panel.
  function finishBinding4(g,geo,center,three){
    const pos=geo.attributes.position, name=g.mat;
    // qBinding4 = seam-following U,V, depth through pivot sleeve, part id.
    // Hundredths of a millimetre keep the extra channel at 8 bytes per vertex.
    const attr=new T.BufferAttribute(new Int16Array(pos.count*4),4);
    geo.setAttribute("binding4",attr);
    const tag=(i,u,v,d,zone)=>attr.setXYZW(i,Math.round(u*100),Math.round(v*100),Math.round(d*100),zone);
    const get=i=>[(pos.getX(i)+center[0])*1000,(pos.getY(i)+center[1])*1000,(pos.getZ(i)+center[2])*1000];
    const put=(i,x,y,z)=>pos.setXYZ(i,.001*x-center[0],.001*y-center[1],.001*z-center[2]);
    const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
    const sweep=z=>ease((-z-26)/65);
    const spine=z=>98.36-10.08*sweep(z);
    const pitch=z=>7-3.56*sweep(z);
    const ranges=[];
    if(name==="shell"){
      // One closed surface per side. Every bevel follows the same outline:
      // a continuous semicircle at the hinge, then a tapered, curved sleeve.
      // The terminal profile lies inside the textile hoop, not on its surface.
      const arms=[4224,5140], N=49;
      const ix=geo.index.array, kept=[];
      for(let j=0;j<ix.length;j+=3){
        if(!arms.some(b=>ix[j]>=b&&ix[j]<b+674))kept.push(ix[j],ix[j+1],ix[j+2]);
      }
      const stations=[28,33,38,43,48,53,58,63,68,73,78,82,85,87.6];
      const thickness=[0,.38,.65,.84,.94,.986,1];
      const inset=[0,.025,.145,.37,.71,1.14,1.72];
      for(const s of [-1,1]){
        const start=s<0?4224:5140;
        const id=(ring,k)=>start+ring*N+(k+N)%N;
        const tri=(a,b,c)=>s>0?kept.push(a,b,c):kept.push(a,c,b);
        for(let ring=0;ring<13;ring++){
          const h=Math.abs(ring-6),side=Math.sign(ring-6);
          for(let k=0;k<N;k++){
            const j=Math.min(k,N-k), upper=k<25?1:-1;
            const angle=Math.min(j,10)*Math.PI/20;
            const rail=j<=10?-24:-stations[j-11];
            const taper=ease((-rail-51)/37);
            const lip=ease((-rail-78)/9.6);
            const r=15.4-.55*taper-.96*lip-inset[h]*(1-.48*taper);
            const z=rail+r*Math.cos(angle);
            const d=side*thickness[h]*(2.24-.28*taper-.69*lip);
            const y=upper*r*Math.sin(angle);
            const i=id(ring,k);
            put(i,s*(spine(z)+d),pitch(z)+y,z);
            tag(i,z,y,side*thickness[h]*2.24,1);
            if(ring){
              const a=id(ring-1,k),b=id(ring-1,k+1),c=id(ring,k+1);
              tri(a,i,c);tri(a,c,b);
            }
          }
        }
        // Span the two faces across the width at each station so the long
        // faces bend with the centreline. No split cap or coincident triangles.
        for(const ring of [0,12]){
          const face=(a,b,c)=>ring?tri(a,c,b):tri(a,b,c);
          for(let j=0;j<24;j++){
            const a=id(ring,j),b=id(ring,j+1),c=id(ring,-j-1),d=id(ring,-j);
            face(a,b,c);
            if(j)face(a,c,d);
          }
        }
        // Unused slots must still sit inside the original mesh bounds.
        for(let i=start+13*N;i<start+674;i++)put(i,s*98.36,7,-24);

        // This was the exposed circular badge. Re-seat it against the
        // curved body as the inner disc, directly beneath the pivot collar.
        for(let i=start+674;i<start+916;i++){
          const [x,y,z]=get(i);
          put(i,s*(92.05+(Math.abs(x)-100.4)*5.39),7+(y-7)*1.145,-24+(z+24)*1.145);
          tag(i,0,0,0,5);
        }
        ranges.push([start,start+916]);
      }
      geo.setIndex(kept);
    }else if(name==="edge"){
      const b=three?1664:0;
      for(let i=b;i<b+580;i++){
        const [x,y,z]=get(i);
        put(i,Math.sign(x)*(95.4+(Math.abs(x)-95)*.27),y,z);
        tag(i,0,0,0,5);
      }
      ranges.push([b,b+580]);
    }else if(name==="metal"||name==="joint"||name==="port"){
      const b=name==="port"?1148:name==="joint"&&!three?964:0;
      // USB-C socket, gasket and aperture share the axis of the hinge.
      for(let i=b;i<b+226;i++){
        const [x,y,z]=get(i);
        put(i,x-(name==="joint"?.25:0),y+1,z+11);
      }
      if(name==="port"){
        // Route sound openings inboard, leaving the exterior weave intact.
        for(let j=0;j<b;j+=82){
          const ref=Math.abs(get(j+48)[0]), zRef=get(j+64)[2];
          for(let i=j;i<j+82;i++){
            const [x,y,z]=get(i);
            if(three&&j>=984){
              // Quest 3 only: a metal 3.5 mm socket on the opposite pivot.
              // Reuse two existing round profiles for the rim and the bore.
              const rim=j===984, scale=rim?4.08:2.12;
              put(i,(rim?100.84:101.08)+x-ref,7+(y-7)*scale,-24+(z-zRef)*scale);
              if(rim)tag(i,0,0,0,6);
              continue;
            }
            const x0=spine(z)-2.24;
            put(i,Math.sign(x)*(x0-.17-(Math.abs(x)-ref)),pitch(z)+y-7,z);
          }
        }
        ranges.push([0,b]);
      }
    }else if(name==="cloth"||name==="weave"){
      // Tuck the hoop and its two piping strips through the rear openings.
      // Both endpoints of the crown run inside the receiving band.
      const cloth=name==="cloth", join=cloth?1662:1332, end=cloth?2984:2392;
      for(let i=0;i<end;i++){
        let [x,y,z]=get(i);
        if(i<join){
          y=4+(y-4)*(1-.126*ease((z+95)/16));
        }else{
          const base=ease((64-y)/13)*ease((z+49)/21);
          x*=1-.044*base;
          z+=(three?-.52:.58)*base+1.54*ease((-y-7)/13);
        }
        put(i,x,y,z);
      }
      if(cloth){
        // Track physical length around each loop so the yarn neither jumps
        // at a projection switch nor stretches across the rear adjusters.
        for(const [base,count,zone] of [[0,81,2],[1662,64,3]]){
          let u=zone===2?-150:0, prev;
          for(let j=0;j<count;j++){
            const i=base+j*20,a=get(i),b=get(i+10),c=a.map((v,k)=>(v+b[k])*.5);
            if(prev)u+=Math.hypot(c[0]-prev[0],c[1]-prev[1],c[2]-prev[2]);
            prev=c;
            for(let k=0;k<20;k++){
              const p=get(i+k), diff=Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]);
              const v=k===5||k===15?0:(k>5&&k<15?-diff:diff);
              tag(i+k,u,v,0,zone);
            }
          }
        }
        for(let i=end;i<pos.count;i++){
          const [x,y]=get(i);
          tag(i,x,y,0,4);
        }
      }
      ranges.push([0,end]);
    }
    if(ranges.length){
      // Recompute only the affected normals. Preserve authored normals on
      // the visor, logo, lenses and controls, including the Quest 3 pockets.
      const old=geo.attributes.normal;
      geo.deleteAttribute('normal');
      geo.computeVertexNormals();
      const fresh=geo.attributes.normal;
      for(const [lo,hi] of ranges)for(let i=lo;i<hi;i++)
        old.setXYZ(i,fresh.getX(i),fresh.getY(i),fresh.getZ(i));
      geo.setAttribute("normal",old);
    }
  }
  function setPockets1222(g,geo,center) {
    const name=g.mat, pos=geo.attributes.position;
    if(!["edge","glass","black","optic","ring","pupil"].includes(name))return;
    const height=(x,y)=>{
      const rho=(Math.abs(x/90.71)**2.7+Math.abs(y/48.2275)**2.7)**(1/2.7);
      return 30+10*Math.sqrt(Math.max(0,1-rho*rho))-.4*x*x/94*(.5+Math.abs(x)/188);
    };
    const ring=(start,x0,radius,half,dz)=>{
      for(let i=0;i<64;i++){
        // Keep equal sampling across the two semicircles and the straight segments.
        const t=i/64*(2*Math.PI+4*10.60/8.54);
        const a=10.60/8.54,b=Math.PI;
        let x,y;
        if(t<a){x=radius;y=half*t/a;}
        else if(t<a+b){x=radius*Math.cos(t-a);y=half+radius*Math.sin(t-a);}
        else if(t<3*a+b){x=-radius;y=half*(1-(t-a-b)/a);}
        else if(t<3*a+2*b){x=radius*Math.cos(t-3*a);y=-half+radius*Math.sin(t-3*a);}
        else {x=radius;y=half*((t-3*a-2*b)/a-1);}
        x+=x0; y-=12;
        pos.setXYZ(start+i,x*.001-center[0],y*.001-center[1],
                    (height(x,y)+dz)*.001-center[2]);
      }
    };
    if(name==='edge'){
      const profile=[[8.27,-1.67],[8.27,-.60],[8.43,.56],[8.87,.91],[9.44,.79],[10.72,-.44]];
      for(let k=0;k<3;k++)profile.forEach(([r,d],j)=>
        ring(512+k*384+j*64,(k-1)*40.5,r,10.60,d));
      geo.deleteAttribute("normal");
      geo.computeVertexNormals();
      return;
    }
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i)+center[2];
      if(z<.014)continue;
      pos.setZ(i,pos.getZ(i)-.00281);
    }
    if(name==='glass'){
      [0,864,1248].forEach((offset,k)=>{
        [.0002,.31,.67,.87,.97,1].forEach((f,j)=>
          ring(offset+j*64,(k-1)*40.5,8.39*f,10.60*f,-1.21-.23*f*f));
      });
    }
  }

  // Use the same optical finish in the gallery and in the rotating inspector.
  const studioPulse1222={value:.94},studioFoot1222={value:-.063};
  function updateStudio1222(t){
    studioPulse1222.value=reduced.matches?.94:.94+.06*Math.sin(.00105*t);
  }
  const bounceCode1222=`
    uniform float qPulse1222;
    vec3 strip1222(float x){
      vec3 pink=vec3(1.,.012,.31), royal=vec3(.09,.14,1.), blue=vec3(.006,.91,.92);
      return mix(mix(pink,royal,smoothstep(-.91,.05,x)),blue,smoothstep(-.12,.87,x));
    }
  `;
  const softbox23=(()=>{
    const w=384,h=192,bytes=new Uint8Array(w*h*4);
    const ramp=x=>Math.min(1,Math.max(0,x));
    const rect=(x,y,a,b,feather)=>ramp(.5+(a-Math.abs(x))/feather)*ramp(.5+(b-Math.abs(y))/feather);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=(i+.5)/w*2-1,y=(j+.5)/h*2-1;
      const lit=rect(x+.118,y-.375+.09*x,.564,.061,.046);
      const kick=rect(x-.791,y-.14,.058,.48,.068);
      const p=(j*w+i)*4;
      bytes[p]=Math.round(255*lit);bytes[p+1]=Math.round(255*kick);
      bytes[p+2]=Math.round(255*rect(x+.12,y-.375+.09*x,.62,.135,.236));bytes[p+3]=255;
    }
    const t=new T.DataTexture(bytes,w,h);
    t.name="Quest two softboxes";t.magFilter=T.LinearFilter;
    t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    return {value:t};
  })();
  const surfaceCode1222=`
    varying vec4 qBinding4;
    uniform sampler2D qBox23;
    ${bounceCode1222}
    uniform float qRole,qModel,qFine;
    float bellQ(float v){return exp(-v*v);}
    float microQ(vec3 p){
      vec3 q=fract(p*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z)-.5;
    }
    vec3 finishQ(vec3 c,vec3 m,vec3 N,vec3 V,vec2 platform){
      vec3 R=reflect(-V,N);
      float face=clamp(dot(N,V),0.,1.);
      vec2 side=vec2(abs(m.x),m.y);
      bool three=qModel>.5;
      bool front=m.z>14.;
      float u=side.x-(side.x>20.25?40.5:0.);
      float v=m.y+12.;
      float pill=length(vec2(u,max(0.,abs(v)-10.60)));
      float width=max(.008,fwidth(pill));
      float aa=clamp(length(fwidth(m)),.006,1.);
      float fine=qFine*(1.-smoothstep(.11,.75,aa));
      if(qRole<1.5){
        // Shell cut-outs, the rolled lip's shadow and a narrow molded part line.
        if(three&&front&&pill<9.52)discard;
        if(three&&front)c*=1.-.39*bellQ(max(0.,pill-10.0)/1.78);
        float bow=.4*m.x*m.x/94.*(.5+side.x/188.);
        float z=m.z+bow-(three?30.:43.);
        if(qBinding4.w<.5&&z> -2.2&&z<3.55){
          float seam=1.-smoothstep(1.1,1.4+aa,abs(z-.38));
          c=mix(c,vec3(.008,.009,.012),seam*(three?.84:.98));
        }
        float grain=fine*microQ(floor(m*4.75));
        c*=vec3(1.035,.953,.905)*(1.+.048*grain);
        if(qBinding4.w>.5&&qBinding4.w<1.5)c*=.94;
      }
      if(qRole==2.&&m.z> -12.) c*=.125;
      if(qRole==3.&&front&&three&&pill<11.){
        float bevel=smoothstep(8.25,8.9,pill);
        c=mix(vec3(.014,.014,.018),c*vec3(1.17,1.065,1.025),bevel);
        c+=vec3(.19,.17,.15)*bellQ((pill-8.84)/.22)*(.4+.60*abs(N.y));
      }
      if(qRole==4.&&front){
        if(three){
          // The two outer camera modules each sit under a single smoked window.
          // Keep the centre depth window dark. Reflected cards move with the viewer.
          float cut=smoothstep(-1.45-aa,-.62+aa,v+.20*R.y);
          vec3 dark=vec3(.0045,.0055,.008);
          vec3 high=vec3(.056,.066,.076)*(.94-.14*v/19.);
          vec3 glass=mix(dark,high,cut);
          vec2 d=vec2(u,v-(v>0.?8.8:-8.8))/5.87;
          float r=length(d);
          if(side.x>20.25){
            float mask=1.-smoothstep(.95-aa*.12,1.0+aa*.12,r);
            float fresnel=pow(1.-face,3.);
            float metal=.57+.43*dot(normalize(d+vec2(.0001)),normalize(vec2(.48,.84)+R.xy*.24));
            vec3 lens=mix(vec3(.006,.008,.011),vec3(.042,.048,.058),cut);
            lens+=vec3(.018,.017,.017)*cut*metal*bellQ((r-.605)/.18);
            lens+=vec3(.066,.066,.073)*metal*bellQ((r-.72)/.088);
            lens*=1.-.53*bellQ((r-.881)/.114);
            lens+=vec3(.028,.035,.041)*bellQ((r-.278)/.056);
            vec2 h=d-vec2(.035+.21*R.x,.085+.08*R.y);
            lens+=vec3(.29,.33,.38)*bellQ(h.x/.042)*bellQ(h.y/.26);
            lens+=vec3(.074,.075,.084)*bellQ((h.x+.19)/.12)*bellQ((h.y+.27)/.07);
            glass=mix(glass,lens+fresnel*.018,mask);
          }else{
            glass*=1.-.24*bellQ(length(vec2(u,v-10.))/.59);
          }
          float reflected=bellQ((u-5.72+R.x*6.4)/1.75);
          glass+=vec3(.060,.053,.049)*reflected*smoothstep(.12,.50,R.x);
          c=glass*(1.-.65*smoothstep(7.77-width*.26,8.36+width*.26,pill));
        }else{
          // Three different faces: IR window, coated upper optic and recessed lower lens.
          vec2 a=side-vec2(46.5,3.5), b=side-vec2(46.5,-15.5);
          vec2 f=side-vec2(60.5,-6.);
          bool outer=length(f)<min(length(a),length(b));
          bool upper=length(a)<length(b);
          vec2 d=(outer?f:(upper?a:b))/7.7;
          float r=length(d);
          float edge=bellQ((r-.917)/.035)*max(0.,d.y-d.x);
          vec3 black=vec3(.007,.009,.011);
          if(outer){
            c=black+vec3(.021,.024,.027)*smoothstep(-.02,.21,d.y+.20*R.y);
          }else{
            float haze=bellQ((r-.44)/.20)*smoothstep(-.33,.77,-d.y+.1);
            c=upper?black+vec3(.008,.050,.096)*haze:vec3(.038,.041,.048);
            if(!upper)c=mix(black+vec3(.009,.017,.021)*haze,c,smoothstep(.49,.57,r));
            c+=vec3(.013,.026,.037)*bellQ((r-.34)/.043);
            c+=vec3(.048,.058,.060)*bellQ((r-.49)/.03)*max(0.,d.y-d.x);
            vec2 h=d-vec2(-.08+.14*R.x,.11+.14*R.y);
            c+=vec3(.14,.19,.23)*bellQ(h.x/.037)*bellQ(h.y/.159);
          }
          c*=1.-.64*smoothstep(.82,.99,r);
          c+=vec3(.063,.065,.075)*edge;
        }
      }
      // Reflection direction, finite card parallax, and the lens cover curvature.
      vec3 warm=vec3(1.,.912,.82),cool=vec3(.48,.84,1.);
      float grazing23=pow(1.-face,2.65);
      float high23=max(0.,dot(N,normalize(vec3(-.55,.76,.54))));
      float fill23=max(0.,dot(N,normalize(vec3(.80,.16,.43))));
      float rear23=max(0.,dot(N,normalize(vec3(.82,.68,-.54))));
      float height23=smoothstep(-46.,31.,m.y);
      float facing23=smoothstep(-.08,.53,R.z);
      vec2 cardUV23=vec2(.38*R.x+.0064*m.x,.28*R.y+.0104*m.y+.084+.043*R.x);
      vec3 key23=texture2D(qBox23,.5+.5*cardUV23).rgb*facing23;
      vec3 rim23=texture2D(qBox23,.5+.5*R.xy).rgb;
      if(qRole==4.&&front){
        float dx=u/8.,dy=v/18.;
        if(!three){
          vec2 nearest23=side-vec2(46.5,m.y> -6.?3.5:-15.5);
          vec2 outer23=side-vec2(60.5,-6.);
          vec2 disc23=length(nearest23)<length(outer23)?nearest23:outer23;
          dx=disc23.x/7.7;dy=disc23.y/7.7;
        }
        if(m.x<0.)dx=-dx;
        vec2 optic23=vec2(.58*dx+.23*R.x-.08,.96*dy+.27*R.y+.044*R.x);
        vec3 line23=texture2D(qBox23,.5+.5*optic23).rgb;
        float curve23=1.-smoothstep(.69,.99,abs(dx));
        c+=facing23*curve23*(vec3(.205,.231,.265)*line23.r+vec3(.037,.045,.058)*line23.b);
        c+=cool*(.048*grazing23+.13*line23.g*facing23);
      }else{
        if(qRole==1.){
          // The moulded front is very flat. Keep a soft penumbra over its lower third.
          float roll23=smoothstep(-34.,9.,m.y-8.2*N.x-4.2*m.x/95.);
          float level23=mix(.227,1.5,roll23)+.29*bellQ((m.y+10.)/15.);
          c*=level23*(.72+.55*high23+.075*fill23);
          c+=vec3(.011,.018,.033)*(1.-height23);
          float skin23=smoothstep(-.15,.34,N.z);
          c+=warm*skin23*(.68*key23.r+.14*key23.b);
          c+=cool*.066*rim23.g;
          c+=warm*.104*height23*high23;
        }
        if(qRole==1.||qRole==3.||qRole==5.){
          float crest23=smoothstep(.025,.56,N.y)*(.5+.5*height23);
          c+=grazing23*(warm*(.34+.83*crest23)+cool*(.17+1.12*rear23));
          c+=.34*cool*pow(rear23,4.)+.094*warm*rim23.r;
        }
        // Narrow bottom bounce follows the position above the real pedestal,
        // or the screen-aligned footing while the user rotates the headset.
        float bottom=exp2(-max(0.,platform.y)*7.8);
        float incidence=.26+.74*clamp(-N.y,0.,1.);
        float albedo=qRole==1.||qRole==5.?1.:.33;
        c+=strip1222(platform.x)*qPulse1222*bottom*incidence*albedo*.106;
      }
      // Seated hinges and textile binding for both the hall and closeup.
      // Apply the self-shadow after the lighting cards so the edge always reads.
      float part4=qBinding4.w;
      vec2 uv4=qBinding4.xy;
      if(part4>.5&&part4<4.5){
        float margin=15.-abs(uv4.y);
        float panel=1.;
        float contact=1.;
        if(part4<1.5){
          vec2 hinge=vec2(uv4.x+24.,uv4.y);
          margin=15.4-.55*smoothstep(51.,88.,-uv4.x)-length(vec2(max(0.,hinge.x),hinge.y));
          panel=smoothstep(1.2,2.06,qBinding4.z);
          contact*=.81+.19*smoothstep(-.4,1.96,qBinding4.z);
          contact*=1.-.29*bellQ((qBinding4.z-1.46)/.35);
          if((m.x<0.||three)&&qBinding4.z>1.5){
            float socket=length(vec2(max(abs(hinge.x)-(m.x<0.?3.12:0.),0.),hinge.y));
            margin=min(margin,socket-3.34);
            contact*=1.-.38*bellQ((socket-3.63)/(.26+.29*aa));
          }
        }else if(part4<2.5){
          contact*=1.-.25*bellQ((m.z+84.1)/2.18);
          contact*=1.-.35*bellQ((side.x-38.3)/7.34)*smoothstep(150.,172.,-m.z);
          contact*=1.-.27*bellQ((m.y+22.3)/9.1)*bellQ(m.x/15.);
        }else if(part4<3.5){
          margin=12.5-abs(uv4.y);
          contact*=1.-.45*bellQ((m.y-(three?49.:52.))/3.28)*smoothstep(-40.,-24.,m.z);
          contact*=1.-.33*bellQ((m.y+12.)/4.26);
        }else{
          margin=side.x>20.?min(2.42-abs(side.x-38.91),13.-abs(m.y+20.74)):
                              min(11.-side.x,5.5-abs(m.y+23.));
        }
        if(part4<1.5){
          // Diffuse yarn replaces the plastic specular response on the sleeve.
          vec3 fibre=vec3(.86,.84,.805)*(.48+.34*high23+.15*fill23+.12*face);
          c=mix(c,fibre,.69);
          contact*=1.-.115*bellQ((uv4.x+83.)/1.12);
        }
        float bind=smoothstep(1.29,1.91+.37*aa,margin)*panel;
        float hem=bellQ((margin-1.19)/(.26+.24*aa));
        float edgeLight=bellQ((margin-.74)/(.23+.16*aa));
        c*=contact*(1.-.245*hem+.074*edgeLight);
        vec2 yarn=vec2(uv4.x*1.12,uv4.y*1.21+uv4.x*.42);
        vec2 footprint=fwidth(yarn);
        float amount=qFine*bind*(1.-smoothstep(.18,.56,max(footprint.x,footprint.y)));
        float u4=6.283185*yarn.x+.73*sin(3.141593*yarn.y);
        float v4=6.283185*yarn.y+.45*sin(u4);
        float warp=.5+.5*cos(u4),weft=.5+.5*cos(v4);
        float crossing=warp*weft;
        float pocket=(1.-warp)*(1.-weft);
        float strand=.173*crossing-.49*pocket+.18*sin(v4)*(.65+.35*warp);
        c*=1.+amount*(strand+fine*.082*microQ(floor(m*5.9)));
        c+=vec3(.065,.058,.05)*amount*(.4+.6*abs(R.y))*crossing;
        if(part4<2.5){
          // Keep the visible weft at grazing angles. Filter horizontal and
          // diagonal threads independently so one narrow axis cannot erase both.
          vec2 weave=vec2(uv4.x*.78+uv4.y*.25,uv4.y*.93+uv4.x*.081);
          vec2 pass=1.-smoothstep(vec2(.28),vec2(.52),fwidth(weave));
          float twill=sin(6.283185*weave.y)*pass.y;
          float loop=sin(6.283185*weave.x+1.28*twill)*pass.x;
          float weft5=.226*twill+.124*loop+.105*twill*loop;
          c*=1.+bind*(weft5+.108*microQ(floor(m*4.25))*pass.y);
        }
      }else if(part4>5.5){
        float jack=length(m.zy-vec2(-24.,7.));
        c=vec3(.52,.495,.46)*(.58+.69*face+.3*R.y);
        c*=.54+.46*smoothstep(1.64,2.26,jack);
      }else if(part4>4.5){
        // Thin mould parting line and the shaded undercut between both discs.
        c*=.58+.39*smoothstep(94.45,96.75,side.x);
        c*=1.-.49*bellQ((side.x-95.47)/(.16+.21*aa));
      }else if(qRole==1.){
        float gap=length(m.zy-vec2(-24.,7.))-13.58;
        c*=1.-.49*bellQ(max(gap,0.)/2.45)*smoothstep(87.,93.,side.x);
        float slot=length(vec2(max(0.,side.x-11.84),m.z+15.3));
        c*=1.-.56*bellQ(slot/2.27)*smoothstep(44.,49.,m.y);
      }
      return c;
    }`;
  function role1222(g,three){
    const mat=g.mat;
    return {
      qBox23:softbox23,qPulse1222:studioPulse1222,
      qRole:{value:mat==="shell"?1:mat==="joint"?2:mat==="edge"?3:
        /^(black|glass|optic|ring|pupil)$/.test(mat)?4:mat==="cloth"||mat==="weave"?5:6},
      qModel:{value:three?1:0},qFine:{value:innerWidth>700?1:0}
    };
  }
  function studioLens1222(mat,g,model,three){
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,role1222(g,three),{
        qBlend4:hero4.blend,qUnder4:hero4.under,qSize4:hero4.size,qSweep4:hero4.sweep,
        qFloor1222:studioFoot1222,
        qCenter:{value:new T.Vector3(...model.center)}
      });
      const varying='varying vec3 qMm,qWorld,qNormal;\n';
      s.vertexShader=varying+'attribute vec4 binding4; varying vec4 qBinding4; uniform vec3 qCenter;\n'+s.vertexShader.replace(
        '#include <begin_vertex>',`#include <begin_vertex>
        qMm=(position+qCenter)*1000.;
          qBinding4=binding4*vec4(.01,.01,.01,1.);
        qWorld=(modelMatrix*vec4(position,1.)).xyz;
        qNormal=mat3(modelMatrix)*normal;
        `);
      s.fragmentShader=varying+'uniform float qFloor1222,qBlend4,qSweep4; uniform vec2 qSize4; uniform sampler2D qUnder4;\n'+surfaceCode1222+'\n'+s.fragmentShader.replace(
        '#include <opaque_fragment>',`
        outgoingLight=finishQ(outgoingLight,qMm,normalize(qNormal)*(gl_FrontFacing?1.:-1.),normalize(cameraPosition-qWorld),
          vec2(qWorld.x/.104,(qWorld.y-qFloor1222)/.1));
        if(qSweep4>0.&&qSweep4<1.){
          float diagonal=qWorld.x-.32*qWorld.y-mix(-.18,.18,qSweep4);
          outgoingLight+=vec3(.33,.55,.67)*bellQ(diagonal/.024)*sin(3.14159*qSweep4);
        }
        if(qBlend4<1.) outgoingLight=mix(texture2D(qUnder4,gl_FragCoord.xy/qSize4).rgb,outgoingLight,qBlend4);
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey=()=>'studio-quest-1223-binding4';
  }
  function museumMaterial(g, center, isThree) {
    return new T.ShaderMaterial({
      side:T.DoubleSide,
      uniforms:{
        ...role1222(g,isThree),
        tint:{value:new T.Color(g.color)},
        rough:{value:g.roughness},
        metal:{value:g.metalness},
        shell:{value:g.mat==="shell" ? 1 : 0},
        textile:{value:/^(weave|cloth|foam)$/.test(g.mat) ? 1 : 0},
        model3:{value:isThree ? 1 : 0},
        center:{value:new T.Vector3(...center)}
      },
      vertexShader:`
        attribute vec4 binding4; varying vec4 qBinding4;
        uniform vec3 center;
        varying vec3 n, p, mm;
        void main() {
          vec4 pos = modelMatrix * vec4(position,1.);
          p = pos.xyz;
          mm = (position+center)*1000.;
          qBinding4=binding4*vec4(.01,.01,.01,1.);
          n = mat3(modelMatrix) * normal;
          gl_Position = projectionMatrix * viewMatrix * pos;
        }`,
      fragmentShader:`
        ${surfaceCode1222}
        uniform vec3 tint;
        uniform float rough, metal, shell, textile, model3;
        varying vec3 n, p, mm;
        float square(float x){return x*x;}
        float spot(vec2 uv) {return exp(-dot(uv,uv));}
        void main(){
          vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
          vec3 V=normalize(cameraPosition-p);
          float grazing=pow(1.-clamp(dot(N,V),0.,1.),4.);
          vec3 R=reflect(-V,N);
          vec2 q=vec2(abs(mm.x),mm.y);
          float dist;
          if (model3>.5) {
            float u=q.x-(q.x>20.25?40.5:0.);
            float v=q.y+12.;
            dist=length(vec2(u,max(0.,abs(v)-10.60)))-10.13;

          } else {
            vec2 inner=vec2(q.x-46.5,abs(q.y+6.)-9.5);
            vec2 outer=q-vec2(60.5,-6.);
            dist=min(length(inner),length(outer))-7.7;
          }
          float front=smoothstep(10.,27.,mm.z);
          float occlusion=1.-.25*shell*front*exp(-.72*max(0.,dist));
          occlusion*=mix(.44,1.,smoothstep(1.026,1.071,p.y));
          float key=max(0.,dot(N,normalize(vec3(-.53,.91,.67))));
          float fill=max(0.,dot(N,normalize(vec3(.86,.16,.55))));
          float back=max(0.,dot(N,normalize(vec3(.61,.42,-.81))));
          vec3 E=vec3(.045,.049,.061)+max(0.,N.y)*vec3(.083,.090,.104)
                +key*vec3(1.32,1.245,1.15)+fill*vec3(.133,.17,.216)
                +back*vec3(.46,.78,.89);
          E+=pow(back,4.)*vec3(.114,.18,.23);
          float blur=rough*rough;
          float box=spot(vec2((R.x+.58)/(.19+blur), (R.y-.6)/(.36+blur)))*max(0.,R.z);
          float rail=spot(vec2((R.y-.87)/(.035+blur*.8), R.x/.77));
          float rim=spot(vec2((R.x-.82)/(.08+blur), (R.y-.23)/.63));
          vec3 refl=vec3(1.,.95,.89)*box*2.2+vec3(.86,.95,1.)*(3.*rail+rim*1.7)
                   +vec3(.18,.24,.34)*(.5+.5*R.y);
          vec3 f0=mix(vec3(.036),tint,metal);
          vec3 radiance=tint*E*(1.-.7*metal)+
            refl*(f0+grazing*(1.-f0)*.45)*(1.-.85*rough);
          if (textile>.5&&qRole!=5.) {
            float attenuation=1.-smoothstep(.12,.6,length(fwidth(mm)));
            radiance*=1.+attenuation*.095*sin(9.*(mm.x+mm.z))*cos(13.*mm.y);
            radiance+=grazing*.032;
          }
          float axis1222=(p.x-60.+(model3>.5?-.44:.44))/.16;
          radiance=finishQ(radiance,mm,N,V,vec2(axis1222,(p.y-1.0272)/.15));
          gl_FragColor=vec4(radiance*occlusion,1.);
        }`
    });
  }

  function caseMaterial(table) {
    return new T.ShaderMaterial({
      uniforms:{table:{value:table?1:0},standPower:standPower1222},
      vertexShader:`
        varying vec3 n, p;
        varying float signX;
        varying vec3 caseWorld;
        void main(){
          caseWorld=(modelMatrix*vec4(position,1.)).xyz;
          signX=sign(modelMatrix[3].x-60.);
          n=normal;
          p=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float table, standPower;
        varying vec3 n, p;
        varying float signX;
        varying vec3 caseWorld;
        float ellipse(vec2 uv) {return exp(-dot(uv,uv));}
        vec3 standSpectrum(float x){
          vec3 a=vec3(1.,.012,.31),b=vec3(.09,.14,1.),c=vec3(.006,.91,.92);
          return mix(mix(a,b,smoothstep(-.184,.023,x)),c,smoothstep(-.02,.181,x));
        }
        float bevelDistance(vec2 q){
          vec2 d=abs(q)-vec2(.173,.187);
          return length(max(vec2(0.),d))+min(0.,max(d.x,d.y))-.025;
        }
        // Rough lacquer. Trace the reflected eye vector in the visor's local
        // axes. A vertically compressed lobe fits the narrow exposed front lip.
        mat2 questAxis23(float s){
          return mat2(.971338,-s*.237703,s*.237703,.971338);
        }
        float softBox23(vec2 pos,vec2 halfSize,float radius,float penumbra){
          vec2 b=abs(pos)-halfSize+radius;
          float sd=length(max(b,vec2(0.)))+min(0.,max(b.x,b.y))-radius;
          return 1.-smoothstep(-penumbra,penumbra,sd);
        }
        vec4 headsetGlint(vec2 at,vec3 ray,float side){
          mat2 axis=questAxis23(side);
          vec2 u=axis*(at-vec2(0.,.020));
          vec2 r=axis*ray.xz;
          float slope=max(.04,ray.y);
          float facing=smoothstep(.12,.79,-r.y);
          // The front is gently bowed. The sensor groups sit in the same
          // 1.5x model space as the display, at x=0, +/-63 or +/-70 mm.
          float faceZ=(side>0.?.119:.133)-1.04*u.x*u.x;
          float t=(u.y-faceZ)/max(.12,-r.y);
          float yf=t*(1.03+.74*slope);
          float xf=u.x+t*r.x;
          float pen=.011+.12*max(t,0.);
          float front=softBox23(vec2(xf,yf-.078),vec2(.138,.076),.061,pen*1.24);
          front*=facing*smoothstep(-.007,.019,t);
          vec2 a=vec2(abs(xf),yf);
          float holes=0.;
          if(side>0.){
            holes=softBox23(vec2(min(a.x,abs(a.x-.064)),yf-.062),vec2(.013,.034),.013,pen);
          }else{
            holes=softBox23(a-vec2(.070,.067),vec2(.014,.025),.014,pen);
            holes=max(holes,softBox23(a-vec2(.091,.067),vec2(.012),.012,pen));
          }
          float roll=1.-smoothstep(.089,.144,abs(xf));
          float softlight=ellipse(vec2((yf-.104+.102*xf)/.013,(xf+.016)/.11));
          vec3 tint=mix(vec3(.33,.34,.39),vec3(.95,.88,.80),
                        smoothstep(.015,.107,yf))*(.65+.35*roll);
          tint=mix(tint,vec3(.015,.022,.032),.955*holes)+softlight*.27;
          // Continue around the cheeks and rear strap when the eye turns.
          float dt=max(0.,dot(vec2(0.,.049)-u,r)/max(.03,dot(r,r)));
          vec2 v=u+r*dt;
          float rim=softBox23(v-vec2(0.,.049),vec2(.145,.085),.049,.024);
          rim*=smoothstep(.005,.048,dt)*(1.-smoothstep(.115,.29,dt))*
               (1.-smoothstep(.107,.174,dt*slope));
          float back=ellipse(vec2(v.x/.112,(v.y+.14)/.053));
          float edge=clamp(.54*rim+.32*back,0.,.74)*(1.-facing);
          float sheen=.308+.297*pow(1.-clamp(slope,0.,1.),2.);
          vec3 reflection=mix(vec3(.382,.397,.463),tint,front);
          return vec4(reflection,sheen*max(edge,front*(1.-smoothstep(.065,.14,t))));
        }
        void main() {
          vec3 N=normalize(n);
          float upward=max(0.,N.y);
          float exposure=.27+.28*max(0.,N.z)+.57*upward+.31*max(0.,-N.x);
          float light=exposure*(.70+.38*ellipse((p.xz+vec2(.12,.03))/vec2(.54,.37)));
          float rim=pow(max(0.,dot(N,normalize(vec3(-.18,.8,.59)))),14.);
          vec3 c;
          if(table>.5){
            // Footprint AO under each plinth with a longer lobe away from the key.
            vec2 d=vec2(abs(p.x)-.44,p.z-.008);
            vec2 closest=max(abs(d)-vec2(.19,.204),vec2(0.));
            float ao=1.-upward*(.58*ellipse(closest/.025)+.33*ellipse((closest-.01)/.081));
            c=(vec3(.074,.087,.108)*light+vec3(.014)*rim)*ao;
          } else {
            float ao=1.;
            vec2 d=p.xz-vec2(0.,.010);
            if (upward>.1) {
              // Map into the headset's own axis for the two cheek pads and rear band.
              d=mat2(.971338,-signX*.237703,signX*.237703,.971338)*(d-vec2(0.,.010));
              vec2 pad=vec2(abs(d.x)-.056,d.y-.049);
              ao=1.-.63*ellipse((d-vec2(.005,.052))/vec2(.137,.116))
                   -.34*ellipse(pad/vec2(.047,.071))
                   -.41*ellipse((d+vec2(0.,.16))/vec2(.096,.043));
            }
            vec3 face=mix(vec3(.027,.033,.043),vec3(.128,.145,.17),upward);
            c=face*light*max(.065,ao)+.15*rim;
            c+=vec3(.019,.024,.033)*smoothstep(.9,1.,N.z)*smoothstep(.855,1.025,p.y);
            c*=.43+.57*smoothstep(.85,.871,p.y);
          }
          vec3 eye=normalize(cameraPosition-caseWorld);
          vec3 reflected=reflect(-eye,N);
          float chamfer=4.*upward*(1.-upward);
          float grazing=pow(1.-clamp(dot(eye,N),0.,1.),3.);
          float polish=ellipse(vec2((reflected.x+.19)/.44,(reflected.z+.15)/.90));
          float band=ellipse(vec2((reflected.y-.57)/.092,(reflected.x+.20)/.74));
          float rake=ellipse(vec2((reflected.x-.28)/.21,reflected.y/.66));
          float grain=fract(sin(dot(floor(p.xz*1140.),vec2(12.98,78.23)))*4375.4);
          c*=1.+.027*(grain-.5)*upward*(1.-smoothstep(.0004,.002,length(fwidth(p))));
          c+=vec3(.071,.079,.089)*upward*(.4+grazing)*(polish+.32*band);
          c+=vec3(.012,.013,.016)*(1.-upward)*rake;
          c+=vec3(.10,.099,.091)*chamfer*(.53+1.5*band+.29*grazing);
          // The overhead key is in front of the products, to camera left.
          vec3 lampStand=vec3(-.55,.76,.54);
          float keyLift=max(0.,dot(N,normalize(lampStand)));
          float strip=ellipse(vec2((reflected.x+.21)/.68,(reflected.y-.45)/.10));
          c*=.83+.29*keyLift;
          if(table<.5){
            // 7.6 mm diffuser inset. Filter its width in object space so
            // the lit seam persists on small screens and around the bevel.
            float h=abs(p.y-.871);
            float px=clamp(fwidth(p.y),.00019,.012);
            float edge=1.-smoothstep(.0038-.48*px,.0038+.48*px,h);
            float jacket=exp2(-h*54.)*.130+exp2(-h*142.)*.41;
            vec3 spectrum=standSpectrum(p.x);
            c+=standPower*(spectrum*(jacket+edge*1.73)+vec3(.102)*edge);
            if(upward>.10 && p.y>1.013){
              mat2 axis=questAxis23(signX);
              vec2 local=axis*(p.xz-vec2(0.,.020));
              // A hard contact footprint under the two pads, softening
              // towards the rear right, away from the front-left softbox.
              vec2 cast23=axis*(p.xz-vec2(.089,-.049));
              float shade=softBox23(cast23-vec2(.0,.056),vec2(.155,.106),.074,.048);
              float pad=softBox23(local-vec2(0.,.066),vec2(.124,.074),.051,.021);
              float bandAO=ellipse((local+vec2(.0,.156))/vec2(.104,.039));
              float contact=max(pad,bandAO);
              float aoTop=(1.-.60*shade)*(1.-.845*contact);
              c*=mix(1.,aoTop,upward);
              c+=upward*aoTop*(vec3(.048,.046,.042)*strip+
                    vec3(.033,.030,.025)*ellipse((p.xz-vec2(-.139,.165))/vec2(.075,.184)));
              vec4 shell=headsetGlint(p.xz,reflected,signX);
              c=mix(c,shell.rgb,shell.a*upward*upward*(1.-.62*contact));
            }
          }else{
            if(upward>.05 && p.y>.824){
              vec2 q=vec2(p.x-sign(p.x)*.44,p.z-.008);
              float sd=bevelDistance(q);
              float gap=max(0.,sd);
              float blob=1.-smoothstep(-.047,.075,
                                    bevelDistance(q-vec2(.132,-.106)));
              float umbra=1.-smoothstep(-.018,.042,
                                    bevelDistance(q-vec2(.065,-.052)));
              float occult=(1.-.61*blob)*(1.-.51*umbra)*(1.-.84*exp2(-gap*62.));
              c*=mix(1.,occult,upward);
              // The illuminated seam is 21 mm above the slab. Two components:
              // diffuse radial spill and the grazing reflection, tied to view.
              vec2 mirrorAt=q+reflected.xz*(.021/max(.10,reflected.y));
              float led=exp2(-abs(bevelDistance(mirrorAt))*44.);
              float bloom=.42*exp2(-gap*38.)+.109*exp2(-gap*11.);
              // Contributions from both sources feather together at the midpoint.
              vec2 farQ=q+vec2(.88*sign(p.x),0.);
              float spillOther=.109*exp2(-max(0.,bevelDistance(farQ))*11.);
              vec3 radiant=standSpectrum(q.x)*bloom+standSpectrum(farQ.x)*spillOther;
              c+=standPower*upward*(radiant*.81+
                    standSpectrum(mirrorAt.x)*led*(.127+.25*grazing));
              // Satin reflection of the two overhead light cards.
              float axis=reflected.x-.013*reflected.z;
              float glimmer=ellipse(vec2((axis+.156)/.072,(reflected.y-.425)/.26));
              glimmer+=.84*ellipse(vec2((axis-.185)/.047,(reflected.y-.35)/.31));
              float wide=ellipse(vec2(axis/.78,(reflected.y-.395)/.277));
              c+=upward*occult*(vec3(.113,.098,.087)*glimmer+vec3(.052,.043,.048)*wide);
              float horizon=ellipse(vec2((reflected.x+.25)/.34,(reflected.y-.385)/.074));
              c+=upward*occult*(vec3(.092,.079,.072)*horizon+
                  vec3(.025,.029,.033)*ellipse(vec2(q.x/.20,(q.y-.31)/.16)));
            }
            if(p.y<.31){
              float k=exp2(-max(0.,p.y-.080)*19.);
              c+=standPower*k*mix(vec3(.055,.036,.091),vec3(.017,.083,.093),
                    smoothstep(-1.15,1.15,p.x));
            }
          }
          gl_FragColor=vec4(c,1.);
        }`
    });
  }

  function caseGeometry() {
    // Rounded charcoal extrusion with a bevel and a shallow recessed foot.
    const rows=[
      [.180,.194,.850], [.180,.194,.858], [.196,.210,.861],
      [.198,.212,.864], [.198,.212,1.018], [.1977,.2117,1.0196],
      [.197,.211,1.0207], [.192,.206,1.0257], [.1908,.2048,1.0267],
      [.189,.203,1.0272], [.184,.198,1.0272]
    ];
    const pos=[], ix=[], count=36;
    for(let r=0;r<rows.length;r++) {
      const [w,h,y]=rows[r], radius=.025;
      for(let corner=0;corner<4;corner++) for(let j=0;j<=8;j++){
        const a=Math.PI*.5*(corner+j/8);
        const x=(corner===0 || corner===3 ? 1:-1)*(w-radius)+radius*Math.cos(a);
        const z=(corner<2 ? 1:-1)*(h-radius)+radius*Math.sin(a);
        const i=pos.length/3;
        pos.push(x,y,z+.008);
        if(r) {
          const k=r*count+(i+1)%count;
          ix.push(i-count,i,k, i-count,k,k-count);
        }
      }
    }
    const base=(rows.length-1)*count;
    for(let i=1;i<count-1;i++) ix.push(base,base+i+1,base+i);
    const geo=new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos,3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return geo;
  }

  function nameplate(id) {
    // A small flush inscription on the riser replaces the oversized acrylic board.
    const c=doc.createElement("canvas");
    c.width=1024;
    c.height=256;
    const pen=c.getContext("2d",{willReadFrequently:true});
    const suffix=id==="q3s"?"3S":"3";
    const white="#ebf0f5";
    pen.textBaseline="alphabetic";
    pen.fillStyle=white;
    const face='500 113px QuestInter4, Arial, sans-serif';
    const model='500 130px QuestInter4, Arial, sans-serif';
    pen.font=face;
    const textWidth=pen.measureText("Meta Quest").width;
    pen.font=model;
    const x=(1024-textWidth-pen.measureText(suffix).width-32)/2;
    pen.font=face;
    pen.fillText("Meta Quest",x,162);
    pen.font=model;
    pen.fillStyle="#ffffff";
    pen.fillText(suffix,x+textWidth+32,162);
    pen.fillStyle=id==="q3s"?"#bdabeb":"#80d6e5";
    pen.fillRect(453,213,118,7);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const mat=new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,fog:false
    });
    mat.color.setScalar(1.45);
    return new T.Mesh(new T.PlaneGeometry(.268,.067),mat);
  }

  function installDisplay(made, models) {
    const cases=caseGeometry(), charcoal=caseMaterial(false);
    const mirror=hallGroup.children.find(m=>m.isGroup && m.scale.y===-1);
    ids.forEach((id,i)=>{
      const anchor=new T.Group();
      anchor.name="quest_near_"+id;
      const center=models[id].center;
      const x=i ? .44 : -.44, a=i ? -.24 : .24;
      anchor.rotation.set(-.06,a,0,"YXZ");
      anchor.position.copy(centers[i]).sub(origin);
      if(i) anchor.position.y-=.003;
      anchor.scale.setScalar(1.5);
      for(const [j,m] of made[id].children.entries()){
        const g=models[id].groups[j];
        const mesh=new T.Mesh(m.geometry,museumMaterial(g,center,!!i));
        mesh.name="quest_near_"+id+"_"+g.mat;
        mesh.position.set(...center);
        anchor.add(mesh);
      }
      closeModels.add(anchor);
      const plinth=new T.Mesh(cases,charcoal);
      plinth.name="quest_case_"+id;
      plinth.position.x=x;
      const label=nameplate(id);
      label.name="quest_label_"+id;
      label.position.set(x,.944,.221);
      stands.add(plinth,label);
      // Simple hit volumes keep the 112k triangles out of pointer picking.
      const proxy=new T.Mesh(new T.BoxGeometry(.314,.211,.365),charcoal);
      proxy.rotation.y=a;
      proxy.position.set(x,1.122,.008);
      proxy.visible=false;
      proxy.userData.model=id;
      plinth.userData.model=id;
      displayPick.push(proxy,plinth);
    });
    for(const mesh of meshes){
      const kind=mesh.name.slice("real267_hero_".length);
      const reflection=mirror?.children.find(m=>m.geometry===mesh.geometry);
      if(kind==="dark"){
        // The dark stand bracket and the console's toe kick share one batch.
        const geo=mesh.geometry, p=geo.attributes.position, ix=geo.index.array;
        const toe=[];
        for(let n=0;n<ix.length;n+=3)
          if(p.getY(ix[n])<.1) toe.push(ix[n],ix[n+1],ix[n+2]);
        geo.setIndex(toe);
      } else if(["label","black","purple"].includes(kind)){
        mesh.visible=false;
        if(reflection) reflection.visible=false;
      } else if(kind==="white"){
        mesh.material=caseMaterial(true);
        if(reflection) reflection.material=mesh.material;
      } else if(kind==="led"){
        mesh.material.color.setRGB(.47,.52,.57);
      }
    }
    if(mirror) mirror.add(stands.clone());
    hallGroup.add(stands,closeModels,...displayPick.filter(m=>!m.visible));
    for(const m of distant) m.visible=false;
    hallGroup.updateMatrixWorld(true);
  }

  async function load() {
    if (ready) return true;
    if (pending) return pending;
    failed = false;
    pending = (async () => {
      const [bin,json] = await Promise.all([
        W4.bytes241("assets/real267/quest_hero.bin",false),
        W4.bytes241("assets/real267/quest_hero.json",false)
      ]);
      const data = JSON.parse(new TextDecoder().decode(json));
      if (data.version !== 285 || data.bytes !== bin.byteLength)
        throw Error("Quest 285 data");
      const take = (Type,at,n) => new Type(bin.buffer.slice(
        bin.byteOffset+at,bin.byteOffset+at+n*Type.BYTES_PER_ELEMENT
      ));
      const made = {};
      for (const id of ids) {
        const model = data.models[id], root = new T.Group();
        for (const g of model.groups) {
          const geo = new T.BufferGeometry();
          const q = take(Uint16Array,g.at,g.count*3);
          const p = new Float32Array(q.length);
          for (let i=0;i<q.length;i++)
            p[i] = g.origin[i%3]+q[i]*g.scale[i%3]-model.center[i%3];
          geo.setAttribute("position",new T.BufferAttribute(p,3));
          geo.setAttribute("normal",new T.BufferAttribute(
            take(Int8Array,g.at+g.count*6,g.count*3),3,true
          ));
          geo.setIndex(new T.BufferAttribute(
            take(Uint16Array,g.index,g.indices),1
          ));
          if(id==="q3")setPockets1222(g,geo,model.center);
          finishBinding4(g,geo,model.center,id==="q3");
          const mat = new T.MeshStandardMaterial({
            color:g.color,roughness:g.roughness,metalness:g.metalness,
            side:T.DoubleSide
          });
          studioLens1222(mat,g,model,id==="q3");
          const mesh = new T.Mesh(geo,mat);
          mesh.name = id+"_"+g.mat;
          root.add(mesh);
        }
        const box=new T.Box3().setFromObject(root);
        const center=box.getCenter(new T.Vector3());
        const samples=root.userData.samples=[];
        let r2=0;
        for(const m of root.children){
          m.position.sub(center);
          const a=m.geometry.attributes.position;
          const step=Math.ceil(a.count/800);
          for(let i=0;i<a.count;i++){
            const p=new T.Vector3().fromBufferAttribute(a,i).sub(center);
            r2=Math.max(r2,p.lengthSq());
            if(i%step===0) samples.push(p);
          }
        }
        root.userData.radius=Math.sqrt(r2);
        root.visible = false;
        made[id] = root;
      }
      installDisplay(made, data.models);
      for (const id of ids) {
        roots[id] = made[id];
        pivot.add(made[id]);
      }
      ready = true;
      return true;
    })().catch(error => {
      failed = true;
      console.error(error);
      message("모형을 불러오지 못했습니다 · 클릭해서 다시 시도");
      return false;
    }).finally(() => { pending = null; });
    return pending;
  }

  function real() {
    return body.dataset.state === "REAL" &&
      body.dataset.busy !== "1" && !doc.querySelector("dialog[open]:not(#qh285)");
  }

  function distance(i) {
    return camera.position.distanceTo(centers[i]);
  }

  function check(t) {
    if (!camera || active || t<nextCheck) return;
    nextCheck = t+90;
    if (!real()) {
      entered = false;
      nearby = null;
      requested = null;
      message("");
      return;
    }
    const a = distance(0), b = distance(1);
    const d = Math.min(a,b);
    if (!entered) {
      entered = true;
      entryDistance = d;
    }
    if (!ready && !pending && !failed && d<=3 &&
        (d<entryDistance-.025 || entryDistance>3)) void load();
    nearby = d<=3.2 ? ids[a<=b ? 0 : 1] : null;
    if (!nearby) {
      requested = null;
      message("");
    } else {
      const aiming311 = doc.getElementById("aim").classList.contains("hit311");
      message(requested && pending ? "불러오는 중" :
        failed ? "클릭해서 다시 시도" :
        aiming311 ? "" : "제품을 바라보고 클릭");
    }
  }

  function hit(e) {
    if (!camera || !real() || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    if (!e || doc.pointerLockElement === canvas) point.set(0,0);
    else point.set(
      (e.clientX-r.left)/r.width*2-1,
      1-(e.clientY-r.top)/r.height*2
    );
    camera.updateMatrixWorld();
    ray.setFromCamera(point,camera);
    ray.far = 3.2;
    if(ready){
      const first=ray.intersectObjects(displayPick,false)[0];
      return first ? first.object.userData.model : null;
    }
    const hits = ray.intersectObjects(meshes,false);
    for (const h of hits) {
      const p = h.point.clone().sub(origin);
      if (p.y<.848 || p.y>1.26) continue;
      for (let i=0;i<2;i++) {
        if (distance(i)>3.2) continue;
        const x = p.x-(i ? .44 : -.44);
        const z = p.z-.02, a = i ? -.24 : .24;
        const u = x*Math.cos(a)-z*Math.sin(a);
        const v = x*Math.sin(a)+z*Math.cos(a);
        if (Math.abs(u)<=.198 && v>=-.205 && v<=.165 &&
            (p.y>.861 || (Math.abs(u)<.096 && Math.abs(v)<.086)))
          return ids[i];
      }
    }
    return null;
  }

  window.addEventListener("keydown",e=>{if(active&&e.key==="Tab")dlg.dataset.nav4="keys";},true);
  dlg.addEventListener("pointerdown",()=>delete dlg.dataset.nav4,true);
  const how4=dlg.querySelector(".how4"),guide4=how4.querySelector("button");
  const marks4=dlg.querySelector(".marks4"),copy4=dlg.querySelector(".copy4");
  let helpTimer4, flight4=null,queued4=null,shown4="",desired4="",dial4=-1;
  let freeze4=null,backgroundOnly4=false;
  const hero4={blend:{value:1},under:{value:null},size:{value:new T.Vector2()},sweep:{value:-1}};
  const restYaw4=id=>(id==="q3"?-35:35)*Math.PI/180;
  const ease4=x=>x*x*(3-2*x);
  function help4(on){
    clearTimeout(helpTimer4);
    how4.classList.toggle("helpOn4",on);
    guide4.setAttribute("aria-expanded",String(on));
    if(on)helpTimer4=setTimeout(()=>help4(false),3800);
  }
  guide4.onclick=()=>help4(!how4.classList.contains("helpOn4"));
  function resetPose(){
    stopMotion();
    yaw=restYaw4(shown4);
    pitch=.105;
    zoom=1;
    last=now();
  }
  function show4(id,enter=true){
    shown4=selected=id;
    for(const k of ids)roots[k].visible=id===k;
    radius=roots[id].userData.radius;
    title.innerHTML=`<span>Meta</span> Quest <b>${id==="q3"?"3":"3S"}</b>`;
    dlg.querySelector(".num4 span").textContent=id==="q3"?"01":"02";
    const specs=id==="q3"?["2,064 × 2,208","팬케이크","110°"]:["1,832 × 1,920","프레넬","96°"];
    dlg.querySelectorAll("dd").forEach((el,i)=>el.textContent=specs[i]);
    title.setAttribute("aria-label",names[id]);
    dlg.dataset.model311=id;
    copy4.classList.remove("away4","enter4","near4");
    if(enter){
      for(const anim of copy4.getAnimations({subtree:true}))anim.cancel();
      copy4.classList.add("enter4");
    }
    yaw=restYaw4(id);pitch=.105;zoom=1;
  }
  function mark4(id){
    desired4=id;
    for(const b of modelButtons311)b.setAttribute("aria-pressed",String(b.dataset.model311===id));
  }
  function choose(id,open4,dir=id==="q3s"?1:-1){
    if(!open4&&id===desired4)return;
    mark4(id);
    if(!open4&&flight4){
      // While leaving the stage only the final request matters. While arriving,
      // finish the current turn before starting another one.
      if(flight4.out&&!flight4.changed){flight4.id=id;toneTo241=id==="q3"?1:0;}
      else queued4=id===shown4?null:{id,dir};
      return;
    }
    const slow=reduced.matches;
    toneFrom241=stage311.tone.value;
    toneTo241=id==="q3"?1:0;
    if(open4||slow)toneFrom241=toneTo241;
    start=last=toneStart241=now();
    vx=vy=0;
    intro=approach=!slow;
    if(open4){wave.time4.value=4;help4(true);}
    const out=!open4&&!slow?302:0;
    flight4={id,dir,slow,open4,out,changed:false,yaw,pitch,zoom,at:start,duration:slow?190:open4?895:970};
    if(out)copy4.classList.add("away4");
    else if(open4){show4(id);flight4.changed=true;}
  }
  function settle4(){
    flight4=null;intro=approach=false;
    if(freeze4){freeze4.dispose();freeze4=null;}
    wave.old4.value=null;wave.oldMix4.value=0;
    hero4.under.value=waveTarget.texture;
    hero4.blend.value=1;hero4.sweep.value=-1;
    if(queued4){
      const q=queued4;queued4=null;
      mark4(shown4);choose(q.id,false,q.dir);
    }
  }


  let questViewing=false;
  async function open(id,force=false) {
    if (id===3 || id==="3" || id==="quest3") id="q3";
    if (id==="3s" || id==="3S" || id==="quest3s") id="q3s";
    if (!ids.includes(id) || !renderer || !camera) return false;
    if (active) { choose(id,false); return true; }
    const token = ++serial;
    requested = id;
    message("불러오는 중");
    if (!await load() || token!==serial) return false;
    // Quest 크게 보기는 assets/quest-view/quest-view.js가 맡는다.
    const view5=window.QuestView;
    if (view5) {
      if (!force && (!real() || requested!==id || distance(ids.indexOf(id))>3.2)) {
        requested = null;
        return false;
      }
      const focus5=doc.activeElement;
      const shown=await view5.show(id,{
        keep:()=>token===serial,
        before:dialog=>{
          questViewing=true;requested=null;message("");
          W4.enterViewer4(dialog);
          window.__questWalk285?.reset();
        },
        onClose:()=>{
          questViewing=false;
          window.__questWalk285?.reset();
          doc.dispatchEvent(new Event("quest285closed"));
          if(focus5?.isConnected)focus5.focus({preventScroll:true});
          nextCheck=0;check(now());
        }
      });
      if (shown) return true;
      if (token!==serial) return false;
    }
    if (!product.environment) {
      environment();
      stage285();
    }
    if (!force && (!real() || requested!==id ||
        distance(ids.indexOf(id))>3.2)) {
      requested = null;
      return false;
    }
    focus = doc.activeElement;
    W4.enterViewer4(dlg);
    snapshot = {
      position:camera.position.clone(),
      quaternion:camera.quaternion.clone()
    };
    active = true;
    requested = null;
    window.__questWalk285?.reset();
    message("");
    choose(id,true);
    body.classList.add("qh285open");
    delete dlg.dataset.nav4;
    dlg.showModal();
    closeButton.focus({preventScroll:true});
    return true;
  }

  function restore() {
    if (!snapshot) return;
    camera.position.copy(snapshot.position);
    camera.quaternion.copy(snapshot.quaternion);
    camera.updateMatrixWorld();
  }

  function close() {
    ++serial;
    requested = null;
    if (!active) { message(""); return; }
    active = false;
    help4(false);stopMotion();
    backgroundOnly4=false;dlg.style.opacity="";pivot.visible=true;
    pointers.clear();
    held = null;
    pinch = vx = vy = 0;
    intro = approach = false;
    restore();
    snapshot = null;
    window.__questWalk285?.reset();
    if (dlg.open) dlg.close();
    body.classList.remove("qh285open");
    doc.dispatchEvent(new Event("quest285closed"));
    if (focus?.isConnected) focus.focus({preventScroll:true});
    nextCheck = 0;
    check(now());
  }

  function stopMotion() {
    queued4=null;
    if(flight4){
      if(shown4!==desired4)show4(desired4,false);
      copy4.classList.remove("away4","enter4");
      settle4();
    }
    intro = approach = false;
    vx = vy = 0;
  }

  function pose(y,p,z) {
    stopMotion();
    yaw = Number.isFinite(y) ? y : 0;
    pitch = clamp(Number.isFinite(p) ? p : 0,-Math.PI,Math.PI);
    zoom = clamp(Number.isFinite(z) ? z : 1,1,3);
  }

  const samplePoint=new T.Vector3();
  const homeRotation241=new T.Quaternion().setFromEuler(
    new T.Euler(.105,-.28,0,"YXZ")
  );
  const lights241={};
  const palette241={
    rim:[new T.Color(0xbadffa),new T.Color(0x93e8ed)],
    floor:[new T.Color(0xdabfff),new T.Color(0x9aceda)],
    fill:[new T.Color(0xc8dfff),new T.Color(0xbddbee)],
    sky:[new T.Color(0xe5e8ff),new T.Color(0xdcefff)],
    ground:[new T.Color(0x483451),new T.Color(0x20434a)]
  };
  let toneFrom241=0,toneTo241=0,toneStart241=0;
  let lightTone241=-1;
  const stage311={tone:{value:0}};
  function bounds241(root,rotation){
    const v=samplePoint;
    const invR=1/root.userData.radius;
    let l=Infinity,r=-Infinity,b=Infinity,u=-Infinity;
    for(const p of root.userData.samples){
      v.copy(p).applyQuaternion(rotation).multiplyScalar(invR);
      const k=6/(6-v.z);
      const x=v.x*k,y=v.y*k;
      l=Math.min(l,x);
      r=Math.max(r,x);
      b=Math.min(b,y);
      u=Math.max(u,y);
    }
    return {
      x:(l+r)*.5,
      y:(b+u)*.5,
      width:Math.max(.001,r-l),
      height:Math.max(.001,u-b)
    };
  }

  function updateLights241(tone){
    if(tone===lightTone241) return;
    lightTone241=tone;
    const mix=(out,pair)=>out.copy(pair[0]).lerp(pair[1],tone);
    mix(lights241.rim.color,palette241.rim);
    mix(lights241.floor.color,palette241.floor);
    mix(lights241.fill.color,palette241.fill);
    mix(lights241.sky.color,palette241.sky);
    mix(lights241.sky.groundColor,palette241.ground);
  }

  const waveScene=new T.Scene(), waveCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const waveTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false,generateMipmaps:false,type:T.HalfFloatType});
  const wave={old4:{value:null},oldMix4:{value:0},tone:stage311.tone,time4:{value:0},pulse4:{value:0},ratio4:{value:1},hall4:{value:null}};
  function stage285(){
    wave.hall4.value=new T.TextureLoader().load("data:image/jpeg;base64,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");
    const shader=new T.ShaderMaterial({
      depthWrite:false,depthTest:false,toneMapped:false,uniforms:wave,
      vertexShader:`varying vec2 xy;
      void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 xy;
      uniform sampler2D hall4,old4; uniform float oldMix4;
      uniform float time4,ratio4,tone,pulse4;
      float bell(float d){return exp2(-d*d);}
      vec3 silk(vec2 p,float t,vec3 a,vec3 b,float k){
        float w=sin(4.4*p.x+t)*.086+.040*sin(p.x*8.-t*.71);
        float f=p.y-w;
        float rad=.05+.12*(.5+.5*cos(3.1*p.x-t));
        float d=f/rad;
        float tr=sin(p.x*4.-t*.82);
        vec3 c=mix(a,b,.5+.5*tr);
        float fog=.26*bell(d*.55)+.38*bell((d+.55)*1.4);
        float body=.48*bell((d+.19)*4.)+.56*bell(d*15.);
        float fold=d-.32-.39*sin(p.x*5.+t*.43);
        float filament=.5*bell(17.*fold)+.25*bell(12.*(fold-.16));
        float stria=.10*bell(d)*(.5+.5*sin(32.*d+p.x*10.));
        return c*(fog+body+filament+stria)*(.55+.45*tr*tr)*k;
      }
      void main(){
        float t=time4*.38;
        vec2 p=xy;
        float ar=ratio4;
        float mid=ar<=1.1?.50:.66;
        float r=length((p-vec2(mid,.53))*vec2(ar,1.));
        float safe=smoothstep(.18,.61,r);
        vec3 ocean=mix(vec3(.16,.52,1.),vec3(.02,.74,.85),tone);
        vec3 ink=mix(vec3(.47,.28,.94),vec3(.17,.34,1.),tone);
        vec3 ice=vec3(.39,.95,.94);
        vec3 col=vec3(.019,.04,.096)+vec3(.055,.108,.176)*bell(r*1.83);
        vec2 h=vec2(p.x,p.y-.10-.49*pow(p.x,4.)-.065*pulse4);
        vec2 j=vec2(1.-p.x,1.-p.y-.055-.22*p.x*p.x-.11*pulse4);
        vec3 glint=silk(h,t,ink,ocean,1.)+.86*silk(j,t*.79,ocean,ice,.85);
        glint+=silk(vec2(p.x,h.y+.13+.06*sin(6.*p.x+t)),t*.54,ice,ink,.59);
        vec2 hall=(p-.5)*min(vec2(1.,1.77/ar),vec2(ar/1.77,1.))+.5;
        hall.y+=.019*sin(8.*p.x+2.*p.y+t);
        float band=bell((h.y-.15-.16*sin(t+3.*p.x)-pulse4*.4)*4.);
        vec3 real=texture2D(hall4,hall).rgb*vec3(.31,.55,.79);
        float mask=mix(.35,1.,smoothstep(.26,.64,p.x))+.2*smoothstep(.24,.45,abs(p.y-.5));
        col+=mask*(real*band*(.49+.38*sin(t)) + glint*(.12+.72*safe))*(1.+pulse4*.52);
        col*=1.-.46*smoothstep(.36,.53,abs(p.y-.5));
        vec3 radiance=pow(max(col,vec3(.001)),vec3(2.2));
        if(oldMix4>0.)radiance=mix(radiance,texture2D(old4,xy).rgb,oldMix4);
        gl_FragColor=vec4(radiance,1.);
      }`
    });
    waveScene.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
    // Include the plain upsample in compileAsync. Scene.background creates a late
    // WebGLBackground program on the first visible frame even after compilation.
    product.background=null;
    hero4.under.value=waveTarget.texture;
    const backing=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      depthWrite:false,depthTest:false,toneMapped:false,
      uniforms:{silk4:{value:waveTarget.texture}},
      vertexShader:shader.vertexShader,
      fragmentShader:"varying vec2 xy; uniform sampler2D silk4; void main(){gl_FragColor=texture2D(silk4,xy);}"
    }));
    backing.frustumCulled=false;backing.renderOrder=-100;
    product.add(backing);
  }

  function draw(){
    restore();
    const t=now(),dt=clamp((t-last)/1000,0,.05);
    last=t;
    const ar=(canvas.clientWidth||1)/(canvas.clientHeight||1),narrow=ar<=1.1;
    let shift4=0,factor4=1,pulse=0;
    hero4.sweep.value=-1;
    const target=renderer.getRenderTarget();
    hero4.size.value.set(target?.width||canvas.width,target?.height||canvas.height);
    if(flight4){
      const f=flight4, ms=Math.max(0,t-f.at), phase=clamp(ms/f.duration,0,1);
      const u=clamp((ms-f.out)/(f.duration-f.out),0,1);
      if(f.slow){
        if(!f.changed){
          // Only reduced-motion mode takes one snapshot. It is released at the end of the dissolve.
          freeze4=new T.WebGLRenderTarget(hero4.size.value.x,hero4.size.value.y,{type:T.HalfFloatType});
          renderer.setRenderTarget(freeze4);
          try{baseRender.call(renderer,product,cam);}finally{renderer.setRenderTarget(target);}
          show4(f.id);f.changed=true;
          wave.old4.value=hero4.under.value=freeze4.texture;
        }
        hero4.blend.value=ease4(u);
        wave.oldMix4.value=freeze4?1-hero4.blend.value:0;
      }else if(ms<f.out){
        const p=ms/f.out,q=p*p;
        yaw=f.yaw+f.dir*q*.93;
        pitch=f.pitch+.13*q;
        zoom=f.zoom+(1-f.zoom)*ease4(p);
        factor4=1-.31*q;
        shift4=f.dir*q*(narrow?.60:.38);
        hero4.blend.value=1-ease4(clamp((p-.18)/.82,0,1));
      }else{
        if(!f.changed){show4(f.id);f.changed=true;}
        const a=1-u,e=a*a*a*(1-1.62*u);
        yaw=restYaw4(shown4)-f.dir*(f.open4?1.36:1.6)*e;
        pitch=.105-.19*e;
        factor4=1-(f.open4?.43:.31)*e;
        shift4=-f.dir*e*(f.open4?.132:narrow?.56:.36);
        hero4.blend.value=ease4(clamp(u/.42,0,1));
        hero4.sweep.value=clamp((u-.38)/.61,0,1);
      }
      if(!f.slow)pulse=Math.sin(Math.PI*phase)**2;
      if(phase===1)settle4();
    }else if(!pointers.size){
      yaw+=vx*dt;
      pitch=clamp(pitch+vy*dt,-Math.PI,Math.PI);
      const decay=Math.exp(-5.8*dt);
      vx*=decay;vy*=decay;
    }
    pivot.rotation.set(pitch,yaw,0,"YXZ");
    const root=roots[selected],home=root.userData.home241 || (root.userData.home241=bounds241(root,homeRotation241));
    const current=bounds241(root,pivot.quaternion);
    const scale=Math.min((narrow?.39:.604)/home.height,(narrow?.89:.558)*ar/home.width)*zoom*factor4;
    const centerX=.5+(narrow?0:.157)*clamp(2.3-1.3*zoom,0,1)+shift4;
    const centerY=narrow?.537:.505;
    const hide4=zoom>1.15 || !flight4 && (narrow?current.height*scale>.476:current.width*scale/ar>.638);
    if(copy4.classList.contains("near4")!==hide4)copy4.classList.toggle("near4",hide4);
    const dial=Math.round(50+50*Math.atan2(Math.sin(yaw),Math.cos(yaw))/Math.PI);
    if(dial4!==dial){marks4.style.setProperty("--dial",dial+"%");dial4=dial;}
    studioFoot1222.value=(current.y-current.height*.5)*radius;
    updateStudio1222(t);
    const w=clamp((t-toneStart241)/610,0,1);
    wave.tone.value=toneFrom241+(toneTo241-toneFrom241)*(w*w*(3-2*w));
    updateLights241(wave.tone.value);
    if(!reduced.matches)wave.time4.value+=dt;
    wave.pulse4.value=pulse;
    wave.ratio4.value=ar;
    const reduction=Math.min(960/canvas.width,W4.quality4>=3?.25:W4.quality4>=1?.33:.5);
    waveTarget.setSize(Math.max(1,Math.floor(canvas.width*reduction)),Math.max(1,Math.floor(canvas.height*reduction)));
    renderer.setRenderTarget(waveTarget);
    try{baseRender.call(renderer,waveScene,waveCamera);}
    finally{renderer.setRenderTarget(target);}
    cam.aspect=ar;
    cam.near=Math.max(.0001,radius*.05);cam.far=radius*12;
    cam.position.set(0,0,6*radius);
    cam.zoom=12*Math.tan(cam.fov*Math.PI/360)*scale;
    cam.updateProjectionMatrix();
    const mat=cam.projectionMatrix.elements;
    mat[8]=1-2*centerX+2*current.x*scale/ar;
    mat[9]=1-2*centerY+2*current.y*scale;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    baseRender.call(renderer,product,cam);
  }


  const block = e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const change = dir => choose(desired4==="q3"?"q3s":"q3",false,dir);
  closeButton.onclick=close;
  dlg.querySelector(".prev").onclick=()=>change(-1);
  dlg.querySelector(".next").onclick=()=>change(1);
  dlg.addEventListener("cancel",e=>{ e.preventDefault(); close(); });
  dlg.addEventListener("close",()=>{ if(active) close(); });
  dlg.addEventListener("click",e=>e.stopPropagation());
  dlg.addEventListener("dblclick",e=>{
    if (e.target.closest("button")) return;
    block(e);
    resetPose();
  });
  dlg.addEventListener("wheel",e=>{
    block(e);
    stopMotion();
    zoom=clamp(zoom*Math.exp(-e.deltaY*(e.deltaMode ? .035 : .0015)),1,3);
  },{passive:false});
  function span() {
    const [a,b]=pointers.values();
    return a && b ? Math.hypot(a.x-b.x,a.y-b.y) : 0;
  }
  dlg.addEventListener("pointerdown",e=>{
    if (e.target.closest("button") || e.button!==0) return;
    block(e);
    stopMotion();
    dlg.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    pinch=span();
    previous=now();
  });
  dlg.addEventListener("pointermove",e=>{
    const p=pointers.get(e.pointerId);
    if(!p) return;
    block(e);
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;
    p.y=e.clientY;
    const t=now(),dt=Math.max(.008,(t-previous)/1000);
    previous=t;
    if(pointers.size>1) {
      const d=span();
      if(pinch>3) zoom=clamp(zoom*d/pinch,1,3);
      pinch=d;
      vx=vy=0;
      return;
    }
    yaw+=dx*.009;
    pitch=clamp(pitch+dy*.009,-Math.PI,Math.PI);
    vx=clamp(dx*.009/dt,-6,6);
    vy=clamp(dy*.009/dt,-6,6);
  });
  function release(e) {
    if(!pointers.delete(e.pointerId)) return;
    pinch=span();
    if(now()-previous>85 || reduced.matches) vx=vy=0;
  }
  for(const k of ["pointerup","pointercancel","lostpointercapture"])
    dlg.addEventListener(k,release);

  window.addEventListener("keydown",e=>{
    if(!active) return;
    if(e.key==="Tab") { e.stopImmediatePropagation(); return; }
    if((e.key==="Enter" || e.code==="Space") &&
       e.target instanceof HTMLButtonElement && dlg.contains(e.target)) {
      e.stopImmediatePropagation();
      return;
    }
    block(e);
    if(e.key==="Escape" || /^Key[WASD]$/.test(e.code)) {
      if(!e.repeat) close();
      return;
    }
    if(e.key.startsWith("Arrow")) {
      if(!e.shiftKey && (e.key==="ArrowLeft"||e.key==="ArrowRight")){
        if(!e.repeat)change(e.key==="ArrowLeft"?-1:1);
        return;
      }
      stopMotion();
      const a=e.shiftKey?.22:.095;
      if(e.key==="ArrowLeft") yaw-=a;
      if(e.key==="ArrowRight") yaw+=a;
      if(e.key==="ArrowUp") pitch-=a;
      if(e.key==="ArrowDown") pitch+=a;
      pitch=clamp(pitch,-Math.PI,Math.PI);
    }
  },true);
  window.addEventListener("keyup",e=>{
    if(active) e.stopImmediatePropagation();
  },true);
  window.addEventListener("mousemove",e=>{
    if(active) e.stopImmediatePropagation();
  },true);
  window.addEventListener("pointerdown",e=>{
    if(active || e.target!==canvas || e.button!==0 || !real()) return;
    held={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
  },true);
  window.addEventListener("pointermove",e=>{
    if(held?.id===e.pointerId && doc.pointerLockElement!==canvas &&
       Math.hypot(e.clientX-held.x,e.clientY-held.y)>8) held.moved=true;
  },true);
  window.addEventListener("pointercancel",()=>{held=null;},true);
  window.addEventListener("click",e=>{
    if(active) {
      if(!dlg.contains(e.target)) block(e);
      return;
    }
    if(e.target!==canvas || !real()) return;
    const moved=held?.moved;
    held=null;
    if(moved) return;
    const id=hit(e);
    if(!id) return;
    block(e);
    void open(id);
  },true);
  reduced.addEventListener("change",()=>{
    if(reduced.matches && active) stopMotion();
  });

  function bind(r,c) {
    updateStudio1222(now());
    if (ready && c?.isPerspectiveCamera) {
      const d = Math.min(centers[0].distanceToSquared(c.position),centers[1].distanceToSquared(c.position));
      const near = d < (closeModels.visible ? 18.49 : 14.44);
      if (near !== closeModels.visible) {
        closeModels.visible = near;
        for (const mesh of distant) mesh.visible = !near;
      }
    }
    if(renderer || !c?.isPerspectiveCamera) return;
    const walk=window.__questWalk285;
    if(!walk || walk.camera!==c || r.domElement!==walk.canvas) return;
    renderer=r;
    camera=c;
    canvas=r.domElement;
    baseRender=r.render;
    r.render=function(s,k,...args) {
      if(s===scene && k===camera) {
        if(questViewing) return;
        if(active) return draw();
        check(now());
      }
      return baseRender.call(this,s,k,...args);
    };
  }
  window.__quest285={
    bind,
    prepare4(r){
      // Start driver compilation in the hall transition, before the player can inspect either headset.
      // show() prepares the product only on demand, after the loading hint.
      if(window.QuestView)return;
      if(product.environment||!ready||W4.software)return;
      const current=r.getRenderTarget();
      try{
        environment(r);stage285();
        r.setRenderTarget(waveTarget);
        Promise.all([r.compileAsync(product,cam),r.compileAsync(waveScene,waveCamera)])
          .catch(e=>console.warn("제품 준비",e));
      }finally{r.setRenderTarget(current);}
    },
    active:()=>active||questViewing,
    hit311:e=>active||questViewing?null:hit(e)
  };
  if(location.search==="?capture") {
    window.questHero={
      open:id=>open(id,true),
      close,
      pose,
      backgroundOnly(on){
        backgroundOnly4=!!on;
        pivot.visible=!backgroundOnly4;
        dlg.style.opacity=on?"0":"";
      },
      state:()=>({
        animating:!!flight4,desired4,shown4,blend:hero4.blend.value,shift:pivot.rotation.y,
        waveSize:[waveTarget.width,waveTarget.height],clock:wave.time4.value,
        open:active,id:selected,ready,loading:!!pending,failed,
        yaw,pitch,zoom,intro,approach,nearby,
        bound:!!renderer, near:ready && closeModels.visible
      })
    };
  }
  // The combined binary is also used by the turntable. Keep the old, baked
  // meshes usable if the optional detail asset is unavailable.
  await load();
}

// 다른 방과 겹치지 않게 멀리 떨어진 자리에 두고, 현실에 들어갈 때만 보인다.
const DIR = "./assets/real267/";
const T = window.THREE;
let hallReady = null;

function hall(T, world) {
  if(!hallReady) {
    hallReady=(async()=>{
      // Let the new room finish its own first draw before adding streaming work.
      if(document.body.dataset.state==="R")await new Promise(done=>setTimeout(done,520));
      W4.hallUpload=true;
      if(world.drainBounceH6)await world.drainBounceH6();
      try {return await buildHall(T,world);}
      finally {W4.hallUpload=false;}
    })().catch(error=>{hallReady=null;throw error;});
  }
  return hallReady;
}

function removeSeatPlates267(geo) {
  const p = geo.getAttribute("position");
  const src = geo.index.array, dst = [];
  const inside = (i, a) =>
    Math.abs(p.getX(i) - a) <= .0041 &&
    p.getY(i) >= .2699 && p.getY(i) <= .4721 &&
    p.getZ(i) >= 9.1179 && p.getZ(i) <= 9.3001;

  for (let i = 0; i < src.length; i += 3) {
    const a = src[i], b = src[i + 1], c = src[i + 2];
    if ([-2.5, -1.35].some(x =>
      inside(a, x) && inside(b, x) && inside(c, x)
    )) continue;
    dst.push(a, b, c);
  }
  geo.setIndex(new T.BufferAttribute(new Uint32Array(dst), 1));
}

const nextBatch = () => W4.nextSlice();
async function fabric267(T) {
  const N = 512, data = new Uint8Array(N * N * 4);
  const tau = Math.PI * 2;
  let seed = 2671217;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const field = n => {
    const values = Float32Array.from({length: n * n}, () => random() - .5);
    return (u, v) => {
      const x = u * n, y = v * n;
      const i = Math.floor(x), j = Math.floor(y);
      const a = x - i, b = y - j;
      const k = a * a * (3 - 2 * a), l = b * b * (3 - 2 * b);
      const at = (s, t) => values[((t + n) % n) * n + (s + n) % n];
      return (at(i, j) * (1 - k) + at(i + 1, j) * k) * (1 - l) +
             (at(i, j + 1) * (1 - k) + at(i + 1, j + 1) * k) * l;
    };
  };
  const coarse = field(5), medium = field(19), fine = field(64);
  const warp = Float32Array.from({length: 64}, () => random() - .5);
  const weft = Float32Array.from({length: 64}, () => random() - .5);
  const byte = x => Math.max(0, Math.min(255, Math.round(x)));

  for (let y = 0; y < N; y++) {
    if(!(y%8)&&W4.more())await nextBatch();
    for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N;
      const a = 64 * u + .11 * medium(u, v);
      const b = 64 * v + .11 * medium(v, u);
      const i = Math.floor(a + .5), j = Math.floor(b + .5);
      const dx = a - i, dy = b - j;
      const w = Math.pow(.5 + .5 * Math.cos(tau * dx), .65);
      const h = Math.pow(.5 + .5 * Math.cos(tau * dy), .65);
      const over = (i + j) & 1;
      const thread = over ? w + .28 * h * (1 - w) : h + .28 * w * (1 - h);
      const yarn = over ? warp[(i + 64) % 64] : weft[(j + 64) % 64];
      const fiber = over
        ? Math.sin(tau * (a * 3 + .13 * Math.sin(tau * v * 8)))
        : Math.sin(tau * (b * 3 + .13 * Math.sin(tau * u * 8)));
      const stain = coarse(u, v), fleck = fine(u, v);
      const value = 185 + 43 * thread + 15 * yarn + 14 * stain +
        10 * medium(u, v) + 9 * fleck + 5 * fiber + 11 * (random() - .5);
      const k = (y * N + x) * 4;
      data[k] = byte(value + 2 + 4 * stain);
      data[k + 1] = byte(value + 1);
      data[k + 2] = byte(value + 3 - 3 * stain);
      data[k + 3] = 255;
    }
  }

  for (let i = 0; i < 1100; i++) {
    const x = random() * N, y = random() * N;
    const a = (random() < .5 ? 0 : Math.PI / 2) + (random() - .5) * .9;
    const length = 2 + 6 * random(), gain = 10 + 23 * random();
    for (let j = 0; j < length; j++) {
      const px = (Math.floor(x + Math.cos(a) * j) + N) % N;
      const py = (Math.floor(y + Math.sin(a) * j) + N) % N;
      const k = (py * N + px) * 4;
      for (let c = 0; c < 3; c++) data[k + c] = byte(data[k + c] + gain);
    }
  }

  const map = new T.DataTexture(data, N, N, T.RGBAFormat);
  map.name = "real267_fabric";
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.NoColorSpace;
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

function seatLight267(geo, lightMap, power) {
  const p = geo.getAttribute("position"), uv = geo.getAttribute("uv1");
  const index = geo.index.array, image = lightMap.image;
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d", {willReadFrequently: true});
  ctx.drawImage(image, 0, 0);
  const width = canvas.width, height = canvas.height;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const linear = Array.from({length: 256}, (_, i) => {
    const x = i / 255;
    return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4);
  });
  const bins = Array.from({length: 2}, () =>
    Array.from({length: 12}, () => [0, 0, 0, 0])
  );

  for (let k = 0; k < index.length; k += 3) {
    const a = index[k], b = index[k + 1], c = index[k + 2];
    const top = [a, b, c].every(i => Math.abs(p.getY(i) - .47) < .001);
    const front = [a, b, c].every(i => Math.abs(p.getZ(i) - 9.12) < .001);
    if (!top && !front) continue;
    const ax = p.getX(a), bx = p.getX(b), cx = p.getX(c);
    const coord = i => top ? p.getZ(i) : p.getY(i);
    const ay = coord(a), by = coord(b), cy = coord(c);
    const area = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay));
    if (area < 1e-8) continue;

    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 24 - i; j++) {
        const s = (i + 1 / 3) / 24, t = (j + 1 / 3) / 24;
        const r = 1 - s - t;
        const x = r * ax + s * bx + t * cx;
        const u = r * uv.getX(a) + s * uv.getX(b) + t * uv.getX(c);
        let v = r * uv.getY(a) + s * uv.getY(b) + t * uv.getY(c);
        if (lightMap.flipY && !image.close) v = 1 - v;
        const px = Math.max(0, Math.min(width - 1, Math.floor(u * width)));
        const py = Math.max(0, Math.min(height - 1, Math.floor(v * height)));
        const offset = (py * width + px) * 4;
        const slot = Math.max(0, Math.min(11, Math.floor((x + 3.66) * 12 / 3.49)));
        const bin = bins[top ? 0 : 1][slot];
        for (let q = 0; q < 3; q++) bin[q] += linear[pixels[offset + q]] * area;
        bin[3] += area;
      }
    }
  }

  canvas.width = canvas.height = 1;
  const averages = bins.map(row => {
    const sum = row.reduce((a, b) => a.map((v, i) => v + b[i]), [0, 0, 0, 0]);
    if (sum[3] === 0) return null;
    return row.map(bin => {
      const source = bin[3] > 0 ? bin : sum;
      return source.slice(0, 3).map(v => v * power / source[3]);
    });
  });
  if (!averages[0] && !averages[1]) {
    throw new Error("real267: seat lightMap sampling failed");
  }
  averages[0] ??= averages[1];
  averages[1] ??= averages[0];

  return (x, topWeight) => {
    const f = Math.max(0, Math.min(11, (x + 3.66) * 12 / 3.49 - .5));
    const i = Math.floor(f), j = Math.min(11, i + 1), t = f - i;
    const sample = (row, c) => row[i][c] * (1 - t) + row[j][c] * t;
    return [0, 1, 2].map(c =>
      sample(averages[0], c) * topWeight +
      sample(averages[1], c) * (1 - topWeight)
    );
  };
}

function cushions267(T, source, lightMap, power, base, map) {
  const lighting = seatLight267(source, lightMap, power);
  const positions = [], colors = [], uvs = [], seams = [], indices = [];
  const nx = 10, nz = 6, radius = .032, tile = .32;
  const cuts = [-3.66, -2.5, -1.35, -.17];

  const vertex = (x, y, z, u, v, top, shade, seam, distance) => {
    const id = positions.length / 3;
    positions.push(x, y, z);
    uvs.push(u / tile, v / tile);
    seams.push(seam, distance);
    const light = lighting(x, top);
    for (let c = 0; c < 3; c++) {
      colors.push(base[c] * light[c] * shade * 1.235);
    }
    return id;
  };

  for (let part = 0; part < 3; part++) {
    const left = cuts[part], right = cuts[part + 1];
    const x0 = left + radius, x1 = right - radius;
    const z0 = 9.12 + radius, z1 = 9.88 - radius;
    const cx = (left + right) * .5;
    const phase = part * .127;
    const grid = [];
    const depression = (x, z) => {
      const a = (x - cx) / ((x1 - x0) * .5);
      const b = (z - 9.5) / ((z1 - z0) * .5);
      const mask = Math.max(0, 1 - a * a) * Math.max(0, 1 - b * b);
      const sit = Math.exp(-7 * a * a - 5 * (b + .08) * (b + .08));
      return mask * (.017 - .012 * sit);
    };
    const fold = x => {
      const a = part > 0 ? Math.exp(-Math.pow((x - left) / .042, 2)) : 0;
      const b = part < 2 ? Math.exp(-Math.pow((right - x) / .042, 2)) : 0;
      return Math.max(a, b);
    };

    for (let j = 0; j <= nz; j++) {
      const row = [];
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (x1 - x0) * i / nx;
        const z = z0 + (z1 - z0) * j / nz;
        const d = depression(x, z), f = fold(x);
        row.push(vertex(
          x, .47 + d - .005 * f, z,
          x + phase, z, 1, 1 - .12 * f + d * 1.8, .08, 0
        ));
      }
      grid.push(row);
    }

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const a = grid[j][i], b = grid[j][i + 1];
        const c = grid[j + 1][i], d = grid[j + 1][i + 1];
        indices.push(a, c, b, b, c, d);
      }
    }

    const path = [];
    const add = (i, j, angle) => {
      const id = grid[j][i];
      path.push({
        id,
        x: positions[id * 3],
        z: positions[id * 3 + 2],
        dx: Math.cos(angle),
        dz: Math.sin(angle)
      });
    };
    const corner = (i, j, start) => {
      for (let k = 0; k < 3; k++) add(i, j, start + k * Math.PI / 6);
    };

    for (let i = 0; i < nx; i++) add(i, 0, -Math.PI / 2);
    corner(nx, 0, -Math.PI / 2);
    for (let j = 0; j < nz; j++) add(nx, j, 0);
    corner(nx, nz, 0);
    for (let i = nx; i > 0; i--) add(i, nz, Math.PI / 2);
    corner(0, nz, Math.PI / 2);
    for (let j = nz; j > 0; j--) add(0, j, Math.PI);
    corner(0, 0, Math.PI);

    const n = path.length;
    path.push({...path[0]});
    let length = 0;
    for (let i = 0; i <= n; i++) {
      const p = path[i];
      if (i) {
        const q = path[i - 1];
        length += Math.hypot(
          p.x - q.x + radius * (p.dx - q.dx),
          p.z - q.z + radius * (p.dz - q.dz)
        );
      }
      p.length = length;
    }

    const bands = [
      [.016, .466, .94, .99, .024],
      [.028, .455, .72, .96, .008],
      [.032, .444, .43, .91, 0],
      [.032, .425, .12, .89, -.019],
      [.032, .292, 0, .83, -.152],
      [.022, .268, 0, .72, -.178],
      [.004, .260, 0, .65, -.198]
    ];

    let prev = path.map(p => p.id);
    const ring = (band, side) => {
      const [r, y, top, shade, seam] = band;
      return path.map(p => {
        const x = p.x + r * p.dx, z = p.z + r * p.dz;
        const f = fold(x);
        const topDrop = Math.max(0, Math.min(1, (y - .425) / .045));
        const u = side ? p.length + phase : x + phase;
        const v = side ? seam : z;
        return vertex(
          x, y - .005 * f * topDrop, z, u, v,
          top, shade * (1 - .23 * f), seam, p.length
        );
      });
    };

    for (let b = 0; b < bands.length; b++) {
      if (b === 3) prev = ring(bands[2], true);
      const next = ring(bands[b], b >= 3);
      for (let i = 0; i < n; i++) {
        const a = prev[i], b1 = prev[i + 1], c = next[i], d = next[i + 1];
        if (a !== b1) indices.push(a, b1, c);
        indices.push(b1, d, c);
      }
      prev = next;
    }

    const bottom = vertex(cx, .260, 9.5, cx, 9.5, 0, .62, -.3, 0);
    for (let i = 0; i < n; i++) indices.push(bottom, prev[i], prev[i + 1]);
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("seam267", new T.Float32BufferAttribute(seams, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mat = new T.MeshBasicMaterial({
    map, vertexColors: true, fog: false
  });
  mat.customProgramCacheKey = () => "real267_fabric_piping_238";
  mat.onBeforeCompile = s => {
    s.vertexShader =
      "attribute vec2 seam267;\nvarying vec2 stitch267;\n" +
      s.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        stitch267 = seam267;
      `);
    s.fragmentShader =
      "varying vec2 stitch267;\n" +
      s.fragmentShader.replace("#include <color_fragment>", `
        #include <color_fragment>
        float sd267 = abs(stitch267.x);
        float aa267 = max(fwidth(stitch267.x), .00025);
        float cord267 = 1.0-smoothstep(.0025, .0045+aa267, sd267);
        float groove267 = 1.0-smoothstep(.001, .0025+aa267, abs(sd267-.005));
        float thread267 = .5+.5*cos(stitch267.y*785.398163);
        float fade267 = 1.0-smoothstep(.002, .009, fwidth(stitch267.y));
        float stitch267a = (1.0-smoothstep(.0004, .0012+aa267, sd267))
          * smoothstep(.35,.72,thread267)*fade267;
        diffuseColor.rgb *= 1.0-.18*groove267-.08*cord267
          +.15*cord267*(1.0-smoothstep(0.0,.0035,sd267))
          +.14*stitch267a;
      `);
  };
  return {geo, mat};
}

function ceilingLight267(mat, type) {
  mat.customProgramCacheKey = () => "real267_ceiling_238_" + type;
  mat.onBeforeCompile = s => {
    const panel = type === "black";
    const pipe = type === "pipe";
    s.vertexShader =
      "varying vec3 ceilingP267;\nvarying vec3 ceilingN267;\n" +
      s.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        ceilingP267 = position;
        ceilingN267 = normal;
      `);

    s.fragmentShader = `
      varying vec3 ceilingP267;
      varying vec3 ceilingN267;

      float hashCeil267(vec2 p) {
        vec3 q = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        q += dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }

      float noiseCeil267(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.0-2.0*f);
        return mix(
          mix(hashCeil267(i),hashCeil267(i+vec2(1.,0.)),f.x),
          mix(hashCeil267(i+vec2(0.,1.)),hashCeil267(i+vec2(1.)),f.x),
          f.y
        );
      }

      float lineCeil267(vec3 p, vec3 n, float z) {
        float ax = abs(p.x);
        float x = ax <= 3.85 ? min(ax,3.3) : clamp(ax,4.4,8.2);
        vec3 delta = vec3(x*sign(p.x)-p.x,4.745-p.y,z-p.z);
        float d2 = max(dot(delta,delta),.0001);
        float facing = max(dot(n,delta*inversesqrt(d2)),0.0);
        float attenuation = .33/(1.0+9.8*d2);
        return attenuation*(.30+.70*facing)*smoothstep(.0,.055,sqrt(d2));
      }
    ` + s.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 cp267 = ceilingP267;
      vec3 cn267 = normalize(ceilingN267);
      if (cp267.y >= 3.849) {
        float spill267 =
          lineCeil267(cp267,cn267,-6.07) +
          lineCeil267(cp267,cn267,-2.57) +
          lineCeil267(cp267,cn267, .93) +
          lineCeil267(cp267,cn267,4.43) +
          lineCeil267(cp267,cn267,7.73);

        float mask267 = smoothstep(3.849,4.08,cp267.y);
        float surface267 = 1.0;
        float base267 = ${pipe ? ".0055" : panel ? ".00225" : ".0037"};

        ${panel ? `
        if (cp267.y > 5.18 && cn267.y < -.8) {
          vec2 tile267 = (cp267.xz+vec2(9.,9.))/vec2(.9,.775);
          vec2 edge267 = min(fract(tile267),1.0-fract(tile267))*vec2(.9,.775);
          float joint267 = 1.0-smoothstep(.002,.007+fwidth(cp267.x)
            +fwidth(cp267.z),min(edge267.x,edge267.y));
          float stain267 = noiseCeil267(cp267.xz*1.45);
          float unit267 = hashCeil267(floor(tile267));
          vec2 pore267 = fract(cp267.xz/.018)-.5;
          float hole267 = 1.0-smoothstep(.10,.23,length(pore267));
          float poreFade267 = 1.0-smoothstep(.003,.015,
            max(fwidth(cp267.x),fwidth(cp267.z)));
          surface267 = (.90+.11*stain267+.09*unit267)
            *(1.0-.34*joint267)*(1.0-.23*hole267*poreFade267);
        }
        ` : ""}

        ${pipe ? `
        surface267 *= .80+.26*abs(cn267.y)+.12*abs(cn267.z);
        ` : ""}

        vec3 tint267 = vec3(1.0,.965,.915);
        vec3 baked267 = min(outgoingLight,vec3(.010));
        float amount267 = min(spill267,.32);
        vec3 indirect267 = vec3(base267)*surface267
          + baked267*.32
          + tint267*amount267*amount267*${pipe ? ".92" : panel ? ".66" : ".91"}*surface267;
        outgoingLight = mix(outgoingLight,indirect267,mask267);
      }
      #include <opaque_fragment>
    `);
  };
}

function hallFittings40(T,group,mirror){
  const positions=[],colors=[],uvs=[],indices=[];
  function part(g,x,y,z,color,screen=false){
    const start=positions.length/3;
    g.translate(x,y,z);
    const a=g.attributes;
    positions.push(...a.position.array);
    for(let i=0;i<a.position.count;i++){
      const gain=screen?1:.76-.18*a.normal.getY(i)-.06*a.normal.getX(i);
      colors.push(color[0]*gain,color[1]*gain,color[2]*gain);
      // A white swatch in the corner lets fixtures and displays share one draw.
      if(screen) uvs.push(.042+a.uv.getX(i)*.958,a.uv.getY(i));
      else uvs.push(.015,.50);
    }
    for(const i of g.index.array)indices.push(start+i);
    g.dispose();
  }
  const graphite=[.027,.030,.034],aluminium=[.187,.201,.225];
  for(let j=-4;j<=4;j++){
    const x=2.10*j;
    // Outer trim, dark conical baffle and frosted lens under the mezzanine.
    part(new T.CylinderGeometry(.146,.138,.014,32),x,2.942,-8.36,aluminium);
    part(new T.CylinderGeometry(.127,.112,.024,32),x,2.927,-8.36,graphite);
    part(new T.CylinderGeometry(.084,.080,.009,32),x,2.911,-8.36,[2.66,2.11,1.54]);
  }
  for(const x of [-.58,4.96,-6.8])for(let j=0;j<7;j++){
    // Lens on the existing tilted spot head.
    const lens=new T.CylinderGeometry(.056,.052,.005,16);
    lens.rotateX(.23);
    part(lens,x,4.725,-7.816+j*2.475,[1.86,1.53,1.19]);
  }
  for(const x of [.47,-3.64]){
    part(new T.BoxGeometry(.208,.010,.141),x,1.055,-6.985,graphite);
    part(new T.BoxGeometry(.189,.004,.128),x,1.061,-6.985,aluminium);
    part(new T.PlaneGeometry(.488,.275),x,1.324,-6.967,[1,1,1],true);
    part(new T.PlaneGeometry(.010,.003),x+.222,1.174,-6.966,[.022,.93,.72]);
  }

  // Existing displays get a single small floor-plan texture, with no network IO.
  const cv=document.createElement("canvas");
  cv.width=536;cv.height=288;
  const c=cv.getContext("2d");
  c.fillStyle="#fff";c.fillRect(0,0,536,288);c.translate(23,0);
  const back=c.createLinearGradient(0,0,512,288);
  back.addColorStop(0,"#0b131c");back.addColorStop(.55,"#173242");back.addColorStop(1,"#081723");
  c.fillStyle=back;c.fillRect(0,0,513,288);
  c.fillStyle="#77959f26";
  for(let r=0;r<9;r++)c.fillRect(185,32+28*r,294,1);
  for(let r=0;r<11;r++)c.fillRect(192+28*r,28,1,232);
  c.fillStyle="#e8f3f5";c.font="bold 55px Arial";c.fillText("R1",26,83);
  c.fillStyle="#65e7ff";c.fillRect(29,103,76,4);
  c.fillStyle="#91c4cd";c.font="16px Arial";c.fillText("Meta Quest",29,135);
  c.fillStyle="#568794";c.fillRect(29,224,102,3);c.fillRect(29,235,56,3);
  c.lineWidth=4;c.strokeStyle="#79b1bc";
  c.strokeRect(223,34,217,217);
  for(const [x,y,w,h] of [[240,47,41,16],[319,47,41,16],[238,150,35,47],[385,102,39,49],[295,137,45,9]]){
    c.fillStyle="#356b79";c.fillRect(x,y,w,h);c.lineWidth=2;c.strokeRect(x,y,w,h);
  }
  c.beginPath();c.arc(331,194,26,0,Math.PI*2);c.stroke();
  c.fillStyle="#69f5ff";c.shadowColor="#4dfbff";c.shadowBlur=12;
  for(const [x,y] of [[274,94],[376,94],[278,220],[375,220]]){
    c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();
  }
  c.shadowBlur=0;
  const glare=c.createLinearGradient(355,0,444,126);
  glare.addColorStop(0,"#e6ffff20");glare.addColorStop(.53,"#edffff04");glare.addColorStop(1,"#ffffff00");
  c.fillStyle=glare;c.fillRect(0,0,513,288);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  geo.setIndex(indices);
  const mat=new T.MeshBasicMaterial({map,vertexColors:true,fog:false});
  const mesh=new T.Mesh(geo,mat);
  mesh.name="real267_hall_fittings40";
  group.add(mesh);
  mirror.add(new T.Mesh(geo,mat));
}

function ceilingParts267(T) {
  const positions = [], normals = [], indices = [];
  const add = (geo, x, y, z, rotation = 0) => {
    if (rotation) geo.rotateX(rotation);
    geo.translate(x, y, z);
    const start = positions.length / 3;
    positions.push(...geo.getAttribute("position").array);
    normals.push(...geo.getAttribute("normal").array);
    if (geo.index) {
      for (const i of geo.index.array) indices.push(start + i);
    } else {
      for (let i = 0; i < geo.getAttribute("position").count; i++) {
        indices.push(start + i);
      }
    }
    geo.dispose();
  };

  const box = (x, y, z, w, h, d) =>
    add(new T.BoxGeometry(w, h, d), x, y, z);

  for(const x of [-4.92,1.32,5.86]){
    const w=x<0?.415:.323;
    box(x,5.007,0,w,.193,17.4);
    for(let i=0;i<13;i++){
      const z=-8.25+1.39*i;
      box(x,4.994,z,w+.031,.223,.033);
      if(i%3===1){
        box(x,4.902,z+.57,w+.014,.049,.62);
        for(let k=0;k<10;k++)box(x,4.871,z+.327+k*.054,w-.061,.021,.024);
      }
    }
  }
  for(const x of [-.58,4.96,-6.8]){
    box(x,4.93,.1,.049,.082,17.8);
    for(let i=0;i<7;i++){
      const z=-7.8+i*2.475;
      box(x,5.044,z,.037,.22,.045);
      box(x,4.87,z,.129,.047,.18);
      add(new T.CylinderGeometry(.058,.076,.135,12),x,4.794,z,.23);
    }
  }
  for (const [x, r] of [[-5.46, .034], [-5.31, .022], [5.48, .029]]) {
    add(new T.CylinderGeometry(r, r, 17.4, 10, 1, false),
      x, 5.158, .1, Math.PI / 2);
    for (const z of [-7.24, -4.14, -1.04, 2.06, 5.16, 8.26]) {
      add(new T.CylinderGeometry(r + .006, r + .006, .056, 10, 1, true),
        x, 5.158, z, Math.PI / 2);
      box(x, 5.185, z, .022, .03, .028);
    }
  }
  for (const x of [-2.1, 2.1]) {
    box(x, 5.159, .1, .064, .042, 17.4);
    box(x - .024, 5.131, .1, .012, .018, 17.4);
    box(x + .024, 5.131, .1, .012, .018, 17.4);
    for (const z of [-6.9, -3.8, -.7, 2.4, 5.5, 8.6]) {
      box(x, 5.185, z, .092, .03, .056);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  const mat = new T.MeshBasicMaterial({fog: false});
  mat.color.setRGB(.049, .054, .062);
  ceilingLight267(mat, "pipe");
  return {geo, mat};
}

function glowStrips267(T) {
  const positions = [], axes = [], corners = [], tones = [], pillars = [];
  const indices = [];
  const strip = (center, axis, radius, tone, pillar = [0, 0, 0]) => {
    const start = positions.length / 3;
    for (const [a, b] of [[-1,-1], [1,-1], [1,1], [-1,1]]) {
      positions.push(...center);
      axes.push(...axis);
      corners.push(a, b, radius);
      tones.push(...tone);
      pillars.push(...pillar);
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  };

  for (const z of [-6.1, -2.6, .9, 4.4, 7.7]) {
    for (const [a, b] of [[-8.2,-4.4], [-3.3,3.3], [4.4,8.2]]) {
      strip([(a + b) * .5, 4.741, z + .03],
        [(b - a) * .5, 0, 0], 1.32, [1, .962, .90]);
    }
  }

  for (const [x, z] of [[-3.9,-4.2], [3.9,-4.2], [-3.6,6.9], [3.6,6.9]]) {
    const s = z < 0 ? 1 : -1, side = x < 0 ? 1 : -1;
    for (const [angle, cyan] of [
      [Math.PI * .5 * s + .30 * s * side, false],
      [Math.PI * .5 * s - .75 * s * side, true]
    ]) {
      const dx = Math.cos(angle), dz = Math.sin(angle);
      strip(
        [x + .484 * dx, 2.505, z + .484 * dz],
        [0, 2.445, 0], .38,
        cyan ? [.043, .55, 1.08] : [.91, .581, .396],
        [x, z, .47]
      );
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("axis267", new T.Float32BufferAttribute(axes, 3));
  geo.setAttribute("corner267", new T.Float32BufferAttribute(corners, 3));
  geo.setAttribute("tone267", new T.Float32BufferAttribute(tones, 3));
  geo.setAttribute("pillar267", new T.Float32BufferAttribute(pillars, 3));
  geo.setIndex(indices);
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 2.6, .5), 15);

  const mat = new T.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    forceSinglePass: true,
    fog: false,
    toneMapped: false,
    vertexShader: `
      attribute vec3 axis267;
      attribute vec3 corner267;
      attribute vec3 tone267;
      attribute vec3 pillar267;
      varying vec2 stripUV267;
      varying vec3 stripTone267;
      varying float stripHalf267;
      varying float stripRadius267;
      varying float stripVisible267;
      varying float stripColumn267;

      void main() {
        vec3 center = (modelViewMatrix*vec4(position,1.)).xyz;
        vec3 axis = mat3(modelViewMatrix)*axis267;
        float halfLength = length(axis);
        vec3 tangent = axis/max(halfLength,.0001);
        vec3 toward = normalize(-center);
        vec3 side = cross(tangent,toward);
        float sideLength = length(side);
        if (sideLength < .0001) {
          side = cross(tangent,vec3(0.,1.,0.));
          if (length(side) < .0001) side = cross(tangent,vec3(1.,0.,0.));
        }
        side = normalize(side);
        float radius = corner267.z;
        float end = corner267.x*(halfLength+radius);
        float across = corner267.y*radius;
        vec3 point = center+tangent*end+side*across;
        stripVisible267 = smoothstep(.015,.13,sideLength);
        stripColumn267 = step(.1,pillar267.z);
        if (pillar267.z > .1) {
          vec3 radial = normalize(mat3(modelViewMatrix)*
            vec3(position.x-pillar267.x,0.,position.z-pillar267.y));
          vec3 viewAcross = toward-tangent*dot(toward,tangent);
          float facing = dot(radial,viewAcross/max(length(viewAcross),.0001));
          stripVisible267 *= smoothstep(-.04,.20,facing);
        }
        stripUV267 = vec2(end,across);
        stripTone267 = tone267;
        stripHalf267 = halfLength;
        stripRadius267 = radius;
        gl_Position = projectionMatrix*vec4(point,1.);
      }
    `,
    fragmentShader: `
      varying vec2 stripUV267;
      varying vec3 stripTone267;
      varying float stripHalf267;
      varying float stripRadius267;
      varying float stripVisible267;
      varying float stripColumn267;

      void main() {
        float beyond = max(abs(stripUV267.x)-stripHalf267,0.);
        float distance267 = length(vec2(beyond,stripUV267.y));
        float r = distance267/stripRadius267;
        if (r >= 1. || stripVisible267 < .001) discard;

        float d = mix(distance267,distance267*2.65,stripColumn267);
        float gain = .33/(1.+9.8*d*d);
        gain *= 1.-smoothstep(.76,1.,r);
        gain *= smoothstep(.018,.046,distance267);
        gain *= stripVisible267;
        vec3 linear267 = mix(
          vec3(gain/12.92),
          vec3(pow((gain+.055)/1.055,2.4)),
          step(.04045,gain)
        );
        gl_FragColor = vec4(linear267*stripTone267,1.);
        #include <colorspace_fragment>
      }
    `
  });
  return {geo, mat};
}

// Retire only the old emissive opening and the framing within its 1.90 × 2.55 m reveal.
function stripOldEntry267(geo, mat) {
  if (!["warm", "led", "metal"].includes(mat)) return;
  const p = geo.attributes.position, src = geo.index.array;
  const old = i => p.getX(i) > -2.151 && p.getX(i) < -.249 &&
    p.getY(i) < 2.551 && p.getZ(i) < -8.949;
  const idx = [];
  for (let k = 0; k < src.length; k += 3) {
    if (old(src[k]) && old(src[k+1]) && old(src[k+2])) continue;
    idx.push(src[k], src[k+1], src[k+2]);
  }
  geo.setIndex(idx);
}

// Shared per-pixel relighting for the imported hall only. The reflected hall uses the
// same unmirrored local coordinates as the real surfaces, including under the mezzanine.
function hallLightFinal267(mat, type) {
  mat.customProgramCacheKey = () => "hall_final_267_" + type;
  mat.onBeforeCompile = s => {
    const vars = "varying vec3 hp267; varying vec3 hn267;\n";
    s.vertexShader = vars + s.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      hp267 = position;
      hn267 = normal;
    `);
    s.fragmentShader = vars + `
      float lobe267(vec2 d) { return exp2(-dot(d,d)); }
      float pool267(float x, float y, float aim, float h) {
        float drop = max(0., h-y);
        float w = .24 + .48*drop;
        return lobe267(vec2((x-aim)/w,(drop-.60)/1.65))*smoothstep(.0,.38,drop);
      }
    ` + s.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 p267 = hp267;
      vec3 n267 = normalize(hn267);
      float y267 = p267.y;
      float side267 = 9.-abs(p267.x);
      float end267 = min(p267.z+9., 8.8-p267.z);
      float key267 = max(0., dot(n267, vec3(-.595,.748,.291)));
      float ao267 = .56 + .44*smoothstep(0.,.55,y267);
      vec3 lit267 = outgoingLight;
      vec3 tint267 = mix(vec3(.67,.78,.92),vec3(1.05,.993,.918),key267);
      vec3 res267 = lit267 * tint267 * (.70+.28*key267);
      ${type === "white" ? `
        if (p267.z < -8.986 && n267.z > .965) {
          // Analytic wall wash replaces the staircase in the low-res balcony shadow.
          float dx = abs(p267.x + 1.2);
          float dy = y267 - 2.55;
          float edge = length(max(vec2(dx-.95,dy),0.));
          float contact = .42+.58*smoothstep(0.,.148,edge);
          float gate = lobe267(vec2((p267.x+1.2)/.53,(y267-2.75)/.21));
          float a = pool267(p267.x,y267,-3.60,2.95) +
                    pool267(p267.x,y267,-6.70,2.95) +
                    pool267(p267.x,y267, 5.42,2.95);
          vec3 base = vec3(.200,.210,.222) * (.58+.42*smoothstep(0.,.81,abs(y267-2.98)));
          base += vec3(.59,.479,.323)*a + vec3(.048,.23,.151)*gate;
          base += vec3(.18,.210,.25)*smoothstep(3.12,4.12,y267);
          res267 = (base*.94+min(lit267,vec3(.64))*.06)*contact;
          ao267 *= .58+.42*smoothstep(0.,.95,side267);
        } else if (side267 < .014 && abs(n267.x) > .95) {
          float along = p267.z - (p267.x<0. ? 2.94 : 1.92);
          float spacing = p267.x<0. ? 2.30 : 2.26;
          float a = pool267(along,y267,0.,3.7) +
                  .86*(pool267(along,y267,spacing,3.7)+pool267(along,y267,-spacing,3.7));
          float streak = lobe267(vec2(0.,(y267-3.45)/.48));
          res267 = min(lit267,vec3(.8))*.19 + vec3(.118,.155,.208) +
                   a*vec3(.489,.390,.269) - streak*vec3(.05);
          ao267 *= .50+.50*smoothstep(0.,1.16,end267);
        } else if (p267.z > 8.74) {
          float x = p267.x;
          float a = pool267(x,y267,5.72,3.85)+pool267(x,y267,-5.72,3.85);
          res267 = lit267 * (.54+.31*key267) + a*vec3(.29,.226,.164);
          ao267 *= .5+.5*smoothstep(0.,1.1,side267);
        } else if (abs(p267.x) > 3.0 && abs(p267.x)<4.45 &&
                   min(abs(p267.z+4.2),abs(p267.z-6.9)) < .50 && abs(n267.y)<.5) {
          // Curved pillars catch a warm key from the track, a cool vertical rim and floor bounce.
          float face = dot(n267.xz,normalize(vec2(-sign(p267.x)*.85,-sign(p267.z)*.52)));
          float rim = pow(max(0.,-n267.x*sign(p267.x)*.92 + n267.z*.392),12.);
          res267 = mix(vec3(.074,.095,.120),vec3(.52,.489,.425),smoothstep(-.55,1.,face));
          res267 += vec3(.025,.114,.146)*rim + .14*min(lit267,vec3(.82));
          res267 *= .73+.27*smoothstep(.1,3.94,y267);
          res267 += vec3(.20,.226,.24)*exp2(-12.*y267);
        } else if (p267.z < -6.46 && y267 < 1.10) {
          float up = smoothstep(.35,1.0,n267.y);
          res267 = mix(lit267 * vec3(.50,.56,.62)*(.65+.35*y267),
                        vec3(.76,.726,.662),up);
          res267 += vec3(.152,.108,.066)*exp2(-11.*abs(.975-y267));
        } else if (y267 < .04 && abs(p267.z-4.2) < 2.15 && abs(p267.x)<2.14) {
          ao267 = 1.;
          res267 = lit267 * vec3(.44,.489,.54);
        } else if (y267 > 2.92 && p267.z < -6.54) {
          res267 = lit267 * mix(vec3(.39,.43,.48),vec3(.79,.82,.85),abs(n267.z));
        }
      ` : type === "slat" || type === "warm" ? `
        float x = p267.x;
        float a = pool267(x,y267,.94,2.5)+pool267(x,y267,2.85,2.5)+
                  pool267(x,y267,-.8,2.5)+pool267(x,y267,-2.94,2.5);
        res267 = lit267 * vec3(.60,.66,.70) + vec3(.184,.139,.083)*a;
      ` : "" }
      outgoingLight = max(vec3(0.), res267 * ao267);
      #include <opaque_fragment>
    `);
  };
}

// The two metal leaves stand in front of a real recessed vestibule. Batch all
// hardware and the vestibule into a single indexed mesh, shared with the floor reflection.
function galleryEntry267() {
  const entry = new T.Group();
  entry.name = "real267_glass_entry";
  entry.position.set(-1.2,0,-9);
  const pos=[], nor=[], rgb=[], finish=[], indices=[];
  function bake(geo,x,y,z,c,mode=0) {
    const base=pos.length/3, color = new T.Color(c);
    const {position:p,normal:n}=geo.attributes;
    for (let i=0;i<p.count;i++) {
      pos.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i));
      nor.push(n.getX(i),n.getY(i),n.getZ(i));
      rgb.push(color.r,color.g,color.b);
      finish.push(mode);
    }
    for (const i of geo.index.array) indices.push(base+i);
    geo.dispose();
  }
  const box=(x,y,z,w,h,d,c,m)=>bake(new T.BoxGeometry(w,h,d),x,y,z,c,m);
  const rod=(x,y,z,r,h,c,angle=0)=>bake(new T.CylinderGeometry(r,r,h,16).rotateX(angle),x,y,z,c,1);
  const metal=0x34404b, trim=0x88949b, dark=0x0e151a, nickel=0xc3c8ca;
  // Exterior light court, with parapet, fins and sunlit paving behind the glass.
  box(0,-.05,-2.5,7.0,.1,5.0,0xc6c3ba,3);
  box(0,1.9,-5.06,7.,4.,.1,0xd1eaff,2);
  box(0,.41,-4.72,7.,.82,.2,0xc4cbce);
  box(0,.83,-4.72,7.,.055,.28,0xe8e3d5);
  for(let i=-4;i<=4;i++) {
    box(i*.65+.21,1.80,-4.46,.095,3.6,.36,0x949994);
    box(i*.65+.218,1.80,-4.272,.074,3.6,.016,0xf5e4ca);
  }
  for (const s of [-1,1]) {
    box(1.17*s,1.28,-.64,.45,2.56,1.18,0x9eabb2);
    box(2.78*s,1.72,-2.61,.1,3.45,4.9,0xbdc7c9);
    box(1.57*s,1.54,-2.45,.24,3.1,.48,0xe2ded2);
  }
  box(0,3.19,-2.31,5.6,.1,4.6,0xced5d6);
  box(0,2.68,-.71,2.45,.26,1.22,0x738189);
  box(0,2.531,-.61,1.42,.04,.048,0xfff4d1,2);
  // Dark reveal, machined silver edging and threshold.
  // Double-return jambs with an inner reveal, gasket and a brushed outer cap.
  box(0,2.49,-.005,2.02,.167,.18,metal,1);
  box(0,2.523,.138,2.078,.108,.146,metal,1);
  box(0,2.478,.203,2.062,.016,.019,trim,1);
  box(0,2.566,.213,2.091,.009,.007,nickel,1);
  box(0,2.454,.121,1.81,.023,.168,dark);
  for(const s of [-1,1]){
    box(.985*s,1.225,.116,.108,2.45,.177,metal,1);
    box(.948*s,1.225,.205,.016,2.45,.012,nickel,1);
    box(1.026*s,1.225,.204,.012,2.45,.014,trim,1);
    box(.918*s,1.205,.142,.023,2.41,.121,dark,1);
    box(.893*s,1.205,.124,.022,2.41,.064,trim,1);
    box(.985*s,.092,.213,.109,.184,.012,trim,1);
  }
  box(0,2.398,.006,1.80,.032,.132,dark,1);
  box(0,2.53,.09,1.98,.013,.012,trim,1);
  box(0,.014,.014,1.91,.028,.28,trim,1);
  box(0,.03,.10,1.73,.013,.018,dark,1);
  box(0,.03,.045,1.73,.013,.015,dark,1);
  for (const s of [-1,1]) {
    box(.948*s,1.203,-.005,.124,2.406,.18,metal,1);
    box(.985*s,1.21,.09,.015,2.42,.014,trim,1);
    box(.873*s,1.202,-.022,.032,2.334,.161,dark,1);
    box(.829*s,1.204,-.032,.056,2.344,.086,trim,1);
    box(.027*s,1.204,-.032,.041,2.344,.086,metal,1);
    box(.048*s,1.204,.015,.008,2.344,.012,nickel,1);
    box(.424*s,2.342,-.032,.752,.068,.086,trim,1);
    box(.424*s,.097,-.032,.752,.13,.086,metal,1);
    box(.424*s,.149,.012,.74,.012,.008,nickel,1);
    // Narrow rubber gaskets leave the aperture clear.
    for (const x of [.053,.796]) box(s*x,1.235,-.035,.011,2.148,.026,dark);
    for (const h of [.28,1.19,2.13]) rod(.858*s,h,.04,.018,.14,nickel);
    // Paired pull bars, front and back, with through-glass mounting bosses.
    for (const h of [.785,1.437]) {
      rod(.147*s,h,-.038,.037,.072,metal,Math.PI/2);
      rod(.147*s,h,-.036,.018,.232,nickel,Math.PI/2);
    }
    for(const z of [.084,-.154]) {
      rod(.147*s,1.111,z,.023,.846,nickel);
      rod(.147*s,1.111,z,.024,.478,metal);
    }
    box(.686*s,2.315,.05,.254,.062,.065,metal,1);
    box(.615*s,2.367,.069,.226,.018,.024,nickel,1);
  }
  // Recessed wall washers under the balcony and dark metal baseboard along the walls.
  for(const x of [-6.7,-3.60,5.42]) {
    box(x+1.2,2.942,.53,.32,.023,.165,dark);
    box(x+1.2,2.925,.53,.254,.014,.101,0xffe9bf,2);
  }
  for (const s of [-1,1]) {
    // Continuous shadow reveal and angled cap. The entry is offset by -1.2 m.
    box(1.2+s*8.987,.048,8.9,.025,.096,17.80,0x434d56,1);
    box(1.2+s*8.978,.100,8.9,.019,.01,17.80,trim,1);
    const corner12=1.2+s*8.9745;
    for(const [edge12,z12,dir12] of [[s*1.009,0,1],[1.2+s*3.75,17.8,-1]]){
      const mid12=(corner12+edge12)*.5,len12=Math.abs(corner12-edge12);
      box(mid12,.048,z12+dir12*.014,len12,.096,.028,0x434d56,1);
      box(mid12-s*.003,.100,z12+dir12*.024,len12-.006,.010,.019,trim,1);
    }
  }
  box(0,2.755,.109,.612,.256,.217,metal,1);
  box(0,2.755,.206,.625,.266,.034,dark,1);
  box(0,2.755,.226,.591,.239,.016,trim,1);
  for(const s of [-1,1]){
    box(s*.191,2.911,.097,.028,.078,.04,metal,1);
    box(s*.311,2.755,.119,.014,.136,.126,0x007849,2);
  }
  box(0,2.755,.236,.566,.219,.012,0xe0ffe9,2);
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("normal",new T.Float32BufferAttribute(nor,3));
  geo.setAttribute("entryColor",new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute("finish",new T.Float32BufferAttribute(finish,1));
  geo.setIndex(indices);
  const frame = new T.ShaderMaterial({
    vertexShader:`
      attribute vec3 entryColor;
      attribute float finish;
      varying vec3 tone, p, n, toEye;
      varying float kind;
      void main(){
        tone=entryColor; p=position; n=normal; kind=finish;
        vec4 w=modelMatrix*vec4(position,1.);
        toEye=transpose(mat3(modelMatrix))*(cameraPosition-w.xyz);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      varying vec3 tone,p,n,toEye;
      varying float kind;
      void main(){
        vec3 N=normalize(n), V=normalize(toEye);
        float light=.38+.70*max(dot(N,vec3(-.61,.73,.313)),0.);
        vec3 c=tone*light;
        if(kind>.5 && kind<1.5) {
          vec3 r=reflect(-V,N);
          float grazing=pow(1.-clamp(dot(V,N),0.,1.),4.);
          float band=smoothstep(.84,1.,cos(r.y*10.-1.));
          float side=pow(max(0.,dot(r,normalize(vec3(-.68,.15,.62)))),7.);
          float rim=pow(max(0.,dot(r,normalize(vec3(.84,-.13,.42)))),16.);
          float stripe=exp2(-74.*abs(r.y-.035));
          c=tone*(.16+.34*light+.48*band+.75*side)+
            vec3(.76,.86,.96)*(.18*grazing+.36*rim+.10*stripe);
        } else if(kind>=1.5 && kind<2.5){
          c=tone*1.14;
        } else if(kind>2.5){
          float sun=smoothstep(.18,.85,fract((p.x-.36*p.z+.35)/.65));
          c=tone*mix(.82,1.63,smoothstep(.02,2.4,-p.z))*(.77+.23*sun)*vec3(1.42,1.13,.86);
        }
        if(p.z<-.18 && kind<2.5){
          float court=smoothstep(.18,1.7,-p.z);
          c*=mix(vec3(1.),vec3(1.52,1.16,.86),court);
          c+=vec3(.425,.297,.175)*(.4+.60*court)*(.84+.16*N.y);
        }else if(kind>.5 && kind<1.5 && p.y<2.61 && abs(p.x)<1.09){
          float edge=abs(abs(p.x)-.87);
          float spill=.095+.41*abs(N.x)+.21*abs(N.y)+.20*exp2(-12.*edge);
          c+=vec3(1.,.614,.30)*spill*(1.-.72*smoothstep(.11,.23,p.z));
        }
        c+=vec3(.006,.117,.059)*exp2(-dot(p.xy*vec2(1.7,0.)+vec2(0.,(p.y-2.755)*4.),p.xy*vec2(1.7,0.)+vec2(0.,(p.y-2.755)*4.)))*smoothstep(-.55,.06,p.z);
        c*=mix(.6,1.,max(smoothstep(.02,.24,p.y),step(2.5,kind)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,fog:false
  });
  entry.add(new T.Mesh(geo,frame));
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,fog:false,
    vertexShader:`
      varying vec2 st;
      varying vec3 eye;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        st=uv; eye=transpose(mat3(modelMatrix))*(cameraPosition-w.xyz);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      varying vec2 st;
      varying vec3 eye;
      void main(){
        vec3 v=normalize(eye);
        float f=pow(1.-clamp(v.z,0.,1.),4.);
        vec2 edge=min(st,1.-st)*vec2(.744,2.14);
        float seal=1.-smoothstep(.001,.022,min(edge.x,edge.y));
        float stripe=1.-smoothstep(.015,.017,abs(st.y-.464));
        stripe+=1.-smoothstep(.002,.004,abs(st.y-.491));
        float t=st.x*.46+st.y+v.x*.81;
        float sky=smoothstep(.38,.389,t)*(1.-smoothstep(.39,.7,t));
        float bar=1.-smoothstep(.003,.009,abs(st.y-.845+v.y*.67+v.x*.085));
        vec3 col=mix(vec3(.025,.077,.115),vec3(.09,.26,.32),st.y);
        col+=vec3(.22,.31,.33)*sky+vec3(.51,.49,.44)*bar;
        col+=vec3(.44,.245,.094)*(.47+.53*st.y);
        col=mix(col,vec3(.82,.91,.91),stripe);
        gl_FragColor=vec4(mix(col,vec3(.018,.035,.05),seal),
          clamp(.29+.38*f+.22*stripe+.48*seal+.11*sky,.0,1.));
        #include <colorspace_fragment>
      }`
  });
  const sheet = new T.PlaneGeometry(.754,2.148);
  for(const s of [-1,1]) {
    const pane = new T.Mesh(sheet,glass);
    pane.position.set(.424*s,1.235,-.033);
    pane.renderOrder=-2;
    entry.add(pane);
  }
  // One high-contrast backlit escape pictogram. No platform-dependent icon fonts.
  const board=document.createElement("canvas");
  board.width=512;board.height=192;
  const c=board.getContext("2d",{willReadFrequently:true});
  c.fillStyle="#008953";c.fillRect(0,0,512,192);
  c.save();c.translate(6,0);c.scale(192/126,192/126);
  const pictogram23=[["M79 44 Q86 39 91 45 L81 72 Q76 77 71 73 Z", "8"], ["M88 45 L104 60 L126 51", "8.6"], ["M80 44 L62 47 L52 63", "8.6"], ["M77 73 L98 82 L96 107", "10.4"], ["M72 73 L62 94 L37 97", "10.4"]];
  function figure23(color){
    c.save();c.translate(6,0);c.fillStyle=c.strokeStyle=color;
    c.lineJoin=c.lineCap="round";c.beginPath();c.arc(93,27,9.6,0,Math.PI*2);c.fill();
    for(const [i,[d,w]] of pictogram23.entries()){
      const path=new Path2D(d);c.lineWidth=+w;
      if(!i)c.fill(path);c.stroke(path);
    }
    c.restore();
  }
  c.fillStyle="#f0fff6";c.fillRect(116,14,48,98);figure23("#f0fff6");
  c.beginPath();c.rect(116,14,48,98);c.clip();figure23("#008953");c.restore();
  c.strokeStyle="#f0fff6";c.lineWidth=18;c.lineJoin=c.lineCap="round";
  c.beginPath();c.moveTo(310,101);c.lineTo(389,25);c.lineTo(468,101);
  c.moveTo(389,27);c.lineTo(389,165);c.stroke();
  const map=new T.CanvasTexture(board);
  map.colorSpace=T.SRGBColorSpace;
  const emergency=new T.Mesh(new T.PlaneGeometry(.551,.205),new T.MeshBasicMaterial({map,fog:false}));
  emergency.position.set(0,2.755,.244);
  emergency.material.color.setScalar(1.59);
  const aura=new T.Mesh(new T.PlaneGeometry(1.77,.85),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;void main(){
      vec2 r=max(abs(st-.5)-vec2(.142,.093),0.)*vec2(1.8,.95);
      float energy=.13*exp(-12.*length(r))+.07*exp(-4.*length(r));
      gl_FragColor=vec4(vec3(.03,.80,.395),energy);
    }`
  }));
  aura.position.set(0,2.755,.249);entry.add(aura);
  entry.add(emergency);
  return entry;
}

let probeTools;
async function readyProbe(T,world){
  const r=world.renderer;
  const n=matchMedia("(max-width: 760px), (pointer: coarse)").matches?64:128;
  const pm=new T.PMREMGenerator(r);
  const target=new T.WebGLCubeRenderTarget(n,{
   type:r.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,
   minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  // Allocate and warm just the filtering pipeline; no hall scene is captured here.
  pm.compileCubemapShader();
  await nextBatch();
  target.clear(r,true,true,true);
  const env=pm.fromCubemap(target.texture);
  probeTools={target,env,pm};
}
function hallFinish(T,world){
 const renderer=world.renderer;
 const small=W4.software||W4.hallFast||matchMedia("(max-width: 760px), (pointer: coarse)").matches;
 const size=small?64:128, N=small?64:256;
 const stats=W4.hallStats={probe:size,noise:N,materials:0,captures:0,small};
 const palette={
   white:[0,.76,.01],slat:[1,.52,.23],metal:[2,.255,.77],grey:[3,.66,.035],
   warm:[4,.69,.03],dark:[5,.47,.39],black:[6,.42,.34],seat:[7,.94,0],
   chute:[8,.209,.055],floor:[9,.49,.01],trim:[10,.36,.59],matte:[11,.86,0]
 };
 // Tileable value noise: broad variation, surface grain, and two signed slope channels.
 const bytes=new Uint8Array(N*N*4), heights=new Float32Array(N*N);
 let seed=122212;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const index=(x,y)=>(x&(N-1))+N*(y&(N-1));
 const smooth=t=>t*t*(3-2*t);
 for(let s=4;s<=N;s*=2){
   const v=Float32Array.from({length:s*s},()=>rand()-.5);
   const get=(x,y)=>v[(x&(s-1))+s*(y&(s-1))];
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
     const a=x*s/N,b=y*s/N,i=a|0,j=b|0,u=smooth(a-i),w=smooth(b-j);
     let h=((1-u)*get(i,j)+u*get(i+1,j))*(1-w)+((1-u)*get(i,j+1)+u*get(i+1,j+1))*w;
     heights[x+N*y]+=h*(s===4?.55:s===8?.36:s===N?.3:.155);
   }
 }
 const bt=v=>Math.max(0,Math.min(255,Math.round(127.5+v*255)));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let i=index(x,y);
   bytes[i*4]=bt(heights[i]);bytes[i*4+1]=rand()*255;
   bytes[i*4+2]=bt(heights[index(x+1,y)]-heights[index(x-1,y)]);
   bytes[i*4+3]=bt(heights[index(x,y+1)]-heights[index(x,y-1)]);
 }
 const grain=new T.DataTexture(bytes,N,N);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
 const mats=new Set();
 const reflect4={value:W4.quality4<5};
 function finish(src,style){
   if(!palette[style])return src;
   const [kind,roughness,metalness]=palette[style];
   const m=new T.MeshStandardMaterial({
     color:src.color.clone(), map:src.map, vertexColors:src.vertexColors,
     side:src.side, lightMap:src.lightMap,lightMapIntensity:src.lightMapIntensity,
     fog:false,roughness,metalness,envMapIntensity:src.lightMap?(kind===9?.38:kind===0?.23:.319):.91
   });
   const keep=style==='seat'||style==='floor';
   if(style==="floor")m.transparent=src.transparent;
   m.customProgramCacheKey=()=>"hall-pbr-40/"+(keep?style:'surface');
   m.onBeforeCompile=(s,r)=>{
     if(keep)src.onBeforeCompile(s,r);
     s.uniforms.hReflect4=reflect4;
     s.uniforms.hGrain={value:grain};
     s.uniforms.hKind={value:kind};
     s.uniforms.standPowerFloor=standPower1222;
     const vary='varying vec3 hP; varying vec3 hN;\n';
     s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       hP=(modelMatrix*vec4(position,1.)).xyz-vec3(60.,0.,-60.);
       hN=normalize(mat3(modelMatrix)*normal);
     `);
     s.fragmentShader=vary+`
       uniform bool hReflect4;
       uniform sampler2D hGrain;
       uniform float hKind;
       uniform float standPowerFloor;
       float gaussH(vec2 a){return exp2(-dot(a,a));}
       
       float barReflectionH(vec2 floorP,vec2 eye,vec2 lamp,float width,float span){
         vec2 d=lamp-eye; float len=max(.12,length(d));
         vec2 axis=d/len;
         vec2 q=vec2(dot(floorP-eye,vec2(axis.y,-axis.x))/width,
                     dot(floorP-lamp,axis)/span);
         return exp2(-dot(q,q));
       }
       float edgeH(vec2 p,vec2 d){return length(max(abs(p)-d,0.));}
       // H_DECL
       // World units. Integrate narrow grooves over a pixel to prevent shimmer.
       float hair40(float distM,float halfWidth,float px){
         return (1.-smoothstep(halfWidth-.5*px,halfWidth+.5*px,abs(distM)))*min(1.,2.*halfWidth/px);
       }
       float stone40(vec2 cell){
         vec3 q=fract(cell.xyx*vec3(.1137,.1057,.0973));
         q+=dot(q,q.yzx+33.33);
         return fract((q.x+q.y)*q.z)-.5;
       }
       float trough40(float v,float pitch){
         return mod(v+.5*pitch,pitch)-.5*pitch;
       }
     `+s.fragmentShader
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 hEye=cameraPosition-vec3(60.,0.,-60.);
       vec3 hView=normalize(hEye-hP);
       vec3 hNor=normalize(hN);
       vec3 hAbs=abs(hNor);
       vec2 hUV=hAbs.y>.78?hP.xz:vec2(hAbs.x>hAbs.z?hP.z:hP.x,hP.y);
       vec2 hCol=vec2(abs(hP.x)-3.6,hP.z-6.9), hFront=vec2(abs(hP.x)-3.9,hP.z+4.2);
       bool pillar=hKind==0. && min(length(hCol),length(hFront))<.49 && hAbs.y<.55;
       // Reception counter extents from real.bin. Neither band may reach a wall.
       bool deskH=hKind==0. && ((hP.z< -6.48 && hP.z> -7.28 && hP.y<1.075 &&
             ((hP.x> -4.65 && hP.x< -2.50)||(hP.x>.10 && hP.x<2.00))) ||
             (hP.z>8.9 && hP.z<9.49 && hP.y<.905 && hP.x>.23 && hP.x<3.74));
       bool hallSide12=hKind==0. && abs(abs(hP.x)-9.)<.005 && hAbs.x>.998 && hP.x*hNor.x<0.;
       bool facing12=hallSide12 || (hKind==0. && hAbs.z>.998 &&
           ((abs(hP.z+9.)<.005 && hNor.z>0.)||(abs(hP.z-8.8)<.005 && hNor.z<0.)));
       bool slideH=hKind==8. || (hKind==0. && hP.x>6. && hP.x<8.81 && hP.z<2.7 && hP.z> -6.4);
       if(pillar)hUV.x=atan(hP.x-sign(hP.x)*(hP.z>0.?3.6:3.9),hP.z-(hP.z>0.?6.9:-4.2))*.47;
       vec4 hT=texture2D(hGrain,hUV*(hKind==1.?vec2(5.4,.24):vec2(.49)));
       vec4 hFine=texture2D(hGrain,hUV*3.86+vec2(.21,.44));
       float hVar=hT.x-.5, hMicro=hFine.y-.5;
       diffuseColor.rgb*=1.+hVar*(hKind==1.?.26:.045)+hMicro*.038;
       if(hKind==1.)diffuseColor.rgb*=vec3(.81,.765,.725);
       if(hKind==7.)diffuseColor.rgb*=vec3(1.,.93,.88)*(.92+.14*hFine.r);
       
       vec2 fl=hP.xz;
       float radH=length(fl-vec2(0.,4.2));
       float inlay=1.-smoothstep(2.099-fwidth(radH)*.55,2.101+fwidth(radH)*.55,radH);
       vec4 chips=texture2D(hGrain,hUV*1.81);
       float clouds=hVar*.72+(chips.x-.5)*.45+(chips.y-.5)*.055;
       if(hKind==9.){
         vec3 slab=vec3(.080,.077,.078)*(1.+clouds*.40+.078*hMicro);
         diffuseColor.rgb=mix(slab,vec3(.727,.672,.657)*(1.+clouds*.035),inlay);
       }
       // Fine mineral plaster above a flush row of large satin protective panels.
       // Metre-space grout and edge relief stay continuous where wall triangles meet.
       float low12=0.,lip12=0.;
       if(facing12){
         vec2 aa12=clamp(fwidth(hUV),vec2(.0005),vec2(.04));
         float span12=hallSide12?17.8/12.:1.5;
         float joint12=(fract((hUV.x+9.)/span12+.5)-.5)*span12;
         float cap12=hP.y-.92;
         low12=1.-smoothstep(-aa12.y,aa12.y,cap12);
         float gap12=(1.-smoothstep(.0007,.002+aa12.x*.72,abs(joint12)))*min(1.,.003/aa12.x);
         float line12=(1.-smoothstep(.0008,.002+aa12.y*.72,abs(cap12)))*min(1.,.004/aa12.y);
         lip12=(1.-smoothstep(.0005,.0017+aa12.y,abs(cap12+.004)))*min(1.,.004/aa12.y);
         vec3 face12=mix(vec3(1.),vec3(.887,.898,.907),low12);
         diffuseColor.rgb*=face12*(1.+clouds*.275+(hFine.r-.5)*.10+hMicro*.045);
         diffuseColor.rgb*=1.-.245*gap12*low12-.31*line12+.075*lip12;
       }
       // H_COLOR
       vec2 px40=clamp(fwidth(hUV),vec2(.00042),vec2(.06));
       float cut40=0., high40=0., grain40=0., rail40=0.;
       bool soffit40=hKind==0.&&hP.z< -6.59&&abs(hP.y-2.95)<.003&&hNor.y<-.99;
       if(facing12){
         // Cast panels. A narrow return catches light on one edge of the recess.
         vec2 dims=vec2(hallSide12?17.8/12.:1.5,2.03);
         vec2 st=hUV+vec2(9.,-.92);
         vec2 delta=(fract(st/dims+.5)-.5)*dims;
         vec2 seams=abs(delta);
         float rise=1.-low12;
         vec2 bolt=seams-vec2(.146,.188);
         float coverage=length(px40);
         float hole=hair40(length(bolt),.014,coverage);
         float glint=hair40(length(bolt-vec2(.001,.003))-.014,.0025,coverage);
         cut40=rise*(.54*hair40(delta.x,.0038,px40.x)+.51*hole+
                .49*hair40(delta.y,.0035,px40.y)*step(1.,hP.y));
         high40=rise*(.12*glint+.11*hair40(delta.x-.006,.0025,px40.x)+
                   .14*hair40(delta.y-.006,.0025,px40.y));
         float pour=stone40(floor(st/dims));
         float streak=texture2D(hGrain,hUV*vec2(1.43,.093)+pour).r-.5;
         grain40=.14*pour+.28*streak+.11*(hFine.r-.5);
         diffuseColor.rgb*=1.+grain40*mix(.38,1.,rise);
         rail40=1.-smoothstep(.093-px40.y,.093+px40.y,hP.y);
       }else if(hKind==1.){
         // Quarter-sawn oak. Different figure and amber tint on each rib.
         float u=hP.x-(hP.z<0.?.4075:-3.6325);
         float board=stone40(vec2(floor(u*10.+.5),7.));
         float across=trough40(u,.1);
         float drift=texture2D(hGrain,vec2(hP.x*.61,hP.y*.126)).r;
         float rings=texture2D(hGrain,vec2(across*9.7+board+drift*.072,hP.y*.148+board)).r-.5;
         grain40=rings*.55+board*.34+hVar*.25;
         high40=.084*hair40(abs(across)-.026,.00165,px40.x)*hAbs.z;
         diffuseColor.rgb*=vec3(1.21,1.,.85)*(1.+grain40);
       }else if(pillar){
         float v=trough40(hP.y-.14,1.39);
         cut40=.61*hair40(v,.0048,px40.y)+.26*hair40(trough40(hUV.x,1.47655),.0032,px40.x);
         high40=.19*hair40(v-.008,.0031,px40.y);
         rail40=hair40(hP.y-.051,.012,px40.y);
         diffuseColor.rgb*=1.+.15*clouds;
       }else if(deskH){
         bool stoneTop=hP.y>(hP.z<0.?.999:.843);
         if(stoneTop){
           // Honed stone surface continues around the rounded overhang.
           float mineral=texture2D(hGrain,vec2(hUV.x-.36*hUV.y,hUV.y)*vec2(.45,1.78)).r;
           float veins=1.-smoothstep(.012,.075,abs(mineral-.54-.17*hVar));
           diffuseColor.rgb*=vec3(.944,.984,1.055)*(1.+.24*clouds-.083*veins+.13*hMicro);
         }else{
           diffuseColor.rgb*=vec3(1.,.966,.912)*(1.+.12*clouds);
         }
       }else if(hKind==9.){
         vec2 joint=(fract((fl+vec2(.30,.50))/1.50+.5)-.5)*1.50;
         float slab=stone40(floor((fl+vec2(.30,.50))/1.50));
         cut40=.52*max(hair40(joint.x,.0037,px40.x),hair40(joint.y,.0037,px40.y));
         high40=.093*max(hair40(joint.x-.006,.002,px40.x),hair40(joint.y-.006,.002,px40.y));
         grain40=clouds*.22+.114*slab+.098*hMicro;
         diffuseColor.rgb*=1.+grain40*(1.-inlay);
       }
     `)
     .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       if(facing12)roughnessFactor=mix(.808,.584,low12)-.08*lip12;
       if(pillar)roughnessFactor=.345;
       if(deskH)roughnessFactor=hNor.y>.4?.196:.43;
       if(slideH)roughnessFactor=.196;
       roughnessFactor=clamp(roughnessFactor+hVar*.145+hMicro*.065,.125,.97);
       
       if(hKind==9.)roughnessFactor=mix(.47+clouds*.33,.22+clouds*.14,inlay);
       // H_ROUGH
       if(facing12)roughnessFactor=mix(clamp(.72+grain40*.51,.46,.91),.36,rail40);
       if(hKind==1.)roughnessFactor=clamp(.42+grain40*.4,.24,.68);
       if(hKind==9.)roughnessFactor=mix(clamp(.393+clouds*.31+grain40*.38+cut40*.24,.245,.72),roughnessFactor,inlay);
       if(deskH&&hP.z<0.)roughnessFactor=hP.y>.999?.219+clouds*.14:.458+clouds*.08;
     `)
     .replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       vec3 hDx=normalize(cross(abs(hNor.y)>.78?vec3(0.,0.,1.):vec3(0.,1.,0.),hNor));
       vec2 hSlope=(hFine.ba-.5)*.61+(hT.ba-.5)*.34;
       float hBump=hKind==9.?.036:hKind==7.?.08:(pillar||slideH||deskH)?.007:.022;
       if(facing12)hBump=mix(.063,.037,low12);
       normal=normalize(normal+mat3(viewMatrix)*(hDx*hSlope.x+cross(hDx,hNor)*hSlope.y)*hBump);
     `)
     // Use the baked diffuse term once. Add a local track-light key and the hall's
     // prefiltered radiance through Three's GGX material functions.
     .replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace(
       'radiance += getIBLRadiance(', 'if(hReflect4)radiance += getIBLRadiance(')
       .replace('vec3 lightMapIrradiance =',`
         // The original six foot shadows are baked into the floor chart.
         // Interpolate only their footprints, leaving the tile texture and new contacts intact.
         if(hKind==9. && hP.x>2.46 && hP.x<5.44 && hP.z<2.13){
           vec2 peg40=hP.z< -3.?
             (hP.x<3.5?vec2(2.9,-5.4):hP.x<4.55?vec2(4.1,-5.9):vec2(5.,-6.2)):
             vec2(4.5,hP.z<-.3?-1.:hP.z<1.05?.4:1.7);
           vec2 delta40=hP.xz-peg40;
           float r40=length(delta40);
           if(r40<.413){
             vec2 axis40=vec2(-.01279554,.01279509);
             vec2 uv40=vLightMapUv-axis40*delta40;
             vec2 h40=vec2(.394*axis40.x,0.),v40=vec2(0.,.394*axis40.y);
             vec3 hFill40=mix(texture2D(lightMap,uv40-h40).rgb,texture2D(lightMap,uv40+h40).rgb,clamp(.5+delta40.x/.788,0.,1.));
             vec3 vFill40=mix(texture2D(lightMap,uv40-v40).rgb,texture2D(lightMap,uv40+v40).rgb,clamp(.5+delta40.y/.788,0.,1.));
             lightMapTexel.rgb=mix(.5*(hFill40+vFill40),lightMapTexel.rgb,smoothstep(.222,.413,r40));
           }
         }
         // Two 19 m side charts have just 373 texels along Z. Reconstruct the
         // balcony penumbra in physical space, retaining the irradiance either side.
         if(hallSide12){
           float edge12=(hP.x<0.?-7.43:-7.47)+.308*hP.y;
           float dz12=hP.z-edge12;
           if(abs(dz12)<.39 && hP.y<3.12){
             vec2 seamUV12=vLightMapUv-vec2(0.,dz12*.012796);
             vec2 off12=vec2(0.,.305*.012796);
             vec3 shade12=texture2D(lightMap,seamUV12-off12).rgb;
             vec3 fill12=texture2D(lightMap,seamUV12+off12).rgb;
             float width12=mix(.236,.134,smoothstep(.12,2.94,hP.y));
             float mix12=smoothstep(-width12,width12,dz12);
             float weight12=(1.-smoothstep(.18,.39,abs(dz12)))*(1.-smoothstep(2.94,3.12,hP.y));
             lightMapTexel.rgb=mix(lightMapTexel.rgb,mix(shade12,fill12,mix12),weight12);
           }
         }
         vec3 lightMapIrradiance =`))
     .replace('#include <lights_fragment_begin>',`
       vec3 geometryPosition=-vViewPosition, geometryNormal=normal;
       vec3 geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
       vec3 irradiance=vec3(.052), radiance=vec3(0.),iblIrradiance=vec3(0.),clearcoatRadiance=vec3(0.);
       #ifndef USE_LIGHTMAP
         irradiance+=vec3(2.05,1.99,1.94);
       #endif
       vec3 hKey=vec3(clamp(hP.x*.72,-6.8,6.8),4.73,clamp(hP.z*.57,-6.,7.7))-hP;
       IncidentLight hLight;
       hLight.color=vec3(.43,.392,.361);
       if(hKind==0.){
         float keyWeight=deskH?1.26:pillar?.52:slideH?.78:.56;
         hLight.color*=keyWeight;
       }
       hLight.direction=normalize(mat3(viewMatrix)*hKey);
       hLight.visible=true;
       RE_Direct(hLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
     `)
     .replace('#include <opaque_fragment>',`
       vec3 hSpec=reflectedLight.indirectSpecular+reflectedLight.directSpecular;
       vec3 hRefl=reflect(-hView,hNor);
       if(pillar){
         float roll=dot(hNor,normalize(vec3(-sign(hP.x),0.,-.28*sign(hP.z))));
         outgoingLight=mix(outgoingLight,vec3(.122,.141,.167)*(.69+.32*roll),.35)+hSpec*.32;
         outgoingLight+=vec3(.128,.107,.088)*pow(abs(hRefl.x),14.);
       }
       if(hKind==1.)outgoingLight*=.74+.22*abs(hNor.z);
       if(slideH)outgoingLight+=vec3(.11,.12,.14)*pow(max(0.,hRefl.y),6.);
       
       if(hKind==9.){
         vec2 eye=hEye.xz;
         vec2 d=fl-eye;
         float hDist=length(d), elev=max(hEye.y,.3);
         vec2 distort=(chips.ba-.5)*.115+(hT.ba-.5)*.18;
         vec2 fp=fl+distort*mix(1.64,.68,inlay);
         vec4 scuff=texture2D(hGrain,vec2(dot(fl,vec2(.79,.61))*.76,dot(fl,vec2(-.61,.79))*4.25));
         float fleck=clamp(.69+1.52*(scuff.g-.5)+.83*(chips.g-.5)+1.36*hMicro,.16,1.94);
         float sheen=clamp(.84-clouds*.72,.45,1.20);
         vec2 dir=d/max(hDist,.01);
         float spread=.16+.071*hDist+.15*clouds;
         vec3 shine=vec3(0.);
         if(hReflect4){
         // Separate images of the warm and cool strips elongate along the view direction.
         for(int j=0;j<4;j++){
           float side=j%2==0?1.:-1.;
           vec2 col=j<2?vec2(3.6*side,6.9):vec2(3.9*side,-4.2);
           float front=j<2?-1.:1.;
           vec2 cool=col+vec2(-.323*side,.345*front);
           vec2 warm=col+vec2(.14*side,.445*front);
           vec2 V=normalize(eye-col);
           float facing=smoothstep(-.25,.63,V.y*front);
           float halo=exp2(-2.*abs(length(fl-col)-.47));
           shine+=vec3(.053,.042,.03)*halo;
           shine+=facing*vec3(.037,.166,.25)*barReflectionH(fp,eye,cool,.185+clouds*.12,2.74);
           shine+=facing*vec3(.246,.154,.09)*barReflectionH(fp,eye,warm,.154+clouds*.08,2.55);
         }
         // Ceiling strip footprints and the individual pools under the mural.
         vec2 above=fp+(d/elev)*4.73;
         vec2 delta=vec2(abs(above.x),abs(mod(above.y+.82,3.5)-1.75));
         float line=exp2(-pow(delta.y/max(.18,spread*1.95),2.))*(1.-smoothstep(8.,10.,delta.x));
         shine+=vec3(.10,.085,.078)*line*(.27+.26*inlay);
         vec2 lines=vec2((fp.x-eye.x)*((9.35-eye.y)/max(.01,abs(fp.y-eye.y)))+eye.x,fp.y-4.5);
         float slot=clamp(floor(lines.x/1.04+.50),-3.,3.);
         float slide=.19*sin(2.18*slot+.43)+.063*cos(4.5*slot);
         float width=.079+.038*cos(2.66*slot-1.08)+clouds*.035;
         float sliver=(lines.x-1.04*slot-slide)/max(width,.029);
         float energy=.85+.38*sin(3.62*slot+2.7)+.14*cos(slot);
         float run=lines.y+.46*sin(1.91*slot-.5);
         float beam=(exp2(-sliver*sliver)+.08*exp2(-.09*sliver*sliver))*smoothstep(.42,.91,dir.y);
         shine+=vec3(.47,.385,.323)*energy*beam*exp2(-.12*run*run)*(.12+.85*inlay)*fleck;
         // The concrete shows the diffuse spill of the two counter toe kicks.
         for(int k=0;k<2;k++){
           vec2 foot=vec2(k==0?-3.575:1.05,-6.62);
           shine+=vec3(.115,.078,.043)*barReflectionH(fp,eye,foot,.68,1.25);
         }
         
         shine+=vec3(.427,.319,.20)*barReflectionH(fp,eye,vec2(-1.2,-9.),.73,3.95)*(.50+.53*fleck);
         }
         float breakUp=.87+.34*hT.g+.24*hFine.g+.36*(chips.r-.5);
         vec3 lacquer=mix(outgoingLight,vec3(.61,.54,.545),.64);
         vec3 pavement=outgoingLight*(.875+.144*(chips.g-.5)+.09*hMicro);
         outgoingLight=mix(pavement,lacquer,inlay)+shine*sheen*breakUp;
         
         float wallD=min(9.-abs(fl.x),min(9.+fl.y,abs(8.8-fl.y)));
         float colD=min(length(hCol),length(hFront))-.476;
         float deskD=min(edgeH(fl-vec2(-3.575,-6.9),vec2(1.025,.302)),edgeH(fl-vec2(1.05,-6.9),vec2(.90,.302)));
         float benchD=min(edgeH(fl-vec2(1.99,9.22),vec2(1.72,.217)),edgeH(fl-vec2(-1.91,9.56),vec2(1.71,.371)));
         float standD=edgeH(fl-vec2(0.,.085),vec2(1.12,.27));
         float aoD=min(min(standD,deskD),min(benchD,min(colD,wallD)));
         float A=.32+.68*smoothstep(-.01,.145,aoD);
         A*=.72+.28*smoothstep(.0,.39,aoD);
         outgoingLight*=A;
         // Feather the projected opening and its mullion shadows over the first tiles.
         if(fl.y< -4.25){
           float distanceIntoHall=max(0.,fl.y+9.);
           float lateral=fl.x+1.20+.12*distanceIntoHall;
           float spread=.048+.18*distanceIntoHall;
           float windowLight=1.-smoothstep(.84-spread,.85+spread,abs(lateral));
           float mullion=mix(.45,1.,smoothstep(.008,.055+.16*distanceIntoHall,abs(lateral)));
           float sunGround=exp2(-.76*distanceIntoHall*distanceIntoHall);
           float bounce=exp2(-1.14*lateral*lateral-.39*distanceIntoHall*distanceIntoHall);
           outgoingLight+=vec3(.72,.456,.239)*(.67*windowLight*sunGround*mullion+.18*bounce)*
                 (.97+.135*(chips.g-.5)+.069*hMicro);
         }
         outgoingLight+=vec3(.061,.034,.016)*exp2(-16.*min(benchD,deskD));
         outgoingLight+=vec3(.26,.162,.097)*exp2(-19.*abs(colD));
         // recess light from the inlaid cyan routes
         vec2 cP=vec2(abs(fl.x)-6.54,fl.y+.7);
         vec2 sP=vec2(fl.x+6.9,fl.y-3.5);
         float neon=min(max(abs(abs(cP.y)-1.30),max(abs(cP.x)-2.04,0.)) + step(fl.x,0.)+smoothstep(.24,.63,cP.y)*smoothstep(1.26,2.04,-cP.x),
           max(abs(abs(sP.y)-1.1),max(abs(sP.x)-1.5,0.)));
         outgoingLight+=vec3(.001,.077,.144)*exp2(-25.*neon);
         vec2 edgeKick=abs(fl-vec2(0.,.084))-vec2(1.10,.245);
         float toe=length(max(vec2(0.),edgeKick));
         float bleed=.29*exp2(-toe*12.2)+.062*exp2(-toe*4.13);
         vec3 baseTint=mix(vec3(.64,.35,.96),vec3(.20,.74,1.),
                           smoothstep(-1.03,1.03,fl.x));
         outgoingLight+=standPowerFloor*baseTint*bleed*(.93+.13*chips.g);
       
       }
       
       if(hKind==9.){
         outgoingLight*=mix(vec3(.595,.635,.702),vec3(1.06,1.058,1.12),inlay);
       }else if(pillar){
         vec2 cc=hP.z>0.?hCol:hFront;cc.y*=hP.z>0.?-1.:1.;
         float cold=distance(cc,vec2(-.322,.345));
         float hot=distance(cc,vec2(.14,.451));
         float edge=pow(1.-abs(dot(hView,hNor)),2.);
         float centre=pow(abs(dot(hNor,hView)),5.);
         float key=pow(max(0.,dot(hRefl,normalize(vec3(sign(hP.x),.1,-sign(hP.z)*.35)))),16.);
         outgoingLight*=mix(vec3(.168,.196,.259),vec3(.303,.295,.303),centre);
         outgoingLight+=vec3(.036,.049,.067)*edge+hSpec*.26+vec3(.076,.061,.046)*key;
         outgoingLight+=vec3(.003,.313,.46)*(exp2(-32.*cold)+.318*exp2(-7.15*cold));
         outgoingLight+=vec3(.51,.204,.079)*(exp2(-27.*hot)+.376*exp2(-6.36*hot));
         outgoingLight+=vec3(.24,.153,.082)*exp2(-12.*abs(hP.y-.046));
       }else if(deskH){
         float top=step(.48,hNor.y), lip=hP.z>0.?.812:.968;
         outgoingLight*=mix(vec3(.512,.471,.451)*(.73+.26*hP.y),vec3(.81,.774,.726),top);
         outgoingLight+=vec3(.176,.091,.044)*exp2(-18.*abs(hP.y-lip));
         float apron=clamp(hP.y/lip,0.,1.);
         float keyFace=clamp(.76+.17*hNor.z-.22*hNor.x,.32,1.);
         outgoingLight*=mix((.49+.68*apron)*keyFace,1.16,top);
         outgoingLight+=vec3(.118,.064,.028)*keyFace*apron*apron*(1.-top);
         outgoingLight*=.35+.65*smoothstep(0.,.24,hP.y);
       }else if(hKind==0. && !slideH){
         float y=hP.y;
         float base=.68+.32*smoothstep(.0,.41,y);
         float seam=min(min(abs(abs(hP.x)-9.),abs(hP.z+9.)),abs(hP.z-8.8));
         if(hallSide12){
           float balcony12=smoothstep(2.79,3.04,y)*(1.-smoothstep(-6.76,-6.35,hP.z));
           base*=1.-.433*balcony12;
         }else if(y>2.9 && hP.z < -6.53)base*=.567;
         if(facing12){
           float corner12=hallSide12?min(hP.z+9.,8.8-hP.z):9.-abs(hP.x);
           base*=(.87+.13*smoothstep(0.,.24,corner12))*(.79+.21*smoothstep(.102,.172,y));
         }
         if(y>3.2)base*=.57+.43*smoothstep(0.,1.25,5.2-y);
         float upperGallery=smoothstep(2.81,3.12,y)*smoothstep(5.62,7.25,-hP.z);
         outgoingLight*=base*vec3(.625,.64,.697)*(1.-.4*upperGallery);
         if(abs(hP.x)>8.98){
            float u=hP.z-(hP.x<0.?2.94:1.92);
            float z=abs(u)-2.3;
            float a=gaussH(vec2(min(abs(u),abs(z))/.84,(y-2.1)/1.12));
            outgoingLight=outgoingLight*vec3(.72,.732,.77)+a*vec3(.163,.095,.038);
         }
         if(hP.z< -7.35){
           float spill=gaussH(vec2((hP.x+1.2)*1.27,(y-2.80)*3.4));
           float rimH=abs(abs(hP.x+1.2)-.94);
           float wallDay=exp2(-6.8*rimH-.94*(y-1.14)*(y-1.14)-2.*abs(hP.z+8.97));
           outgoingLight+=vec3(.29,.162,.062)*wallDay;
           outgoingLight+=vec3(.012,.284,.125)*spill*exp2(-2.55*abs(hP.z+8.86));
         }
       }else if(hKind==1.||hKind==4.||hKind==7.){
         float u=abs(hP.x);
         float dx=abs(fract((u+.51)/1.047)-.5);
         float a=gaussH(vec2(dx/(.13+.15*max(0.,2.48-hP.y)),(hP.y-1.81)/1.04));
         outgoingLight*=hKind==1.?vec3(.86,.78,.738):vec3(.884,.79,.723);
         if(hP.z>8.75)outgoingLight+=vec3(.16,.091,.042)*a;
         if(hKind==7.)outgoingLight*=.76+.24*smoothstep(.26,.35,hP.y);
       }else if(hP.y>3.85 && (hKind==5.||hKind==6.||hKind==10.)){
         vec3 tint=vec3(.69,.731,.83);
         float nearRow=abs(mod(hP.z+.82,3.5)-1.75);
         float pick=exp2(-8.*nearRow);
         outgoingLight*=hKind==6.?.265:.435;
         outgoingLight+=tint*(.013+.019*hAbs.x+.013*hAbs.z+.07*pick);
         outgoingLight*=.5+smoothstep(0.,.6,5.2-hP.y)*.58;
       }
       // H_FINISH
       if(facing12){
         float py=hP.y;
         float vGap=max(2.95-py,0.);
         float canopy=(hallSide12?step(hP.z,-6.6):step(hP.z,-8.96))*step(py,2.95);
         // Warm pool from each deep-set luminaire and a colder return from the open hall.
         float dx=trough40(hP.x,2.1);
         float cone=gaussH(vec2(dx/(.27+.38*vGap),(vGap-.80)/.96));
         float soft=gaussH(vec2(dx/(.24+.31*vGap),(vGap-.35)/.42));
         float nearBase=exp2(-14.*max(0.,py-.094));
         float side40=hallSide12?1.:0.;
         float corner=hallSide12?min(hP.z+9.,8.8-hP.z):9.-abs(hP.x);
         float shadow=1.-.43*nearBase-.24*canopy*exp2(-10.*vGap);
         float slatEdge=abs(hP.x-3.6)+abs(hP.z+9.);
         shadow*=1.-.43*exp2(-14.*slatEdge)*step(py,2.95);
         shadow*=1.-.285*exp2(-7.*max(0.,corner));
         vec3 pool=vec3(.280,.192,.110)*(.64*cone+.36*soft)*(1.-side40*.62);
         outgoingLight+=pool*canopy*(1.+clouds*.35);
         outgoingLight+=vec3(.024,.042,.064)*gaussH(vec2((py-.54)/1.1,(hP.z+8.)/3.3));
         outgoingLight*=shadow*(1.+grain40*.29+.17*clouds)*(1.-min(.86,cut40)+high40);
         outgoingLight=mix(outgoingLight,outgoingLight*vec3(.216,.232,.247)+vec3(.014,.019,.026),rail40);
         outgoingLight+=vec3(.09,.086,.081)*hair40(py-.094,.0019,px40.y);
       }else if(soffit40){
         vec2 q=vec2(trough40(hP.x,2.1),hP.z+8.36);
         float rebate=min(abs(abs(q.x)-1.05),abs(q.y-.565));
         outgoingLight*=vec3(.62,.587,.549)*(1.-.45*hair40(rebate,.004,max(px40.x,px40.y)));
         outgoingLight+=vec3(.097,.064,.039)*gaussH(q/.43);
         outgoingLight*=1.-.45*exp2(-12.*abs(hP.z+9.));
       }else if(hKind==1.){
         float endShade=smoothstep(.0,.17,min(hP.y,(hP.z<0.?2.95:2.49)-hP.y));
         float exposed=1.-smoothstep(.0,.072,abs(hP.z+8.968));
         float tip=hAbs.z;
         if(hP.z<0.){
           float pool=gaussH(vec2((hP.x-2.10)/.72,(hP.y-2.5)/.95));
           float blue=gaussH(vec2((hP.x-1.79)/1.39,(hP.y-.54)/.73));
           outgoingLight+=vec3(.16,.081,.031)*pool+vec3(.011,.123,.163)*blue;
           outgoingLight*=.34+.66*max(tip,exposed*.59);
         }
         outgoingLight=outgoingLight*(.52+.48*endShade)*(1.+grain40*.23)+high40*vec3(.92,.56,.279);
       }else if(hKind==3.&&abs(hP.z+9.04)<.002&&hP.x>.34&&hP.x<3.61){
         outgoingLight*=vec3(.198,.168,.136);
       }else if(pillar){
         float foot=abs(hP.y-.051);
         outgoingLight*=1.-cut40+high40;
         outgoingLight+=vec3(1.,.75,.505)*(rail40*1.38+.32*exp2(-23.*foot));
       }else if(deskH&&hP.z<0.){
         float x0=hP.x>0.?1.05:-3.575;
         float w=hP.x>0.?.90:1.025;
         float mx=hP.x>0.?.47:-3.64;
         float py=hP.y;
         vec2 local=vec2(hP.x-x0,py-.515);
         vec2 box=abs(local)-vec2(w-.123,.305);
         float inset=length(max(box,0.))+min(max(box.x,box.y),0.)-.052;
         if(py>=.999){
           float shade=gaussH((hP.xz-vec2(mx,-6.984))/vec2(.196,.100));
           outgoingLight*=1.-.66*shade;
           outgoingLight+=vec3(.061,.109,.137)*gaussH((hP.xz-vec2(mx,-6.76))/vec2(.22,.174));
           outgoingLight*=1.-.36*hair40(py-1.005,.003,px40.y)*(1.-hAbs.y);
         }else{
           outgoingLight*=1.-.32*exp2(-45.*abs(py-.97));
           if(hNor.z>.05){
             float px=max(px40.x,px40.y);
             outgoingLight*=1.-.38*hair40(inset-.011,.0042,px);
             outgoingLight+=vec3(1.,.664,.404)*hNor.z*
                     (hair40(inset,.0057,px)*1.34+.20*exp2(-28.*abs(inset)));
           }
         }
       }else if(hKind==9.&&inlay<1.){
         vec2 aim=fl+(fl-hEye.xz)*(2.94/max(.45,hEye.y));
         vec2 footprint=vec2(trough40(aim.x,2.1),aim.y+8.36);
         float glint=gaussH(footprint/vec2(.61,1.48))*step(abs(aim.x),8.94);
         float kick=gaussH((fl-vec2(1.82,-8.25))/vec2(1.4,1.22));
         vec3 wash=vec3(.085,.055,.036)*glint+vec3(.009,.057,.079)*kick;
         float skirt=exp2(-12.*abs(min(9.-abs(fl.x),9.+fl.y)));
         outgoingLight=mix((outgoingLight+wash*(1.+grain40*2.8))*(1.-cut40+high40+grain40*.5)*(1.-.54*skirt),
                        outgoingLight,inlay);
       }
       #include <opaque_fragment>
     `);
   };
   mats.add(m);stats.materials++;
   return m;
 }
 async function reflect(group,mirror){
   // A single cubemap in the installed hall. Use the original UV1 irradiance
   // when capturing to avoid recursive reflections or changing walk lighting.
   if(W4.hallFast&&probeTools&&probeTools.target.width!==64){
     probeTools.target.dispose();probeTools.env.dispose();probeTools.pm.dispose();probeTools=null;
   }
   const width=W4.hallFast?64:size;
   stats.probe=width;
   const sc=new T.Scene(), makeCube23=w=>new T.WebGLCubeRenderTarget(w,{
     type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
     minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
   let cube=probeTools?.target||makeCube23(width);
   sc.background=new T.Color(.015,.018,.025);
   const cam=new T.CubeCamera(.07,36,cube);
   cam.position.set(60,1.65,-58.6);
   const captureMats=new Set();
   for(const o of group.children){
     if(!o.isMesh||o.isSkinnedMesh||o===mirror||!o.visible)continue;
     const a=o.material;
     if(a.transparent||!a.color)continue;
     const m=new T.MeshBasicMaterial({color:a.color,side:T.DoubleSide,fog:false});
     if(a.lightMap){m.map=a.lightMap;m.color.multiplyScalar(a.lightMapIntensity/Math.PI);}
     else if(a.map)m.map=a.map;
     if(/_(cyan|led)$/.test(o.name))m.color.multiplyScalar(3.);
     const proxy=new T.Mesh(o.geometry,m);
     proxy.matrixAutoUpdate=false;proxy.matrix.copy(o.matrixWorld);
     sc.add(proxy);captureMats.add(m);
   }
   const pm=probeTools?.pm||new T.PMREMGenerator(renderer);
   try{
     await nextBatch();
     pm.compileCubemapShader();
     await nextBatch();
     if(!W4.hallFast&&!W4.software){
       const prev=renderer.getRenderTarget();
       let job;
       try{
         renderer.setRenderTarget(cube);
         job=renderer.compileAsync(sc,cam.children[0]);
       }finally{renderer.setRenderTarget(prev);}
       await job;
       await nextBatch();
     }
     if(W4.hallFast&&cube.width>64){
       cube.dispose();
       probeTools?.env.dispose();
       probeTools=null;
       cube=makeCube23(64);
       cam.renderTarget=cube;
       stats.probe=cube.width;
     }
     cam.update(renderer,sc);
     stats.captures++;
     await nextBatch();
     const env=pm.fromCubemap(cube.texture,probeTools?.env);
     group.userData.hallProbe=env;
     for(const m of mats){m.envMap=env.texture;m.needsUpdate=true;}
   }finally{
     pm.dispose();cube.dispose();probeTools=null;
     for(const m of captureMats)m.dispose();
   }
 }
 return {finish,reflect,small,grain,reflect4};
}

async function buildHall(T, world) {
  const info = REAL267;
  const surfaces=hallFinish(T,world);
  const image = async (name, srgb = true) => {
    const t = await W4.readMap(T,await W4.image(name==="light_hall_lr.webp"?"assets/v4-final-1222/hall-light-studio.webp":DIR+name));
    if(t.image.decode)await t.image.decode();
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  async function label311(){
    const cv=document.createElement("canvas");
    cv.width=2048;
    cv.height=1024;
    const ctx=cv.getContext("2d",{willReadFrequently:true});
    if(!ctx)return image("label.webp");

    await window.fonts311Ready;
    await Promise.allSettled([
      document.fonts.load('500 120px QuestInter4',"Meta Quest"),
      document.fonts.load('500 190px QuestInter4',"3S")
    ]);

    function plate311(y,model){
      ctx.save();
      ctx.translate(0,y);

      const glass=ctx.createLinearGradient(0,0,0,512);
      glass.addColorStop(0,"#122631");
      glass.addColorStop(.12,"#0c1d28");
      glass.addColorStop(.5,"#07131d");
      glass.addColorStop(1,"#030b12");
      ctx.fillStyle=glass;
      ctx.fillRect(0,0,2048,512);

      const reflection=ctx.createLinearGradient(180,0,1900,512);
      reflection.addColorStop(0,"#91ebff00");
      reflection.addColorStop(.28,"#b9f1ff0f");
      reflection.addColorStop(.48,"#aeedff03");
      reflection.addColorStop(1,"#6ecfff00");
      ctx.fillStyle=reflection;
      ctx.fillRect(0,0,2048,512);

      ctx.strokeStyle="#76eaff";
      ctx.shadowColor="#48eaff";
      ctx.shadowBlur=20;
      ctx.lineWidth=4;
      ctx.beginPath();
      ctx.roundRect(30,26,1988,460,20);
      ctx.stroke();

      ctx.shadowBlur=0;
      ctx.lineWidth=2;
      ctx.strokeStyle="#ddfaff59";
      ctx.beginPath();
      ctx.moveTo(66,39);
      ctx.lineTo(1982,39);
      ctx.stroke();

      const face='500 139px QuestInter4,system-ui,sans-serif';
      const number='500 213px QuestInter4,system-ui,sans-serif';
      ctx.font=face;
      const a=ctx.measureText("Meta Quest");
      ctx.font=number;
      const b=ctx.measureText(model);
      const gap=45;
      const x=(2048-a.width-b.width-gap)/2;
      const baseline=323;

      ctx.textAlign="left";
      ctx.textBaseline="alphabetic";
      ctx.font=face;
      ctx.fillStyle="#f2fbff";
      ctx.shadowColor="#66eaff6b";
      ctx.shadowBlur=13;
      ctx.fillText("Meta Quest",x,baseline);

      ctx.font=number;
      ctx.fillStyle="#ffffff";
      ctx.shadowColor="#6eeeff99";
      ctx.shadowBlur=19;
      ctx.fillText(model,x+a.width+gap,baseline+3);

      const underline=ctx.createLinearGradient(x,0,2048-x,0);
      underline.addColorStop(0,"#4feaff00");
      underline.addColorStop(.25,"#65efff9c");
      underline.addColorStop(.7,"#8af7ff");
      underline.addColorStop(1,"#4feaff00");
      ctx.fillStyle=underline;
      ctx.shadowBlur=11;
      ctx.fillRect(x,382,2048-2*x,4);
      ctx.restore();
    }

    plate311(0,"3S");
    plate311(512,"3");
    const texture=new T.CanvasTexture(cv);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=8;
    texture.generateMipmaps=true;
    texture.minFilter=T.LinearMipmapLinearFilter;
    texture.magFilter=T.LinearFilter;
    texture.needsUpdate=true;
    return texture;
  }

  const [raw, lightHall, lightHero, screen, screenLR, galleryLR, mural, label, sign] = await Promise.all([
    W4.bytes241("assets/real267/real.bin", false),
    image("light_hall_lr.webp"), image("light_hero.webp"), image("screen.webp"),
    image("screen_final.webp"), image("gallery_final.webp"),
    image("mural.webp"), label311(), image("sign.webp")
  ]);
  W4.hallProgress(36,"전시장 조립");
  for (const t of [lightHall, lightHero]) {
    t.channel = 1; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true;
  }
  screenLR.wrapS = screenLR.wrapT = T.ClampToEdgeWrapping;
  galleryLR.wrapS = galleryLR.wrapT = T.ClampToEdgeWrapping;
  const pictures = {screen, mural, label, sign}, lights = {hall: lightHall, hero: lightHero};
  const clock = {value: 0}, group = new T.Group(), mirror = new T.Group();
  group.name = "real267";
  const take = ([at, n], Type) => new Type(raw.buffer.slice(raw.byteOffset + at, raw.byteOffset + at + n * Type.BYTES_PER_ELEMENT));
  const glow = {led: 3.87, cyan: 2.91, purple: 2.0, day: 1.25, exit: 1.5, blue: 1.0};

  // The 5×2 screen atlas contains the same ten shots as the 12/22 edit, at their 16:9 display aspect.
  const SCREEN_TINTS_LR = [
    [0.440, 0.326, 0.247], [0.280, 0.328, 0.370], [0.720, 0.721, 0.628],
    [0.221, 0.155, 0.122], [0.099, 0.099, 0.094], [0.137, 0.149, 0.135],
    [0.616, 0.616, 0.603], [0.592, 0.576, 0.568], [0.687, 0.660, 0.676],
    [0.403, 0.405, 0.422]
  ];
  const SLIDE_DUR_LR = 6.2;
  const SLIDE_FADE_LR = 1.35;
  const screenBouncePads = [];

  // Only the two back-wall TV sets. Other screens, the desk terminals and
  // their original slide offsets stay intact. Remove their housings as well.
  function omitFrontSets12(geo) {
    const p=geo.attributes.position, ix=geo.index.array, keep=[];
    const old=i=>{
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      return z>-9.001 && z< -8.91 && (
        (x>1.54 && x<3.86 && y>3.54 && y<4.96) ||
        (x>.94 && x<3.01 && y>1.34 && y<2.56));
    };
    for(let i=0;i<ix.length;i+=3)
      if(!old(ix[i])||!old(ix[i+1])||!old(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);
    geo.setIndex(keep);
  }

  // The two old screens also cast shadows in the static light atlas.
  // Sample the uncovered wall at the same height. No new bake or texture.
  function restoreWallLight12(geo,kind) {
    const {position:p,normal:n,uv1:lm}=geo.attributes;
    if(kind==="slat") {
      // 100 mm pitch. Borrow only the matching face of an unshadowed rib.
      const ribs=new Map(), key=(i,x)=>[Math.round(x*1000),p.getY(i),p.getZ(i),
        n.getX(i),n.getY(i),n.getZ(i)].join("/");
      for(let i=0;i<p.count;i++)if(p.getZ(i)< -8.98)ribs.set(key(i,p.getX(i)),i);
      for(let i=0;i<p.count;i++){
        const x=p.getX(i);
        if(x<.76||x>3.16||p.getZ(i)>-8.98)continue;
        const row=Math.floor((x-.36)*10);
        const side=x<1.98?1+row%3:28+row%3;
        const j=ribs.get(key(i,x+.1*(side-row)));
        if(j!==undefined)lm.setXY(i,lm.getX(j),lm.getY(j));
      }
      return;
    }
    // The wall behind the balcony and the recessed backing behind the
    // slats each have a single +Z quad. Split just that face at the patch
    // edges, keeping both exterior strips and all other UVs untouched.
    const upper=kind==="white", z=upper?-9:-9.04, ids=[];
    for(let i=0;i<p.count;i++)
      if(n.getZ(i)>.999 && Math.abs(p.getZ(i)-z)<.001 && (!upper||p.getY(i)>3.19))ids.push(i);
    if(ids.length!==4)return;
    ids.sort((a,b)=>p.getX(a)-p.getX(b)||p.getY(a)-p.getY(b));
    const [lo,,right]=ids,x0=p.getX(lo),x1=p.getX(right);
    const spans=upper?
      [[x0,1.24,x0,1.24],[1.24,4.16,-1.24,-4.16],[4.16,x1,4.16,x1]]:
      [[x0,.76,x0,.76],[.76,1.98,.76,.51],[1.98,3.17,3.39,3.17],[3.17,x1,3.17,x1]];
    const ix=geo.index.array, next=[], start=p.count;
    for(let k=0;k<ix.length;k+=3)
      if(!ids.includes(ix[k]))next.push(ix[k],ix[k+1],ix[k+2]);
    for(const [name,attr] of Object.entries(geo.attributes)){
      const size=attr.itemSize,src=attr.array;
      const buf=new src.constructor(src.length+spans.length*4*size);
      buf.set(src);
      for(let j=0;j<spans.length;j++)for(let v=0;v<4;v++){
        const t=(spans[j][(v>>1)+(name==="uv1"?2:0)]-x0)/(x1-x0);
        const a=ids[v%2]*size,b=ids[2+v%2]*size;
        for(let k=0;k<size;k++)buf[(start+j*4+v)*size+k]=src[a+k]+(src[b+k]-src[a+k])*t;
      }
      geo.setAttribute(name,new T.BufferAttribute(buf,size,attr.normalized));
    }
    for(let i=0;i<spans.length;i++){
      const v=start+4*i;
      next.push(v,v+2,v+3,v,v+3,v+1);
    }
    geo.setIndex(next);
  }

  function prepareScreenQuadsLR(geo) {
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    const idx = geo.index;
    const nVerts = pos.count;
    const adj = Array.from({length: nVerts}, () => new Set());
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
      adj[a].add(b); adj[a].add(c);
      adj[b].add(a); adj[b].add(c);
      adj[c].add(a); adj[c].add(b);
    }
    const visited = new Uint8Array(nVerts);
    const localUv = new Float32Array(nVerts * 2);
    const screenMeta = new Float32Array(nVerts * 2);
    const quads = [];
    const up = new T.Vector3(0, 1, 0);
    let sid = 0;
    for (let v = 0; v < nVerts; v++) {
      if (visited[v]) continue;
      const stack = [v], pts = [];
      while (stack.length) {
        const cur = stack.pop();
        if (visited[cur]) continue;
        visited[cur] = 1;
        pts.push(cur);
        for (const nb of adj[cur]) if (!visited[nb]) stack.push(nb);
      }
      const nVec = new T.Vector3();
      const center = new T.Vector3();
      for (const p of pts) {
        nVec.x += nor.getX(p); nVec.y += nor.getY(p); nVec.z += nor.getZ(p);
        center.x += pos.getX(p); center.y += pos.getY(p); center.z += pos.getZ(p);
      }
      nVec.normalize();
      center.multiplyScalar(1 / pts.length);
      // Right vector when viewer faces the screen front: cross(up, nVec)
      const right = new T.Vector3().crossVectors(up, nVec).normalize();
      let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
      const rel = [];
      for (const p of pts) {
        const d = new T.Vector3(pos.getX(p) - center.x, pos.getY(p) - center.y, pos.getZ(p) - center.z);
        const u = d.dot(right), vv = d.y;
        rel.push([p, u, vv]);
        if (u < minU) minU = u; if (u > maxU) maxU = u;
        if (vv < minV) minV = vv; if (vv > maxV) maxV = vv;
      }
      const w = Math.max(.01, maxU - minU), h = Math.max(.01, maxV - minV);
      const aspect = w / h;
      for (const [p, u, vv] of rel) {
        localUv[p * 2] = (u - minU) / w;
        localUv[p * 2 + 1] = (vv - minV) / h;
        screenMeta[p * 2] = sid;
        screenMeta[p * 2 + 1] = aspect;
      }
      quads.push({sid, center, normal: nVec, width: w, height: h, aspect});
      sid++;
    }
    geo.setAttribute("aScreenUv", new T.BufferAttribute(localUv, 2));
    geo.setAttribute("aScreenMeta", new T.BufferAttribute(screenMeta, 2));
    return quads;
  }

  function makeScreenSlideshowMatLR(atlasTex, clockUniform) {
    return new T.ShaderMaterial({
      uniforms: {
        uAtlas: {value: atlasTex},
        uClock: clockUniform
      },
      vertexShader: `
        attribute vec2 aScreenUv;
        attribute vec2 aScreenMeta;
        varying vec2 vSUv;
        varying vec2 vSMeta;
        void main() {
          vSUv = aScreenUv;
          vSMeta = aScreenMeta;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uAtlas;
        uniform float uClock;
        varying vec2 vSUv;
        varying vec2 vSMeta;

        vec3 sampleSlide(float idx, vec2 p) {
          float col = mod(idx, 5.0);
          float row = floor(idx / 5.0);
          // Atlas flipY=true: row 0 is top (v in [0.5, 1.0]), row 1 is bottom (v in [0.0, 0.5])
          vec2 atlasUv = vec2((col + p.x) / 5.0, ((1.0 - row) + p.y) / 2.0);
          return texture2D(uAtlas, atlasUv).rgb;
        }

        void main() {
          float sid = floor(vSMeta.x + 0.5);
          float qAspect = vSMeta.y;
          float period = ${SLIDE_DUR_LR.toFixed(2)};
          float fade = ${SLIDE_FADE_LR.toFixed(2)};
          float tCycle = uClock / period;
          float baseIdx = floor(tCycle);
          float localT = fract(tCycle) * period;
          float k = smoothstep(period - fade, period, localT);
          // Disjoint pairs across all 5 screens: screen s uses {base+2s, base+2s+1} mod 10
          float idxA = mod(baseIdx + sid * 2.0, 10.0);
          float idxB = mod(idxA + 1.0, 10.0);
          // Contain the complete film on both the wide booth headers and the two wall monitors.
          const float cellAspect = 16.0 / 9.0;
          vec2 span = max(vec2(1.0), vec2(qAspect/cellAspect, cellAspect/qAspect));
          vec2 p = (vSUv - .5) * span + .5;
          vec2 aa = max(fwidth(p), vec2(.0001));
          vec2 mask = smoothstep(-.5 * aa, .5 * aa, min(p, 1.0-p));
          // A one-pixel guard prevents mipmapped colours of adjacent shots bleeding into the edge.
          vec2 guard = min(vec2(.035), .85 * aa);
          vec2 cell = clamp(p, guard, 1.0 - guard);
          vec3 col = mix(sampleSlide(idxA, cell), sampleSlide(idxB, cell), k);
          col = mix(vec3(.0023, .0038, .006), col, mask.x * mask.y);
          // Subtle screen bezel vignette & realistic LED panel luminance
          vec2 edge = smoothstep(vec2(0.0), vec2(0.025, 0.045), vSUv) *
                      smoothstep(vec2(0.0), vec2(0.025, 0.045), 1.0 - vSUv);
          col *= (0.88 + 0.12 * edge.x * edge.y) * 1.12;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
      fog: false
    });
  }

  function makeRadialGlowTexLR() {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const ctx = cv.getContext("2d",{willReadFrequently:true});
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0.0, "rgba(255,255,255,1.0)");
    g.addColorStop(0.35, "rgba(255,255,255,0.48)");
    g.addColorStop(0.7, "rgba(255,255,255,0.12)");
    g.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function makeShadowTexLR() {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const ctx = cv.getContext("2d",{willReadFrequently:true});
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 18, 0.88)";
    ctx.shadowColor = "rgba(8, 12, 18, 0.85)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;
    ctx.fillRect(36, 32, 184, 184);
    ctx.restore();
    const tex = new T.CanvasTexture(cv);
    tex.needsUpdate = true;
    return tex;
  }

  function makeSpotWashTexLR() {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d",{willReadFrequently:true});
    ctx.clearRect(0, 0, 256, 256);
    // Overhead architectural museum spotlight cone wash onto the white wall
    const g = ctx.createRadialGradient(128, 86, 12, 128, 118, 122);
    g.addColorStop(0.0, "rgba(244, 249, 255, 0.82)");
    g.addColorStop(0.45, "rgba(234, 244, 255, 0.36)");
    g.addColorStop(0.78, "rgba(222, 236, 252, 0.08)");
    g.addColorStop(1.0, "rgba(220, 234, 250, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  async function makeGalleryTitleTexLR() {
    const cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 144;
    const ctx = cv.getContext("2d",{willReadFrequently:true});
    await window.fonts311Ready;
    await Promise.allSettled([document.fonts.load('800 72px Walk311', "〈비상구〉")]);
    ctx.clearRect(0, 0, 1024, 144);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 72px Walk311, system-ui, sans-serif';
    ctx.fillStyle = "#16202a";
    ctx.fillText("〈비상구〉", 512, 60);
    // Minimal architectural hairline rule beneath title (no sparkle/star marks)
    const rule = ctx.createLinearGradient(200, 0, 824, 0);
    rule.addColorStop(0, "rgba(38, 126, 148, 0.0)");
    rule.addColorStop(0.22, "rgba(38, 126, 148, 0.72)");
    rule.addColorStop(0.78, "rgba(38, 126, 148, 0.72)");
    rule.addColorStop(1, "rgba(38, 126, 148, 0.0)");
    ctx.fillStyle = rule;
    ctx.fillRect(200, 114, 624, 4);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  function makeArtPrintMatLR(atlasTex, col, row, cols=3) {
    return new T.ShaderMaterial({
      uniforms: {
        uAtlas: {value: atlasTex},
        uCell: {value: new T.Vector3(col, row, cols)}
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uAtlas;
        uniform vec3 uCell;
        varying vec2 vUv;
        void main() {
          vec2 p = clamp(vUv, 0.008, 0.992);
          // Two rows, gallery = 3 columns, screens = 5. flipY=true
          vec2 auv = vec2((uCell.x + p.x) / uCell.z, ((1.0 - uCell.y) + p.y) / 2.0);
          vec3 c = texture2D(uAtlas, auv).rgb;
          // Realistic overhead gallery spot illumination gradient (slightly brighter upper center, soft lower falloff)
          float topLight = mix(0.86, 1.06, smoothstep(0.0, 1.0, vUv.y));
          float radial = 1.0 - 0.10 * length((vUv - vec2(0.5, 0.56)) * vec2(1.2, 1.0));
          // Fine recessed inner shadow near frame mat edge
          float inset = smoothstep(0.0, 0.018, vUv.x) * smoothstep(0.0, 0.018, 1.0 - vUv.x) *
                        smoothstep(0.0, 0.018, vUv.y) * smoothstep(0.0, 0.032, 1.0 - vUv.y);
          c *= topLight * radial * mix(0.76, 1.0, inset);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }
      `,
      fog: false
    });
  }

  async function buildGalleryWallsLR() {
    const galGroup = new T.Group();
    galGroup.name = "real267_gallery_lr";
    const shadowTex = makeShadowTexLR();
    const spotWashTex = makeSpotWashTexLR();
    const titleTex = await makeGalleryTitleTexLR();

    const frameOuterMat = surfaces.finish(new T.MeshBasicMaterial({color: 0x1a2027, fog: false}),"trim");
    const frameTopLitMat = surfaces.finish(new T.MeshBasicMaterial({color: 0x2f3944, fog: false}),"trim");
    const frameUnderMat = surfaces.finish(new T.MeshBasicMaterial({color: 0x0e1217, fog: false}),"trim");
    const matBoardMat = new T.MeshBasicMaterial({color: 0xdfe4e9, fog: false});
    const matInnerLipMat = new T.MeshBasicMaterial({color: 0xb7c0c9, fog: false});
    const trackMat = surfaces.finish(new T.MeshBasicMaterial({color: 0x161b21, fog: false}),"trim");
    const spotLensMat = new T.MeshBasicMaterial({color: 0xf7fbff, fog: false});

    const shadowMat = new T.MeshBasicMaterial({
      map: shadowTex, transparent: true, opacity: 0.56, depthWrite: false, fog: false
    });
    const spotWashMat = new T.MeshBasicMaterial({
      map: spotWashTex, transparent: true, opacity: 0.14,
      blending: T.AdditiveBlending, depthWrite: false, fog: false
    });
    const titleMat = new T.MeshBasicMaterial({
      map: titleTex, transparent: true, depthWrite: false, fog: false
    });

    function addFramedPiece(parent, wallX, dir, zCenter, yCenter, artW, col, row, isHero) {
      const artH = artW * 9 / 16;
      const matPad = isHero ? 0.080 : 0.060;
      const bezel = isHero ? 0.052 : 0.040;
      const depth = isHero ? 0.074 : 0.058;
      const recess = 0.024;
      const matW = artW + matPad * 2;
      const matH = artH + matPad * 2;
      const outW = matW + bezel * 2;
      const outH = matH + bezel * 2;

      const holder = new T.Group();
      holder.position.set(wallX, yCenter, zCenter);
      holder.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;

      // 1. Soft overhead gallery spotlight wash on wall behind/above artwork
      const wash = new T.Mesh(new T.PlaneGeometry(outW * 1.62, outH * 1.82), spotWashMat);
      wash.position.set(0, 0.30, 0.002);
      holder.add(wash);

      // 2. Soft wall drop shadow behind & slightly below frame
      const sh = new T.Mesh(new T.PlaneGeometry(outW + 0.34, outH + 0.34), shadowMat);
      sh.position.set(0, -0.074, 0.005);
      holder.add(sh);

      // 3. Solid architectural 3D outer frame rails (depth protruding cleanly from wall)
      const topRail = new T.Mesh(new T.BoxGeometry(outW, bezel, depth), frameTopLitMat);
      topRail.position.set(0, (outH - bezel) / 2, depth / 2);
      const botRail = new T.Mesh(new T.BoxGeometry(outW, bezel, depth), frameUnderMat);
      botRail.position.set(0, -(outH - bezel) / 2, depth / 2);
      const leftRail = new T.Mesh(new T.BoxGeometry(bezel, matH, depth), frameOuterMat);
      leftRail.position.set(-(outW - bezel) / 2, 0, depth / 2);
      const rightRail = new T.Mesh(new T.BoxGeometry(bezel, matH, depth), frameOuterMat);
      rightRail.position.set((outW - bezel) / 2, 0, depth / 2);
      // Dark inner shadow liner inside frame cavity
      const backPlate = new T.Mesh(new T.PlaneGeometry(matW, matH), matBoardMat);
      backPlate.position.set(0, 0, recess);
      holder.add(topRail, botRail, leftRail, rightRail, backPlate);

      // 4. Subtle recessed mat window lip around art print
      const lip = 0.010;
      const lipTop = new T.Mesh(new T.PlaneGeometry(artW + lip * 2, lip), matInnerLipMat);
      lipTop.position.set(0, artH / 2 + lip / 2, recess + 0.002);
      const lipBot = new T.Mesh(new T.PlaneGeometry(artW + lip * 2, lip), matInnerLipMat);
      lipBot.position.set(0, -artH / 2 - lip / 2, recess + 0.002);
      const lipL = new T.Mesh(new T.PlaneGeometry(lip, artH), matInnerLipMat);
      lipL.position.set(-artW / 2 - lip / 2, 0, recess + 0.002);
      const lipR = new T.Mesh(new T.PlaneGeometry(lip, artH), matInnerLipMat);
      lipR.position.set(artW / 2 + lip / 2, 0, recess + 0.002);
      holder.add(lipTop, lipBot, lipL, lipR);

      // 5. 16:9 film print at the original gallery centre.
      const art = new T.Mesh(new T.PlaneGeometry(artW, artH), makeArtPrintMatLR(galleryLR, col, row));
      art.position.set(0, 0, recess + 0.004);
      holder.add(art);

      parent.add(holder);
    }

    function addTrackBar(parent, wallX, dir, zMin, zMax, spotZs) {
      const len = zMax - zMin;
      const midZ = (zMin + zMax) / 2;
      const xBar = wallX + dir * 0.62;
      const yBar = 3.74;
      const rail = new T.Mesh(new T.BoxGeometry(0.045, 0.036, len), trackMat);
      rail.position.set(xBar, yBar, midZ);
      parent.add(rail);
      // Ceiling stem mounts
      for (const sz of [zMin + 0.35, midZ, zMax - 0.35]) {
        const stem = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.16, 8), trackMat);
        stem.position.set(xBar, yBar + 0.09, sz);
        parent.add(stem);
      }
      // Directional spot cans aimed at each artwork
      for (const sz of spotZs) {
        const spot = new T.Group();
        spot.position.set(xBar, yBar - 0.075, sz);
        const can = new T.Mesh(new T.CylinderGeometry(0.036, 0.044, 0.14, 12), trackMat);
        can.rotation.z = dir > 0 ? -0.42 : 0.42;
        const lens = new T.Mesh(new T.CircleGeometry(0.034, 12), spotLensMat);
        lens.position.set(-dir * 0.029, -0.065, 0);
        lens.rotation.order = "ZXY";
        lens.rotation.x = Math.PI / 2;
        lens.rotation.z = can.rotation.z;
        spot.add(can, lens);
        parent.add(spot);
      }
    }

    // LEFT WALL (X = -8.992, facing +X, reading Left -> Right: z = +5.24 -> +2.94 -> +0.64)
    const leftX = -8.992;
    addFramedPiece(galGroup, leftX, +1, +5.24, 1.94, 1.40, 0, 0, false);
    addFramedPiece(galGroup, leftX, +1, +2.94, 2.00, 2.20, 1, 0, true);
    addFramedPiece(galGroup, leftX, +1, +0.64, 1.94, 1.40, 2, 0, false);
    addTrackBar(galGroup, leftX, +1, -0.22, 6.08, [5.24, 2.94, 0.64]);
    const titleL = new T.Mesh(new T.PlaneGeometry(2.26, 0.31), titleMat);
    titleL.position.set(leftX + 0.008, 3.30, 2.94);
    titleL.rotation.y = Math.PI / 2;
    galGroup.add(titleL);

    // RIGHT WALL (X = +8.992, facing -X, reading Left -> Right: z = -0.34 -> +1.92 -> +4.18)
    const rightX = +8.992;
    addFramedPiece(galGroup, rightX, -1, -0.34, 1.94, 1.38, 0, 1, false);
    addFramedPiece(galGroup, rightX, -1, +1.92, 2.00, 2.16, 1, 1, true);
    addFramedPiece(galGroup, rightX, -1, +4.18, 1.94, 1.38, 2, 1, false);
    addTrackBar(galGroup, rightX, -1, -1.18, 5.02, [-0.34, 1.92, 4.18]);
    const titleR = new T.Mesh(new T.PlaneGeometry(2.26, 0.31), titleMat);
    titleR.position.set(rightX - 0.008, 3.30, 1.92);
    titleR.rotation.y = -Math.PI / 2;
    galGroup.add(titleR);

    // Front wall, left to right: headset off, two headsets on their
    // stands, exit/cookie. Keep the three existing downlights untouched.
    function frontPrints12(){
      const y=2.08,z=-8.998,w=1.60,h=w*9/16,pad=.036,bezel=.038;
      const mw=w+pad*2,mh=h+pad*2,ow=mw+2*bezel,oh=mh+2*bezel;
      const pos=[],nor=[],rgb=[],ix=[],box=new T.BoxGeometry(1,1,1);
      const {position:p,normal:n}=box.attributes;
      // Batch all frame parts together, with a recessed mat and inner lip.
      function part(x,dy,dz,W,H,D,tint){
        const base=pos.length/3,c=new T.Color(tint);
        for(let i=0;i<p.count;i++){
          pos.push(x+W*p.getX(i),y+dy+H*p.getY(i),z+dz+D*p.getZ(i));
          nor.push(n.getX(i),n.getY(i),n.getZ(i));
          rgb.push(c.r,c.g,c.b);
        }
        for(const i of box.index.array)ix.push(base+i);
      }
      const artGeo=new T.PlaneGeometry(w,h);
      const shadowGeo=new T.PlaneGeometry(ow*1.38,oh*1.39);
      for(const [x,atlas,col,cols,name] of [
        [-6.70,galleryLR,0,3,"ending"],[-3.60,screenLR,4,5,"product"],[5.42,galleryLR,2,3,"cookie"]
      ]){
        const art=new T.Mesh(artGeo,makeArtPrintMatLR(atlas,col,1,cols));
        art.name="real267_front_print_"+name;
        art.position.set(x,y,z+.043);
        const shadow=new T.Mesh(shadowGeo,shadowMat);
        shadow.position.set(x,y-.032,z+.002);
        galGroup.add(art,shadow);
        part(x,0,.023,mw,mh,.028,0xc6c7c5);
        part(x,0,.039,w+.014,h+.014,.004,0x4b5259);
        part(x,(mh+bezel)/2,.036,ow,bezel,.072,0x39424c);
        part(x,-(mh+bezel)/2,.036,ow,bezel,.072,0x171c23);
        for(const s of [-1,1])
          part(x+s*(mw+bezel)/2,0,.036,bezel,mh,.072,0x272f37);
      }
      box.dispose();
      const geo=new T.BufferGeometry();
      for(const [key,data] of [["position",pos],["normal",nor],["color",rgb]])
        geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
      geo.setIndex(ix);
      const rails=new T.Mesh(geo,surfaces.finish(new T.MeshBasicMaterial({vertexColors:true,fog:false}),"trim"));
      rails.name="real267_front_frames";
      galGroup.add(rails);
    }
    frontPrints12();
    group.add(galGroup);
    mirror.add(galGroup.clone());
    return [shadowTex, spotWashTex, titleTex];
  }

  // Six posts and four ribbons were baked into two otherwise shared batches.
  function retirePosts40(geo,kind){
    if(kind!=="white"&&kind!=="black")return;
    const hubs=[[4.5,-1],[4.5,.4],[4.5,1.7],[2.9,-5.4],[4.1,-5.9],[5,-6.2]];
    const p=geo.attributes.position,mask=new Uint8Array(p.count),ix=geo.index.array,keep=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(y>1.001||x<2.73||x>5.17)continue;
      if(kind==="white"){
        const r=y<.021?.161:.035;
        if(hubs.some(([a,b])=>(x-a)**2+(z-b)**2<r*r))mask[i]=1;
      }else if(y>.85&&y<.94&&((Math.abs(x-4.5)<.012&&z>=-1.01&&z<1.71)||
        (z< -5.38&&z> -6.22&&x>2.88&&x<5.02)))mask[i]=1;
    }
    for(let i=0;i<ix.length;i+=3)if(!mask[ix[i]]||!mask[ix[i+1]]||!mask[ix[i+2]])keep.push(ix[i],ix[i+1],ix[i+2]);
    geo.setIndex(keep);
  }
  function installBelts40(){
    const batch=()=>({p:[],n:[],c:[],i:[]}),steel=batch(),web=batch(),shade=batch();
    function append(b,g,color,x,y,z,turn=0){
      const start=b.p.length/3,c=new T.Color(color);
      g.rotateY(turn);g.translate(x,y,z);
      const {position:p,normal:n}=g.attributes;
      for(let i=0;i<p.count;i++){
        b.p.push(p.getX(i),p.getY(i),p.getZ(i));
        b.n.push(n.getX(i),n.getY(i),n.getZ(i));
        b.c.push(c.r,c.g,c.b);
      }
      for(const i of g.index.array)b.i.push(i+start);
      g.dispose();
    }
    function lathe(b,x,z,profile,color){
      append(b,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),surfaces.small?18:32),color,x,0,z);
    }
    function post(x,z){
      const raised=x>4.5&&z>=-2&&z<.6?.0095:0;
      const iWeb=web.p.length,iSteel=steel.p.length;
      // Rubber foot, low spun steel bell, socket, post and retracting cassette.
      lathe(web,x,z,[[.157,.001],[.159,.008],[.158,.015],[.142,.017]],0x202326);
      lathe(steel,x,z,[[.158,.014],[.158,.017],[.155,.021],[.147,.025],[.113,.033],
          [.064,.039],[.05,.041],[.042,.045],[.039,.052],[.039,.074],[.037,.078],[.029,.079]],0xa5adb5);
      lathe(steel,x,z,[[.030,.078],[.030,.839],[.033,.842],[.038,.85],[.038,.861]],0xb5bcc1);
      lathe(web,x,z,[[.035,.856],[.041,.862],[.041,.952],[.038,.959],[.004,.96]],0x24292f);
      lathe(steel,x,z,[[.041,.86],[.042,.862],[.042,.868],[.04,.870]],0xb5bec9);
      lathe(steel,x,z,[[.041,.948],[.043,.951],[.042,.959],[.036,.964],[0,.965]],0xc8cbd1);
      if(raised)for(const [b,k] of [[web,iWeb],[steel,iSteel]]){
        for(let i=k+1;i<b.p.length;i+=3)if(b.p[i]<.1)b.p[i]+=raised;
      }
      // Local contact under each weighted base, including the soft outer penumbra.
      const first=shade.p.length/3;
      for(const [r,a] of [[.02,.9],[.154,.8],[.173,.39],[.24,.12],[.38,0]]){
        for(let k=0;k<24;k++){
          const angle=k*Math.PI/12,j=shade.p.length/3,d=k===23?j-23:j+1;
          shade.p.push(x+Math.sin(angle)*r,.004+raised,z+Math.cos(angle)*r);shade.n.push(0,1,0);shade.c.push(0,0,0,a);
          if(j>=first+24)shade.i.push(j-24,j,d,d,d-24,j-24);
        }
      }
    }
    function line([x,z],[u,v]){
      const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),cx=dx/len,cz=dz/len,yaw=-Math.atan2(dz,dx);
      const clip=(x,z,dir)=>{
        append(web,new T.BoxGeometry(.033,.078,.031),0x16191d,x+dir*cx*.045,.908,z+dir*cz*.045,yaw);
        append(steel,new T.BoxGeometry(.009,.068,.027),0x9da4ac,x+dir*cx*.063,.908,z+dir*cz*.063,yaw);
      };
      clip(x,z,1);clip(u,v,-1);
      const strap=(height,width,offset,color)=>{
        const g=new T.BoxGeometry(len-.092,height,width,16,1,1),p=g.attributes.position;
        const sag=.036*Math.min(1.65,len*len*.61);
        for(let i=0;i<p.count;i++){
          const f=p.getX(i)/(len-.092);
          p.setY(i,p.getY(i)-sag*(1.-4*f*f));
        }
        g.computeVertexNormals();
        append(web,g,color,(x+u)/2,.909+offset,(z+v)/2,yaw);
      };
      strap(.052,.009,0,0x232c36);
      strap(.0026,.0105,.023,0x747a80);
      strap(.0026,.0105,-.023,0x424952);
    }
    for(const points of W4.rails40){
      for(let i=0;i<points.length;i++){
        const [x,z]=points[i];
        if(i>0&&i<points.length-1)post(x,z);
        else append(web,new T.BoxGeometry(.047,.11,.074),0x262c33,x,.909,z);
        if(i)line(points[i-1],points[i]);
      }
    }
    for(const [b,name] of [[steel,"post"],[web,"belt"],[shade,"contact"]]){
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(b.p,3));
      g.setAttribute("normal",new T.Float32BufferAttribute(b.n,3));
      g.setAttribute("color",new T.Float32BufferAttribute(b.c,b===shade?4:3));g.setIndex(b.i);
      const m=new T.MeshBasicMaterial({vertexColors:true,fog:false});
      let material=m;
      if(b===shade){m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide}
      else material=surfaces.finish(m,b===steel?"trim":"matte");
      if(b===steel){
        const bind=material.onBeforeCompile;
        material.customProgramCacheKey=()=>"hall-post40";
        material.onBeforeCompile=(s,r)=>{
          bind(s,r);
          s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`
            vec3 railR40=reflect(-normalize(cameraPosition-(hP+vec3(60.,0.,-60.))),normalize(hN));
            float band40=pow(abs(dot(railR40,normalize(vec3(.64,.15,.75)))),13.);
            float blue40=pow(abs(dot(railR40,normalize(vec3(.96,.09,-.26)))),31.);
            float ribbon40=smoothstep(-.9,.6,railR40.x);
            outgoingLight*=.36+.42*ribbon40;
            outgoingLight+=vec3(.68,.56,.45)*band40+vec3(.34,.46,.6)*blue40;
            outgoingLight*=.59+.41*smoothstep(.012,.118,abs(hP.y));
            #include <opaque_fragment>`);
        };
      }
      const o=new T.Mesh(g,material);o.name="real267_barrier_"+name;group.add(o);
      if(b!==shade)mirror.add(o.clone());
    }
  }

  // R1: the two original tube skins and five skewed hoops are in three
  // baked batches. Retain the booth end panel and the slender upper rail.
  function removeTube40(geo, material) {
    if (!["white","grey","metal"].includes(material)) return;
    const p=geo.attributes.position, ix=geo.index.array, mask=new Uint8Array(p.count);
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      if (x<=6.57 || x>=8.76 || z<=-8.08 || z>=-2.21) continue;
      if (material==="metal" ? x>7.36 && x<7.40 && z> -6.69 && z< -6.64 && y>3.18 : y<=.021) continue;
      mask[i]=1;
    }
    const keep=[];
    for(let i=0;i<ix.length;i+=3) {
      if (!(mask[ix[i]] && mask[ix[i+1]] && mask[ix[i+2]])) keep.push(ix[i],ix[i+1],ix[i+2]);
    }
    geo.setIndex(keep);
  }

  function buildSlideExitLR() {
    const slideGroup=new T.Group();
    slideGroup.name="real267_slide_exit_lr";
    const CX=7.27, join=-3.43, mouth=-1.76, outR=.66, innerR=.615;
    const tau=2*Math.PI, seg=surfaces.small?48:76;
    const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=x=>Math.min(1,Math.max(0,x));
    const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
    const bell=x=>Math.exp(-x*x);
    const batch=()=>({p:[],c:[],i:[]});
    const shell=batch(),metal=batch(),mat=batch();
    const vertex=(b,p,r,g,blue)=>{b.p.push(p.x,p.y,p.z);b.c.push(r,g,blue)};
    const grey=(b,p,l)=>vertex(b,p,.93*l,.97*l,l);
    function link(b,base,n) {
      for (let i=0;i<n;i++) {
        const a=base+i,d=base+(i+1)%n;
        b.i.push(a,d,a+n,d,d+n,a+n);
      }
    }
    // All three finishes use the same hall probe. The bright softbox bands
    // move across the shell, while the enclosed liner sees very little sky.
    function mesh(b,style,name) {
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute(b.p,3));
      geo.setAttribute("color",new T.Float32BufferAttribute(b.c,3));
      geo.setIndex(b.i);geo.computeVertexNormals();
      const m=surfaces.finish(new T.MeshBasicMaterial({vertexColors:true,fog:false}),style);
      if (style!=="trim") {
        const build=m.onBeforeCompile;
        m.customProgramCacheKey=()=>"hall-white40";
        m.onBeforeCompile=function(s,renderer){
          build.call(this,s,renderer);
          s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`
            float dx40=max(.00055,length(fwidth(hP)));
            if (hKind==8.) {
              float sky40=smoothstep(.12,.47,vColor.r);
              float up40=max(.045,hRefl.y);
              vec2 lamp40=hP.xz+hRefl.xz*((4.74-hP.y)/up40);
              vec2 ld40=abs(lamp40-vec2(5.92,-2.3));
              float key40=gaussH(max(ld40-vec2(.86,.24),0.)/vec2(.28,.23));
              float panel40=gaussH(max(abs(lamp40-vec2(7.2,-5.35))-vec2(1.1,.08),0.)/vec2(.54,.18));
              float pearl40=smoothstep(.12,.72,hRefl.y)*(.32*key40+.24*panel40);
              outgoingLight*=mix(.37,1.,sky40);
              outgoingLight+=sky40*(vec3(1.,.966,.90)*pearl40+vec3(.048,.081,.109)*pow(max(0.,-hRefl.x),14.));
            } else {
              // Two lockstitch lines follow the rounded piping. Resolve to
              // a soft seam when the individual thread becomes sub-pixel.
              vec2 rel40=hP.xz-vec2(7.27,-1.78);
              vec2 q40=abs(rel40)-vec2(.856,1.176);
              float d40=.084-length(max(q40,0.))-min(0.,max(q40.x,q40.y));
              float span40=q40.x>q40.y?rel40.y:rel40.x;
              float u40=abs(fract(span40/.014)-.5);
              float groove40=abs(d40-.042);
              float fil40=1.-smoothstep(.0004,.00145+dx40*.55,abs(groove40-.0062));
              float yarn40=mix(.63,1.-smoothstep(.19,.41,u40),1.-smoothstep(.002,.011,dx40));
              float side40=1.-smoothstep(.0008,.003+dx40*.42,abs(hP.y-.025));
              float bind40=1.-smoothstep(.002,.008+dx40*.4,abs(d40-.021));
              outgoingLight*=1.-.24*exp2(-210.*groove40)-.22*side40;
              outgoingLight+=vec3(.057,.080,.091)*fil40*yarn40*min(1.,.003/dx40);
              outgoingLight+=vec3(.047,.30,.37)*bind40*smoothstep(1.13,1.22,rel40.y);
              outgoingLight*=1.+hVar*.34+hMicro*.16;
            }
            #include <opaque_fragment>`);
        };
      }
      const obj=new T.Mesh(geo,m);obj.name=name;slideGroup.add(obj);
    }

    // Sample the upper spine of real.bin, then ease the descent onto
    // the pad. Build one connected profile around the entire hollow tube.
    const heights=[.580,.839,1.099,1.362,1.628,1.897,2.169,2.445,2.726,3.012,3.306,3.610,3.930,4.300];
    function upper(z){
      const t=(-z-2.60)/5,j=Math.max(0,Math.min(12,Math.floor(t*13))),u=t*13-j;
      return V(CX+.88*(1-Math.cos(t*Math.PI/2)),heights[j]+(heights[j+1]-heights[j])*u,z);
    }
    const splice=upper(join);
    function axis(z){
      if (z<=join) return upper(z);
      const t=clamp((mouth-z)/(mouth-join));
      return V(CX+(splice.x-CX)*t*t,.738+(splice.y-.738)*Math.pow(t,2.85),z);
    }
    function frame(z){
      const c=axis(z),f=axis(z+.036).sub(axis(z-.036)).normalize();
      const up=f.clone().cross(V(1,0,0)).normalize();
      return {c,f,up,right:up.clone().cross(f).normalize()};
    }
    const joints=[-7.55,-6.831,-5.933,-5.036,-4.138,-3.241,-2.56];
    const rows=[];
    function skin(z,r,extension,inner) {
      const {c,f,up,right}=frame(z);
      const k=ease((z-mouth+.69)/.69);
      const shade=1-.28*bell(Math.min(...joints.map(t=>Math.abs(t-z)))/.079);
      const edge=1+.011*ease((z-mouth+.052)/.052);
      const count=shell.p.length/3;
      for(let j=0;j<seg;j++){
        const a=tau*j/seg, h=Math.sin(a), w=Math.cos(a);
        const overhang=k*(.114-.148*h)+extension;
        const v=c.clone().addScaledVector(right,w*r).addScaledVector(up,h*r).addScaledVector(f,overhang);
        const facing=clamp(.51+h*.44-w*.15);
        const ambient=(.32+.48*facing)*(.59+.41*ease((v.y-.062)/.32));
        const topShade=.71+.29*ease((z+5.44)/2.1);
        const bounce=.033+.50*Math.exp((z-mouth)*2.16)*(.67-.32*h);
        const value=shade*edge*((1-inner)*ambient*topShade+inner*bounce);
        vertex(shell,v,value*(1-.056*(1-facing)),value*(.996-.022*(1-facing)),value*(.985+.080*(1-facing)));
      }
      if (count) link(shell,count-seg,seg);
    }
    for(let i=0;i<=45;i++)rows.push(-7.60+(mouth+7.60)*i/45);
    for(const z of joints)rows.push(z-.045,z,z+.045);
    rows.push(mouth-.155,mouth-.095,mouth-.050,mouth-.026);
    rows.sort((a,b)=>a-b);
    for(const z of rows)skin(z,outR+.012*ease((z-mouth+.094)/.094),0,0);
    // Rolled return with a continuous, softly rounded inner edge.
    for(let i=1;i<9;i++){
      const a=i*Math.PI/9;
      skin(mouth,.642+.030*Math.cos(a),.031*Math.sin(a),.5-.5*Math.cos(a));
    }
    for(let i=rows.length-1;i>=0;i--){
      const z=rows[i];skin(z,innerR-.003*ease((z-mouth+.092)/.092),0,1);
    }

    // Stainless compression bands, narrow rubber gasket, and flush captive
    // screws. Profile vertices are shared along the circumference.
    function lathe(center,axis,x,y,profile,n) {
      let start=metal.p.length/3;
      for(const [t,r,c] of profile){
        const mid=center.clone().addScaledVector(axis,t);
        for(let i=0;i<n;i++){
          const a=tau*i/n;
          grey(metal,mid.clone().addScaledVector(x,r*Math.cos(a)).addScaledVector(y,r*Math.sin(a)),c);
        }
        if(metal.p.length/3-start>n)link(metal,metal.p.length/3-2*n,n);
      }
    }
    const band=[[-.034,.655,.052],[-.031,.665,.09],[-.022,.667,.086],[-.021,.674,.25],[-.016,.678,.66],[-.003,.678,.54],[0,.677,.36],[.003,.678,.54],[.016,.678,.63],[.021,.674,.43],[.022,.666,.067],[.031,.665,.083],[.034,.655,.042]];
    for (const z of joints) {
      const {c,f,up,right}=frame(z);
      lathe(c,f,right,up,band,seg);
      for(let i=0;i<12;i++){
        const phi=tau*(i+.5)/12;
        const n=right.clone().multiplyScalar(Math.cos(phi)).addScaledVector(up,Math.sin(phi));
        const tang=f.clone().cross(n);
        lathe(c,n,tang,f,[[.676,.011,.12],[.679,.011,.17],[.680,.008,.73],[.683,.007,.58],[.684,.004,.79],[.683,.003,.064],[.682,0,.046]],6);
      }
    }

    // Each support terminates against the curved underside and sits on a
    // flanged base. A dark rubber seat separates metal and moulded plastic.
    const horizontal=V(1,0,0),back=V(0,0,-1),vertical=V(0,1,0);
    function stand(x,z,bottom,top,r,normal) {
      const first=metal.p.length;
      const h=top-bottom, at=V(x,bottom,z);
      lathe(at,vertical,horizontal,back,[
        [0,r*1.98,.049],[.008,r*2,.09],[.016,r*1.95,.50],[.024,r*1.75,.47],
        [.025,r*1.21,.22],[.041,r*1.19,.58],[.046,r,.35],
        [h-.058,r,.31],[h-.054,r*1.17,.64],[h-.041,r*1.24,.48],
        [h-.036,r*1.63,.34],[h-.028,r*1.65,.52],[h-.02,r*1.60,.07],[h+.016,r*1.53,.041],[h+.017,0,.038]
      ],20);
      if(normal)for(let i=first;i<metal.p.length;i+=3){
        const p=metal.p;
        const slope=-(normal.x*(p[i]-x)+normal.z*(p[i+2]-z))/normal.y;
        p[i+1]+=slope*ease((p[i+1]-bottom-.046)/(h-.104));
      }
    }
    for (const z of [-6.062,-4.523]) {
      const {c,f}=frame(z);
      stand(c.x,z,0,c.y-outR/Math.sqrt(1-f.y*f.y),.052);
    }
    for(const z of [-2.36,-1.88])for(const side of [-1,1]){
      const {c,up,right}=frame(z);
      const joint=c.clone().addScaledVector(right,side*.419).addScaledVector(up,-Math.sqrt(outR*outR-.419*.419));
      stand(joint.x,joint.z,.057,joint.y,.046,joint.clone().sub(c));
    }

    // Vinyl-covered foam mat. Vary the vertex spacing around rolled edges
    // and compress the surface under the four bases and along the run-out.
    const dimX=.94,dimZ=1.26,corner=.084;
    const stops=h=>{
      const stops=[0];
      for(let i=1;i<=18;i++)stops.push((h-.11)*i/18);
      for(const margin of [.084,.064,.054,.042,.031,.022,.014,.006,0])stops.push(h-margin);
      return stops.slice(1).reverse().map(v=>-v).concat(stops);
    };
    const xs=stops(dimX),zs=stops(dimZ),nx=xs.length,nz=zs.length,outline=[];
    for(let j=0;j<nz;j++){
      const z=zs[j],dz=Math.max(0,Math.abs(z)-dimZ+corner);
      const span=dimX-corner+Math.sqrt(Math.max(0,corner*corner-dz*dz));
      for(let i=0;i<nx;i++){
        const x=xs[i]*span/dimX;
        const a=Math.abs(x)-dimX+corner,b=Math.abs(z)-dimZ+corner;
        const border=corner-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(0,Math.max(a,b));
        const feet=bell((Math.abs(x)-.419)/.11)*(bell((z+.65)/.13)+bell((z+.11)/.13));
        const tube=bell(x/.42)*ease((.72-z)/.46);
        const indentation=.014*feet+.009*tube+.005*bell(x/.29)*bell((z-.53)/.44);
        const top=.074-.016*bell(border/.015)-.004*bell((border-.042)/.009)-indentation;
        const ripple=.002*Math.cos(95*z+14*x)*bell((Math.abs(x)-.43)/.14)*bell((z+.27)/.66);
        const ao=(1-.70*tube-.30*feet)*(.63+.37*ease(border/.066));
        vertex(mat,V(CX+x,top+ripple,z-1.78),.027*ao,.039*ao,.054*ao);
        if(i&&j){const v=mat.p.length/3-1;mat.i.push(v-nx-1,v-1,v,v-nx-1,v,v-nx)}
      }
    }
    for(let i=0;i<nx;i++)outline.push(i);
    for(let j=1;j<nz;j++)outline.push(j*nx+nx-1);
    for(let i=nx-2;i>=0;i--)outline.push((nz-1)*nx+i);
    for(let j=nz-2;j>0;j--)outline.push(j*nx);
    let prior=outline;
    for(const [h,d,c] of [[.05,1.002,.034],[.039,1.003,.024],[.025,1,.014],[.016,1.001,.021],[.003,.993,.008]]){
      const row=[];
      for(const i of outline){
        const x=mat.p[3*i]-CX,z=mat.p[3*i+2]+1.78;
        row.push(mat.p.length/3);
        vertex(mat,V(CX+x*d,h,z*d-1.78),c*.62,c*.81,c);
      }
      for(let i=0;i<row.length;i++){
        const j=(i+1)%row.length;
        mat.i.push(prior[i],prior[j],row[j],prior[i],row[j],row[i]);
      }
      prior=row;
    }
    mesh(shell,"chute","real267_slide_chute_lr");
    mesh(metal,"trim","real267_slide_clamps40");
    mesh(mat,"matte","real267_slide_mat40");
    group.add(slideGroup);
    mirror.add(slideGroup.clone());
  }

  // 검은 유리·센서: 천장 줄 조명이 비치는 반사만 간단히 계산
  const gloss = color => new T.ShaderMaterial({
    uniforms: {tone: {value: new T.Color().setRGB(...color)}},
    vertexShader: `varying vec3 n, p; void main(){ vec4 w = modelMatrix*vec4(position,1.); p = w.xyz; n = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 tone; varying vec3 n, p;
      void main(){ vec3 v = normalize(cameraPosition-p), r = reflect(-v, normalize(n));
        float f = .04+.96*pow(1.-max(dot(v,normalize(n)),0.),5.), s = 0.;
        if (r.y > .02) { float z = (p.z+r.z/r.y*3.5-(${(info.origin[2] + .9).toFixed(3)}))/3.5; s = smoothstep(.10,.02,abs(fract(z+.5)-.5))*step(abs(p.x+r.x/r.y*3.5-${info.origin[0].toFixed(1)}),8.); }
        gl_FragColor = vec4(tone+f*(vec3(.10,.11,.13)+s*5.)+s*.05, 1.); }`
  });

  const fabric = await fabric267(T);

  let budgetStart=performance.now();
  for (const g of info.groups) {
    if(performance.now()-budgetStart>4){await nextBatch();budgetStart=performance.now();}
    if (g.set === "hall" && (g.mat === "day" || g.mat === "exit")) continue;
    let geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(take(g.pos, Float32Array), 3));
    geo.setAttribute("normal", new T.BufferAttribute(take(g.nor, Int8Array), 3, true));
    geo.setAttribute("uv1", new T.BufferAttribute(take(g.lm, Uint16Array), 2, true));
    geo.setAttribute("uv", new T.BufferAttribute(g.pic ? take(g.pic, Uint16Array) : new Uint16Array(g.count * 2), 2, true));
    geo.setIndex(new T.BufferAttribute(take(g.index, Uint32Array), 1));
    let mat;
    if (g.set === "hall") stripOldEntry267(geo,g.mat);
    if (g.set === "hall") removeTube40(geo,g.mat);
    if (g.set === "hall") retirePosts40(geo,g.mat);
    if(g.set==="hall"&&g.mat==="black")omitFrontSets12(geo);
    if(g.set==="hall"&&["white","grey","slat"].includes(g.mat))restoreWallLight12(geo,g.mat);
    // Retain original baked UVs while giving the front oak ribs a 72 mm return.
    if(g.set==="hall"&&g.mat==="slat"){
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++)if(Math.abs(pos.getZ(i)+8.99)<.001)pos.setZ(i,-8.968);
    }
    if (g.set === "hall" && g.mat === "black") {
      // The monitor and post are part of the baked hall mesh. Keep the display
      // screen, LED frame, counter and the other reception desk in their original places.
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (x > .76 && x < 1.35 && y > 1.04 && y < 1.49 && z > -7.01 && z < -6.965) {
          p.setX(i, x - .59);
        }
      }
    }
    if (g.set === "hall" && g.mat === "dark") removeSeatPlates267(geo);
    if(g.set==="hall" && g.mat==="white"){
      const p=geo.attributes.position,ix=geo.index.array,keep=[];
      const disk=i=>p.getY(i)<.023 && Math.hypot(p.getX(i),p.getZ(i)-4.2)<2.104;
      for(let i=0;i<ix.length;i+=3)
        if(!disk(ix[i])||!disk(ix[i+1])||!disk(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);
      geo.setIndex(keep);
    }

    if (g.set === "hall" && g.mat === "seat") {
      const replacement = cushions267(
        T, geo, lightHall, info.light.hall, g.color, fabric
      );
      geo.dispose();
      geo = replacement.geo;
      mat = replacement.mat;
    }
    else if (g.kind === "gloss") mat = gloss(g.color);
    else if (g.kind === "glow") { mat = new T.MeshBasicMaterial({fog: false}); mat.color.setRGB(...(g.mat === "cyan" ? [.021, .398, .76] : g.color)).multiplyScalar(glow[g.mat] ?? 1.5); }
    else if (g.kind === "glass") { mat = new T.MeshBasicMaterial({color: 0x9fd6dc, transparent: true, opacity: .045, depthWrite: false, side: T.DoubleSide, fog: false}); }
    else if (g.kind === "tex") {
      if (g.mat === "screen") {
        const sQuads = prepareScreenQuadsLR(geo).filter(q=>q.center.z> -8.90);
        omitFrontSets12(geo);
        mat = makeScreenSlideshowMatLR(screenLR, clock);
        const glowTex = makeRadialGlowTexLR();
        for (const q of sQuads) {
          // Subtle dynamic floor bounce glow reflecting current screen brightness & hue
          const bMat = new T.MeshBasicMaterial({
            map: glowTex, color: new T.Color(0.5, 0.5, 0.5),
            transparent: true, opacity: q.center.y > 3.2 ? 0.10 : 0.20,
            blending: T.AdditiveBlending, depthWrite: false, fog: false
          });
          const spanW = q.width * 1.45;
          const spanD = q.center.y > 3.2 ? 2.8 : 2.3;
          const pad = new T.Mesh(new T.PlaneGeometry(spanW, spanD), bMat);
          pad.rotation.x = -Math.PI / 2;
          pad.rotation.z = Math.atan2(q.normal.x, q.normal.z);
          const fwd = q.center.y > 3.2 ? 2.0 : 1.45;
          pad.position.set(q.center.x + q.normal.x * fwd, 0.008, q.center.z + q.normal.z * fwd);
          pad.renderOrder = 2;
          group.add(pad);
          screenBouncePads.push({sid: q.sid, mat: bMat, baseOp: q.center.y > 3.2 ? 0.15 : 0.29});
        }
      } else {
        mat = new T.MeshBasicMaterial({map: pictures[g.mat], fog: false});
        mat.color.setScalar(g.power);
      }
    } else {
      mat = new T.MeshBasicMaterial({lightMap: lights[g.set], lightMapIntensity: info.light[g.set] * Math.PI, fog: false});
      mat.color.setRGB(...g.color);
      if (g.set === "hall" && (g.mat === "black" || g.mat === "dark")) {
        ceilingLight267(mat, g.mat);
      }
      if (g.set === "hall" && ["white","slat","warm","metal","grey"].includes(g.mat)) {
        hallLightFinal267(mat,g.mat);
      }
    }
    if(g.set==="hall" && g.kind==="lit")mat=surfaces.finish(mat,g.mat);
    const mesh = new T.Mesh(geo, mat);
    mesh.name = "real267_" + g.set + "_" + g.mat;
    group.add(mesh);
    if (g.mat !== "floor" && g.kind !== "glass") mirror.add(new T.Mesh(geo, mat));
  }
  hallFittings40(T,group,mirror);
  const ceilingParts = ceilingParts267(T);
  ceilingParts.mat=surfaces.finish(ceilingParts.mat,"trim");
  const ceilingMesh = new T.Mesh(ceilingParts.geo, ceilingParts.mat);
  ceilingMesh.name = "real267_hall_ceiling_parts";
  group.add(ceilingMesh);
  mirror.add(new T.Mesh(ceilingParts.geo, ceilingParts.mat));

  const strips = glowStrips267(T);
  const stripMesh = new T.Mesh(strips.geo, strips.mat);
  const reflectedStrips = new T.Mesh(strips.geo, strips.mat);
  stripMesh.name = "real267_hall_light_glow";
  reflectedStrips.name = "real267_mirror_light_glow";
  stripMesh.renderOrder = 1;
  reflectedStrips.renderOrder = -1;
  group.add(stripMesh);
  mirror.add(reflectedStrips);

  await nextBatch();
  W4.hallProgress(49,"작품 배치");
  const galTexLR = await buildGalleryWallsLR();
  await nextBatch();
  const entry = galleryEntry267();
  group.add(entry);
  mirror.add(entry.clone());
  buildSlideExitLR();
  installBelts40();
  // Floor inlay follows the actual aisle around the left end of the display.
  {
    const path=new T.CatmullRomCurve3([
      [.32,1.04],[-.73,1.04],[-1.64,.85],[-1.99,.27],[-1.98,-.91],
      [-1.53,-2.60],[-1.20,-4.37],[-1.20,-6.35],[-1.20,-7.62]
    ].map(([x,z])=>new T.Vector3(x,.009,z)));
    const pos=[],tex=[],idx=[];
    for(const [i,t] of [.055,.153,.252,.365,.495,.635,.777,.906,.967].entries()){
      const p=path.getPointAt(t),f=path.getTangentAt(t),r=new T.Vector3(-f.z,0,f.x);
      const size=i<4?.335:i<6?.42:.47;
      for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const a=p.clone().addScaledVector(r,x*size).addScaledVector(f,z*size);
        pos.push(a.x,a.y,a.z);tex.push(x,z);
      }
      const k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(tex,2));g.setIndex(idx);
    const route=new T.Mesh(g,new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;
      void main(){
        vec2 p=vec2(abs(v.x),v.y)-vec2(0.,.33),axis=vec2(.56,-.61);
        float d=length(p-axis*clamp(dot(p,axis)/dot(axis,axis),0.,1.));
        float blur=max(.008,fwidth(d)*.68);
        float line=1.-smoothstep(.088-blur,.088+blur,d);
        gl_FragColor=vec4(mix(vec3(.055,.57,.43),vec3(.41,.97,.77),line),line*.84+.15*exp(-d*d*13.));
        #include <colorspace_fragment>
      }`
    }));
    route.name="hallExitPath";route.renderOrder=6;route.raycast=()=>{};group.add(route);
  }

  // The old inverted hall is kept detached from drawing for the Quest installer.
  mirror.visible=false;
  mirror.scale.y = -1;
  mirror.position.y = -.004;
  group.add(mirror);
  group.position.set(...info.origin);
  group.visible = false;
  world.scene.add(group);
  group.updateMatrixWorld(true);
  let sent23=0;
  for(const tex of [lightHall,lightHero,screen,screenLR,galleryLR,mural,label,sign,fabric,...galTexLR]){
    W4.hallProgress(55+Math.floor(12*sent23++/(9+galTexLR.length)),"전시장 그림");
    await nextBatch();
    world.renderer.initTexture(tex);
  }
  await nextBatch();
  const before = world.scene.onBeforeRender;
  world.scene.onBeforeRender = function (...a) {
    before?.apply(this, a);
    const tSec = performance.now() / 1000;
    surfaces.reflect4.value=W4.quality4<5;
    clock.value = tSec;
    standPower1222.value=stillStand.matches?.94:.94+.06*Math.sin(1.05*tSec);
    group.visible = document.body.dataset.state === "REAL";
    if (group.visible) {
      if (screenBouncePads.length) {
        const tCycle = tSec / SLIDE_DUR_LR;
        const baseIdx = Math.floor(tCycle);
        const localT = (tCycle - baseIdx) * SLIDE_DUR_LR;
        const edge0 = SLIDE_DUR_LR - SLIDE_FADE_LR;
        const u = Math.min(1, Math.max(0, (localT - edge0) / SLIDE_FADE_LR));
        const k = u * u * (3 - 2 * u);
        for (const bp of screenBouncePads) {
          const iA = (baseIdx + bp.sid * 2) % 10;
          const iB = (iA + 1) % 10;
          const cA = SCREEN_TINTS_LR[iA], cB = SCREEN_TINTS_LR[iB];
          const r = cA[0] + (cB[0] - cA[0]) * k;
          const g = cA[1] + (cB[1] - cA[1]) * k;
          const b = cA[2] + (cB[2] - cA[2]) * k;
          bp.mat.color.setRGB(r, g, b);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          bp.mat.opacity = bp.baseOp * (0.45 + 1.15 * lum);
        }
      }
      window.__quest285?.bind(a[0], a[2]);
    }
  };
  W4.hallBaseReady(group);
  W4.hallProgress(68,"제품 배치");
  await installQuest285(T, world, group, info);
  W4.hallProgress(78,"반사 준비");
  await surfaces.reflect(group,mirror);
  window.__quest285?.prepare4(world.renderer);
  W4.hallProgress(85,"전시장 표면");
  if(!W4.software&&!W4.hallFast)await world.warmHall(group);
  return group;
}

return {prepare,handleKey,clearEffect,transition,hall,readyProbe};
})();
