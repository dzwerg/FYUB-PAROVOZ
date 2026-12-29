export function setup(module, rate) {
  const unsupported = () => 8;
  const e = new WebAssembly.Instance(module, {
    wasi_snapshot_preview1: {
      fd_close: unsupported,
      fd_seek: unsupported,
      fd_write: unsupported,
    },
  }).exports;
  e._initialize();
  e.init(rate);
  return e;
}
