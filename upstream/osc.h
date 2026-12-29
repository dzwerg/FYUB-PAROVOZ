// KoniSynth - Copyright (C) 2026 @k0n1m4k1 - GNU AGPLv3 with additional terms under section 7 (see LICENSE and ADDITIONAL-TERMS.txt)
static float polyBlep (double t, double dt)
{
    if (t < dt)       { t /= dt;               return (float) (t + t - t * t - 1.0); }
    if (t > 1.0 - dt) { t = (t - 1.0) / dt;    return (float) (t * t + t + t + 1.0); }
    return 0.0f;
}

// Formas mezcla, códigos 6..11 (konisimd::kWaveMix): en las listas de formas (wave, osc2Wave, osc3Wave, modWave) son las
// opciones 4..9 (waveFromChoice). Los códigos 4 y 5 quedan libres: eran Wavetable y Sample de Osc 2 y Osc 3, fuentes propias
// desde el formato de preset 8 (osc2WtLevel, osc2SampleLevel...); osc2WaveFromChoice es ya la misma correspondencia
// Desde el formato 13 las opciones son 0 Sine, 1 Triangle, 2 Saw Up, 3 Saw Down, 4 Square, 5 Tri-Saw (Minimoog), 6..9
// mezclas del Prophet 5, 10 Saw+Pulse 1:1 (Juno-106): códigos 0, 1, 2, 2, 3, 6..11. Saw Down es la sierra con el signo
// cambiado (waveSign): cada oscilador multiplica su salida (o su nivel) por él; sola suena igual, cuenta al mezclarse con
// otro oscilador, con sync, en la FM / AM del Complex o como modulador
// Opción 11, Super Saw (JP-8000): para el núcleo es la sierra (código 2); la voz la toca con siete carriles (SuperSaw abajo)
enum Wave { sine, triangle, saw, square, triSaw = 6, sawPulse, sawTri, triPulse, sawTriPulse, sawPulseJuno };
static float oscillator (int wave, double t, double dt, float pw = 0.5f, bool blep = true)
{
    switch (wave)
    {
        case triangle: return (float) (1.0 - 4.0 * std::abs (t - 0.5));
        case saw:      return (float) (2.0 * t - 1.0) - (blep ? polyBlep (t, dt) : 0.0f);
        case square:
        {
            const auto d = (double) pw;
            auto pulse = t < d ? 1.0f : -1.0f;
            if (blep)
                pulse += polyBlep (t, dt) - polyBlep (std::fmod (t + 1.0 - d, 1.0), dt);
            return 0.7f * (pulse - (float) (2.0 * d - 1.0)); // 0.7: RMS 1 -> ~0.7, como el seno
        }
        default:       return (float) std::sin (juce::MathConstants<double>::twoPi * t);
    }
}
