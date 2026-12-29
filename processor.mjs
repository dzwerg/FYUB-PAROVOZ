import { setup } from "./engine.mjs";
class Parovoz extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super();
    const e = (this.e = setup(processorOptions, sampleRate));
    this.params = new Float32Array(e.memory.buffer, e.values(), 39);
    this.input = new Float32Array(e.memory.buffer, e.aux(), 128);
    this.port.onmessage = ({ data }) =>
      data instanceof Float32Array ? this.params.set(data) : e.message(...data);
  }
  process(inputs, outputs) {
    const src = inputs[0][0];
    if (src) this.input.set(src);
    else this.input.fill(0);
    const ptr = this.e.render();
    this.out ??= new Float32Array(this.e.memory.buffer, ptr, 128);
    outputs[0][0].set(this.out);
    return true;
  }
}
registerProcessor("parovoz", Parovoz);
