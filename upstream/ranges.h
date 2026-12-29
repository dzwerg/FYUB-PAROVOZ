// KoniSynth - Copyright (C) 2026 @k0n1m4k1 - GNU AGPLv3 with additional terms under section 7 (see LICENSE and ADDITIONAL-TERMS.txt)
namespace PolivoksRange
{
constexpr float detuneMin = -4.980f, detuneMax = 3.863f; // semitonos
// Recorridos del aparato calculados con el esquema de servicio (ruskeys.net, hojas polcxem*, User/Polivoks/HARDWARE.md §10);
// el cálculo, en Engines/Polivoks.h. Valores nominales: C7 del LFO y los 5 µF de las envolventes son electrolíticos К50-6
// ЧАСТОТА (hoja 15): T = 2·R·C7·ln(1,3), R = R15 6,8 kΩ + R107 0..100 kΩ, C7 10 µF: 28,03 .. 1,784 Hz
constexpr float lfoRateMin = 1.784f, lfoRateMax = 28.03f;              // Hz
// ГЛИССАНДО (hojas 16 y 6): τ = (R24 1 kΩ + R48 0..4,7 MΩ) · C4 0,22 µF
constexpr float glideMax = 1.034f;                                     // s
// Envolventes (hojas 3, 13 y 14), τ = (R serie + reóstato 0..1,0 MΩ) · 5 µF; R serie 200 Ω salvo la caída del filtro (4,3 kΩ)
constexpr float attackMin = 0.0010f, ampDecayMin = 0.0010f, releaseMin = 0.0010f, timeMax = 5.001f;
constexpr float filterDecayMin = 0.0215f, filterDecayMax = 5.022f;     // s
}
