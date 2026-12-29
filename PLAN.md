# Projektstand

1. DSP umgesetzt. Unveränderter Polivoks-Header, 39 Parameter, nativer Referenztest und WASM-Build.
2. Webpanel umgesetzt. Originalgrafik mit interaktiven HTML/CSS-Reglern. Die LFO-Leuchte und die Filtergrafik im Hintergrund sind statisch. Die ausgegrauten Phones/Output-Elemente der Vorlage bleiben inaktiv.
3. MIDI, Learn, Tastatur, Multitouch und Panic umgesetzt. Hardwaretest mit realem MIDI-Gerät und Touchscreen steht aus. Im geprüften Standardbranch von analogBEAST-WEB lag nur eine README.
4. 32 Presets einzeln gerendert. Messwerte in results.csv. Musikalische Hörabnahme auf Studiomonitoren offen.
5. Tests auf Linux abgeschlossen. Safari auf Apple-Hardware und öffentliche GitHub-Pages-Abnahme offen. Zieladresse https://dzwerg.github.io/FYUB-PAROVOZ/

## Spätere Hosts

Die Trennung von Engine, Hostadapter (bridge.cpp, host.h), Parameterdaten (params.json) und Browser (processor.mjs, app.mjs) ermöglicht eigene Adapter für MPC, MOVE NXT, OP-1 Field, VST3 und iOS. Die Reihenfolge in params.json ist Teil der Schnittstelle. Neue Hosts müssen Blockgrößen auf 128 Samples abbilden, die Parameterreihenfolge prüfen und die Referenzsignale vergleichen. Keine weiteren Zielplattformen implementiert.
