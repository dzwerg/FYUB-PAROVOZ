// FYUB modified web host. Based on KoniSynth by @k0n1m4k1 -
// https://github.com/k0n1m4k1/KoniSynth
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <memory>
#include <vector>
#ifdef NATIVE
#include <juce_dsp/juce_dsp.h>
#else
#include "host.h"
#endif
#include "upstream/osc.h"
#include "upstream/ranges.h"
namespace KoniTuning {
double ratio(int) { return 1; }
} // namespace KoniTuning
struct Value {
  float x;
  float load() const { return x; }
};
struct Params {
  Value data[39]{}, zero{}, *fineTune = &zero;
  float bend = 0;
  float bendSemitones() const { return bend; }
  int i = 0;
#define PARAM(k) Value *pv##k = &data[i++];
#include "build/params.inc"
#undef PARAM
};
#include "upstream/Polivoks.h"
static Params p;
static PolivoksEngine engine;
static juce::MidiBuffer events;
static juce::AudioBuffer<float> output;
static float input[128];
extern "C" {
float *aux() { return input; }
Value *values() { return p.data; }
void init(int rate) {
  output.setSize(1, 128);
  engine.prepare(rate);
  engine.reseed(42);
}
void message(int s, int n, int v) {
  if (s == 224)
    p.bend = ((n + 128 * v) - 8192) / 4096.f;
  else if (s == 255) {
    events.clear();
    engine.reset();
    p.bend = 0;
  } else
    events.addEvent(juce::MidiMessage(s, n, v), 0);
}
float *render() {
  output.clear();
  engine.render(output, events, p, input);
  events.clear();
  return output.getWritePointer(0);
}
}
#ifdef NATIVE
int main(int argc, char **) {
  init(48000);
  if (argc > 1) {
    printf("constexpr int latency=%d;\n", engine.latency());
    int j = 0;
    for (auto [width, db] : std::array<std::pair<float, float>, 4>{
             {{.05f, -90}, {.06f, -75}, {.10f, -80}, {.12f, -65}}}) {
      auto s = juce::dsp::FilterDesign<
          float>::designIIRLowpassHalfBandPolyphaseAllpassMethod(width, db);
      printf("constexpr float c%d[]={", j++);
      for (auto *a : s.directPath)
        printf("%.10g,", a->coefficients[0]);
      for (int i = 1; i < s.delayedPath.size(); i++)
        printf("%.10g,", s.delayedPath[i]->coefficients[0]);
      puts("};");
    }
    return 0;
  }
  if (fread(values(), sizeof(Value), 39, stdin) != 39)
    return 1;
  for (int i = 0; i < 375; i++) {
    if (i == 0)
      message(144, 48, 100);
    if (i == 240)
      message(128, 48, 0);
    fwrite(render(), 4, 128, stdout);
  }
}
#endif
