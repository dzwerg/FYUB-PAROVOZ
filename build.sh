#!/bin/bash
set -eu
mkdir -p build
node -e 'Object.keys(require("./params.json")).forEach(k=>console.log("PARAM("+k+")"))' >build/params.inc
"${WASI_SDK:?}/bin/clang++" -std=c++20 -O3 -Wl,--strip-all -ffp-contract=off -mexec-model=reactor -fno-exceptions bridge.cpp -o synth.wasm -Wl,--export=init,--export=render,--export=message,--export=values,--export=aux
