# FYUB – ПАРОВОЗ

DATENZWERGS EDELSCHROTT · kostenlos · AGPLv3

Ein Web-Synthesizer mit der Polivoks-Engine aus KoniSynth. Mono, Duo und bis zu acht Stimmen im Poly-Modus. Die 32 einzeln programmierten Sounds umfassen acht Bässe, acht Leads und je vier Plucks, Keys, Effekte und Sequencer-Klänge.

## Spielen

Der fertige Build liegt im Projektstamm. Nach dem Entpacken dort `python3 -m http.server 8071 --bind 127.0.0.1` ausführen und [localhost](http://127.0.0.1:8071/) öffnen. AudioWorklet braucht HTTPS oder localhost.

* AUDIO antippen, dann die Klaviatur spielen. Auf einer deutschen Tastatur entsprechen A W S E D F T G Z H U J K einer chromatischen Oktave. OCT wechselt die Lage. Panic stoppt alle Stimmen.
* Regler vertikal ziehen, mit Umschalt fein einstellen, per Doppelklick zurücksetzen. Wahlschalter antippen oder ziehen. Auf kleinen Displays lässt sich das Panel seitlich verschieben. Die Abschnittstasten springen direkt zum gewünschten Modul.
* MIDI öffnet die Eingangsauswahl in Browsern mit Web MIDI. Für Learn zuerst Learn, dann den Regler und schließlich den Hardware-Controller betätigen. Der Browser speichert Zuordnungen pro Website. CC1 bedient standardmäßig das Filterpedal, CC64 Sustain, CC120/123 Panic. Pitchbend umfasst ±2 Halbtöne. Velocity wird übergeben, die Originalengine hat keine anschlagabhängige Lautstärke.
* Speichern legt lokale Sounds an. Export und Import übertragen die 39 Parameter als JSON. Der Würfel variiert eine Auswahl der Parameter. Aux In aktiviert mit Erlaubnis den Audioeingang. Kopfhörer verwenden und AUX IN vorsichtig aufdrehen.
* [Quellarchiv](source.zip) · [Build und Tests](HANDOFF.md) · [Projektstand](PLAN.md)

## Herkunft und Rechte

Based on KoniSynth by @k0n1m4k1 - https://github.com/k0n1m4k1/KoniSynth

Modifizierte Webfassung von DATENZWERGS EDELSCHROTT. OpenAI Codex unterstützte Portierung, Bedienoberfläche, Preset-Programmierung, Tests und Dokumentation.

KoniSynth © 2026 @k0n1m4k1. [Originalrevision](https://github.com/k0n1m4k1/KoniSynth/tree/67dad827ebabc5a38970fd47beb71fd69257bfae). Die Dateien in upstream stammen aus Source/Engines/Polivoks.h, Source/UI/PolivoksPanel.h und PolivoksType.h, Resources/polivoks/logo.svg und docs/images/engines/polivoks.png. osc.h und ranges.h enthalten die benötigten Auszüge aus Source/Dsp/OscillatorCore.h und Source/Params/Layout.h. Das Originalbild trägt die kyrillische Beschriftung. Die Webfassung überlagert es mit eigenen beweglichen Bedienelementen, dem FYUB-Schriftzug und dem Dampfplauderer-Dreieck. Alle Rechte an ursprünglichen Grafiken und Kennzeichen verbleiben bei den jeweiligen Rechteinhabern.

[GNU AGPLv3](LICENSE) mit [Zusatzbedingungen für KoniSynth gemäß §7](ADDITIONAL-TERMS.txt). [Vollständige ursprüngliche Dritthinweise](THIRD-PARTY-NOTICES.txt), einschließlich JUCE 9.0.4. Nur die Polivoks-Engine ist enthalten.
