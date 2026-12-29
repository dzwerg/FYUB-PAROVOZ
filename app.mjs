import factory from "./bank.mjs";
const $ = (id) => document.getElementById(id),
  info = (s) => ($("status").textContent = s);
const specs = await (await fetch("params.json")).json(),
  ids = Object.keys(specs);
const defaults = Object.fromEntries(ids.map((k) => [k, specs[k][2]]));
const values = { ...defaults },
  custom = JSON.parse(localStorage.fyubBank || "{}"),
  map = JSON.parse(localStorage.fyubMap || "{}");
const bank = $("bank"),
  all = { ...factory, ...custom };
let ctx,
  node,
  gain,
  starting,
  source,
  learning = false,
  target,
  port,
  access;
const send = (data) => node?.port.postMessage(data);
function sync() {
  send(Float32Array.from(ids, (k) => values[k]));
}
async function start() {
  ctx ??= new AudioContext({ latencyHint: "interactive" });
  if (ctx.state !== "running") ctx.resume();
  starting ??= (async () => {
    await ctx.audioWorklet.addModule("processor.mjs");
    const module = await WebAssembly.compile(
      await (await fetch("synth.wasm")).arrayBuffer(),
    );
    node = new AudioWorkletNode(ctx, "parovoz", {
      outputChannelCount: [1],
      processorOptions: module,
    });
    gain = ctx.createGain();
    gain.gain.value = +$("volume").value;
    node.connect(gain).connect(ctx.destination);
    node.onprocessorerror = () => info("Audiofehler – Seite neu laden");
    sync();
    $("start").textContent = "● AUDIO";
    info(
      ctx.sampleRate +
        " Hz · " +
        (1000 * ctx.baseLatency).toFixed(1) +
        " ms Basis",
    );
  })();
  return starting;
}
window.addEventListener("unhandledrejection", (ev) => info(ev.reason.message));
$("start").onclick = start;
$("volume").oninput = (e) => {
  set("Master", +e.target.value);
};
$("mic").onclick = async () => {
  await start();
  if (source) {
    source.disconnect();
    source.mediaStream.getTracks().forEach((t) => t.stop());
    source = null;
  } else {
    source = ctx.createMediaStreamSource(
      await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      }),
    );
    source.connect(node);
  }
  $("mic").classList.toggle("on", !!source);
};
for (const b of document.querySelectorAll("[data-x]"))
  b.onclick = () =>
    ($("panel").parentNode.scrollLeft =
      $("panel").offsetWidth * Number(b.dataset.x));
$("power").onclick = async () => {
  if (ctx?.state === "running") {
    panic();
    await ctx.suspend();
    $("start").textContent = "▶ AUDIO";
  } else {
    await start();
    $("start").textContent = "● AUDIO";
  }
};
specs.Master = [0, 1, 0.7, 79, 481];
const discrete = (k) =>
  /^(Wave.|Range.|LfoWave|Voice|Voices|RangeMode|Poly|FilterMode|.Loop|KeyOn)$/.test(
    k,
  );
const skew = (k) => (/Attack|Decay|Release|Cutoff|Glide/.test(k) ? 3 : 1);
function norm(k) {
  const [a, b] = specs[k];
  return ((values[k] - a) / (b - a)) ** (1 / skew(k));
}
function set(k, x, show = true) {
  const [a, b] = specs[k],
    el = $(k);
  x = Math.max(a, Math.min(b, x));
  values[k] = discrete(k) ? Math.round(x) : x;
  if (k === "Master") {
    $("volume").value = x;
    if (gain) gain.gain.value = x;
  }
  const t = norm(k);
  el.style.setProperty("--angle", -140 + 280 * t + "deg");
  el.style.setProperty("--level", 100 * t + "%");
  el.classList.toggle("active", !!values[k]);
  el.value = values[k];
  el.checked = !!values[k];
  el.title = k + " " + Number(values[k].toFixed(4));
  if (show) {
    info(el.title);
    sync();
  }
}
function adjust(k, t) {
  const [a, b] = specs[k];
  set(k, a + (b - a) * Math.max(0, Math.min(1, t)) ** skew(k));
}
function learn(k) {
  $(target)?.classList.remove("selected");
  target = k;
  $(target)?.classList.add("selected");
  info(k ? k + " · MIDI CC bewegen" : "Parameter wählen");
}
$("learn").onclick = () => {
  learning = !learning;
  $("learn").classList.toggle("on", learning);
  learn(null);
  if (!learning) info("Learn aus");
};
for (const [k, [a, b, d, x, y]] of Object.entries(specs)) {
  if (!x) {
    $(k).oninput = (e) =>
      set(k, k === "Poly" ? +e.target.checked : +e.target.value);
    $(k).onclick = () => {
      if (learning) learn(k);
    };
    continue;
  }
  const el = document.createElement("button");
  el.id = k;
  el.className =
    "dial " +
    (b === 1 && discrete(k)
      ? "switch"
      : /Wave|Range[12]/.test(k)
        ? "big"
        : k === "Pedal"
          ? "pedal"
          : "");
  el.style.left = x / 16 + "%";
  el.style.top = (y - 22) / 5.37 + "%";
  el.setAttribute("aria-label", k);
  $("panel").append(el);
  let drag;
  el.onpointerdown = (e) => {
    if (learning) return learn(k);
    el.setPointerCapture(e.pointerId);
    drag = { y: e.clientY, t: norm(k), moved: false };
    info(el.title);
  };
  el.onpointermove = (e) => {
    if (!drag || !el.hasPointerCapture(e.pointerId)) return;
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) > 3) drag.moved = true;
    if (drag.moved) adjust(k, drag.t + dy / (e.shiftKey ? 900 : 140));
  };
  el.onpointerup = () => {
    if (drag && !drag.moved && discrete(k))
      set(k, values[k] === b ? a : values[k] + 1);
    drag = null;
  };
  el.onpointercancel = () => (drag = null);
  el.ondblclick = () => {
    if (!discrete(k)) set(k, d);
  };
  el.onkeydown = (e) => {
    if (["ArrowUp", "ArrowDown", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      if (learning) return learn(k);
      const sign = e.key === "ArrowDown" ? -1 : 1;
      if (discrete(k))
        set(k, values[k] === b && sign > 0 ? a : values[k] + sign);
      else adjust(k, norm(k) + sign * 0.01);
    }
  };
}
set("Master", 0.7, false);
const held = new Map(),
  deferred = new Set();
let sustain = false,
  base = 48;
function mark(n, on) {
  $("n" + n)?.classList.toggle("lit", on);
}
function off(id) {
  const n = held.get(id);
  held.delete(id);
  if (n === undefined || [...held.values()].includes(n)) return;
  if (sustain) {
    deferred.add(n);
    return;
  }
  mark(n, false);
  send([128, n, 0]);
}
async function on(id, n, v = 100) {
  if (held.get(id) === n) return;
  off(id);
  const duplicate = [...held.values()].includes(n);
  held.set(id, n);
  mark(n, true);
  if (duplicate) return;
  if (deferred.delete(n)) send([128, n, 0]);
  if (!node || ctx.state !== "running") await start();
  if (held.get(id) === n) send([144, n, v]);
}
function panic() {
  held.clear();
  deferred.clear();
  sustain = false;
  document.querySelectorAll(".lit").forEach((el) => el.classList.remove("lit"));
  send([255, 0, 0]);
  set("KeyOn", 0, false);
  sync();
}
$("panic").onclick = panic;
window.onblur = panic;
function keyboard() {
  panic();
  const keys = $("keys");
  keys.replaceChildren();
  const whites = innerWidth < 700 ? 14 : 28;
  let w = 0;
  for (let n = base; w < whites; n++) {
    const el = document.createElement("div");
    el.id = "n" + n;
    el.dataset.note = n;
    el.className = "key";
    if ([1, 3, 6, 8, 10].includes(n % 12)) {
      el.classList.add("black");
      el.style.left = ((w - 0.31) * 100) / whites + "%";
      el.style.width = 62 / whites + "%";
    } else w++;
    if (n % 12 === 0) el.textContent = "C" + (n / 12 - 1);
    keys.append(el);
  }
  $("oct").textContent = "C" + (base / 12 - 1);
}
$("down").onclick = () => {
  base = Math.max(0, base - 12);
  keyboard();
};
$("up").onclick = () => {
  base = Math.min(72, base + 12);
  keyboard();
};
matchMedia("(max-width:699px)").onchange = keyboard;
const keys = $("keys");
function touch(e) {
  const n = document.elementFromPoint(e.clientX, e.clientY)?.dataset.note;
  if (n) on(e.pointerId, +n);
  else off(e.pointerId);
}
keys.onpointerdown = (e) => {
  e.preventDefault();
  keys.setPointerCapture(e.pointerId);
  touch(e);
};
keys.onpointermove = (e) => {
  if (keys.hasPointerCapture(e.pointerId)) touch(e);
};
keys.onlostpointercapture =
  keys.onpointercancel =
  keys.onpointerup =
    (e) => off(e.pointerId);
const codes = "AWSEDFTGYHUJKOLP".split("").map((x) => "Key" + x);
window.onkeydown = (e) => {
  if (
    !e.repeat &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    codes.includes(e.code) &&
    e.target !== bank
  )
    on(e.code, base + codes.indexOf(e.code));
};
window.onkeyup = (e) => off(e.code);
function midi({ data: [s, n, v] }) {
  const type = s & 240,
    id = (s % 16) + "-" + n;
  if (type === 144 && v) return on(id, n, v);
  if (type === 128 || type === 144) return off(id);
  if (type === 224) return send([224, n, v]);
  if (type !== 176) return;
  if (n === 120 || n === 123) return panic();
  if (n === 64) {
    sustain = v >= 64;
    if (!sustain) {
      for (const pitch of deferred) {
        mark(pitch, false);
        send([128, pitch, 0]);
      }
      deferred.clear();
    }
    return;
  }
  if (learning && target) {
    map[n] = target;
    localStorage.fyubMap = JSON.stringify(map);
    $("learn").click();
  }
  const k = map[n] ?? (n === 1 ? "Pedal" : null);
  if (k) adjust(k, v / 127);
}
const devices = $("devices");
devices.onchange = () => {
  panic();
  if (port) port.onmidimessage = null;
  port = access.inputs.get(devices.value);
  if (port) port.onmidimessage = midi;
};
$("midi").onclick = async () => {
  await start();
  if (!navigator.requestMIDIAccess) return info("Web MIDI nicht verfügbar");
  access = await navigator.requestMIDIAccess();
  function refresh() {
    const old = devices.value;
    devices.replaceChildren(
      ...Array.from(access.inputs.values(), (p) => new Option(p.name, p.id)),
    );
    if (access.inputs.has(old)) devices.value = old;
    devices.hidden = false;
    devices.onchange();
    info(port ? port.name : "Kein MIDI-Eingang");
  }
  access.onstatechange = refresh;
  refresh();
};
function apply(p) {
  panic();
  for (const k of ids) set(k, p[k] ?? defaults[k], false);
  sync();
}
bank.onchange = () => {
  apply(all[bank.value]);
  info(bank.value);
  bank.blur();
};
for (const name of Object.keys(all)) bank.add(new Option(name, name));
for (const [id, delta] of [
  ["prev", -1],
  ["next", 1],
])
  $(id).onclick = () => {
    bank.selectedIndex =
      (bank.selectedIndex + delta + bank.length) % bank.length;
    bank.onchange();
  };
$("save").onclick = () => {
  const name = prompt("Preset-Name")?.trim();
  if (!name) return;
  const k = "User · " + name;
  if (!all[k]) bank.add(new Option(k, k));
  all[k] = custom[k] = { ...values };
  localStorage.fyubBank = JSON.stringify(custom);
  bank.value = k;
  info(k);
};
$("store").onclick = () => {
  const a = document.createElement("a");
  a.download = "Parovoz.json";
  a.href = URL.createObjectURL(
    new Blob([
      JSON.stringify(
        Object.fromEntries(ids.map((k) => [k, values[k]])),
        null,
        2,
      ),
    ]),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("load").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  try {
    const p = JSON.parse(await e.target.files[0].text());
    if (
      !ids.every(
        (k) =>
          Number.isFinite(p[k]) &&
          p[k] >= specs[k][0] &&
          p[k] <= specs[k][1] &&
          (!discrete(k) || Number.isInteger(p[k])),
      )
    )
      throw Error();
    apply(p);
    info("Import OK");
  } catch {
    info("Ungültiges Preset");
  }
  e.target.value = "";
};
$("dice").onclick = () => {
  apply(defaults);
  for (const k of "Wave1 Wave2 Range1 Range2 Mix1 Mix2 Cutoff Reso Detune FDecay FSustain LfoRate".split(
    " ",
  ))
    adjust(k, Math.random());
  set("Mix1", Math.max(0.35, values.Mix1));
  info("Zufall");
};
keyboard();
bank.onchange();
