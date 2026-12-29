# Build und Abnahme

## Reproduktion unter Linux

Voraussetzungen sind Node 24, Bash, [WASI SDK 25](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-25), für den Referenztest g++ mit C++20, zlib-Entwicklungsdateien und [JUCE 9.0.4](https://github.com/juce-framework/JUCE/tree/9.0.4). Mit leerem build-Verzeichnis beginnen, wenn die JUCE-Version oder Compilerflags wechseln.

```sh
WASI_SDK=/pfad/zum/wasi-sdk bash build.sh
JUCE=/pfad/zu/JUCE-9.0.4 bash native.sh
build/ref coeff | diff coeff.h -
node check.mjs > results.csv
bash package.sh
```

build.sh erzeugt die Parameterliste für beide Builds und synth.wasm. Die Webfassung verwendet die auf den Mono-Signalpfad pro Stimme übertragene JUCE-Polyphasen-IIR-Verarbeitung mit vierfachem Oversampling. Die Koeffizienten liefert der native JUCE-Filterdesigner. init setzt die Abtastrate und Seed 42. values und aux liefern Speicheradressen, message übernimmt MIDI, render liefert 128 Float32-Samples. Gleichstufige Stimmung, A4 = 440 Hz. Kein globaler Effektbus von KoniSynth.

## Ergebnisse

check.mjs spielt bei 48 kHz je eine Sekunde MIDI 48, Velocity 100, Note-off bei Sample 30720. In build liegen die 32 Mono-Renders als f32. Alle 1.536.000 Samples stimmen mit dem nativ kompilierten Polivoks-Modul mit echter JUCE-Verarbeitung überein. Das prüft diese Testfolge, keine beliebigen Spielverläufe oder die komplette KoniSynth-Anwendung. Im letzten Lauf benötigte die WASM-Schleife für 32 Sekunden 2,01 s Wandzeit und 6,07 % eines CPU-Kerns bezogen auf Echtzeit, einschließlich Kopieren unter Node.

Browserprüfung mit Playwright 1.66.1, lokalem Server wie in README und aktivem Audioausgang. Nach Installation von Playwright und seinen Browsern in einer Testumgebung:

```sh
CHROME=/pfad/chrome EDGE=/pfad/msedge BROWSERS=chrome,edge,firefox,webkit node browser.cjs
```

Chrome 159, Edge 155, Firefox 162 und WebKit 27.2 lieferten Audio, wechselten alle Presets und bestanden Speichern, Export/Import, simulierten MIDI-Eingang, Learn über Reload, Sustain und Panic. Chrome und Edge bestanden zusätzlich zwei simultane Touchpunkte via CDP. Desktop- und Mobilansicht visuell geprüft. Screenshots erzeugt browser.cjs unter /tmp. Bei 44,1 kHz meldeten Chrome und Edge 11,6 ms Basis- und 32 ms Ausgabelatenz mit virtuellem Audiogerät. Firefox meldete 0 und 41,4 ms, WebKit 11,6 und 0 ms. Nullwerte sind keine verlässlichen Messungen. Physische Ende-zu-Ende-Latenz und Safari bleiben offen.

## Veröffentlichung

Der Projektstamm kann direkt über GitHub Pages laufen. Das Repository war privat, has_pages=false. Die Integration erhielt HTTP 403 auf die Pages-API. Unter Settings → Pages „Deploy from a branch“, main und /(root) wählen, sofern der Tarif öffentliche Pages erlaubt. Nach dem Deployment anonym die Zieladresse, synth.wasm und source.zip prüfen, AUDIO starten und mit MIDI-Hardware testen. Vor jeder Veröffentlichung das Quellarchiv aktualisieren.
