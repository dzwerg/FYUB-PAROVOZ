#!/bin/bash
set -eu
mkdir -p build
zip -q -X build/source.zip .nojekyll .gitignore LICENSE ADDITIONAL-TERMS.txt THIRD-PARTY-NOTICES.txt README.md PLAN.md HANDOFF.md upstream/* *.mjs browser.cjs *.sh bridge.cpp host.h coeff.h params.json results.csv index.html style.css synth.wasm
mv build/source.zip source.zip
