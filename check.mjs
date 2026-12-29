import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { setup } from "./engine.mjs";
import bank from "./bank.mjs";
const params = JSON.parse(fs.readFileSync("params.json"));
const mod = new WebAssembly.Module(fs.readFileSync("synth.wasm"));
let ms = 0,
  cpu = 0;
console.log("Patch,Peak,RMS,MaxError,RMSError");
for (const [name, patch] of Object.entries(bank)) {
  const e = setup(mod, 48000);
  const values = new Float32Array(e.memory.buffer, e.values(), 39);
  values.set(Object.entries(params).map(([k, a]) => patch[k] ?? a[2]));
  const ref = execFileSync("build/ref", { input: values });
  const y = new Float32Array(48000);
  const start = performance.now();
  const before = process.cpuUsage();
  for (let i = 0; i < 375; i++) {
    if (!i) e.message(144, 48, 100);
    if (i === 240) e.message(128, 48, 0);
    y.set(new Float32Array(e.memory.buffer, e.render(), 128), i * 128);
  }
  ms += performance.now() - start;
  const used = process.cpuUsage(before);
  cpu += used.user + used.system;
  fs.writeFileSync("build/" + name + ".f32", y);
  let peak = 0,
    sum = 0,
    max = 0,
    d = 0;
  y.forEach((v, i) => {
    const err = v - ref.readFloatLE(i * 4);
    peak = Math.max(peak, Math.abs(v));
    sum += v * v;
    max = Math.max(max, Math.abs(err));
    d += err * err;
  });
  console.log(
    [name, peak, Math.sqrt(sum / y.length), max, Math.sqrt(d / y.length)].join(
      ",",
    ),
  );
  if (!(peak > 0.001 && peak < 1 && max < 0.001)) process.exitCode = 1;
}
console.error(ms, "ms per 32 seconds");
console.error(cpu / 320000, "% CPU");
