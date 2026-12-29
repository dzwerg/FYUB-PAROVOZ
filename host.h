// Adapted from JUCE 9.0.4 juce_Oversampling.cpp and juce_Random.cpp
// Copyright (c) Raw Material Software Limited. AGPLv3, see
// THIRD-PARTY-NOTICES.txt
#include "coeff.h"
namespace juce {
using int64 = int64_t;
using uint32 = uint32_t;
template <class T> struct MathConstants {
  static constexpr T twoPi = 6.2831853071795864769;
};
template <class T> T jlimit(T a, T b, T c) { return std::clamp(c, a, b); }
struct Random {
  uint64_t seed = 0;
  void setSeed(int64 s) { seed = s; }
  float nextFloat() {
    seed = (seed * 0x5deece66dULL + 11) & 0xffffffffffffULL;
    return std::min(float(seed >> 16) / 4294967296.f,
                    1.f - std::numeric_limits<float>::epsilon());
  }
};
struct MidiMessage {
  int s, n, v, samplePosition = 0;
  const auto &getMessage() const { return *this; }
  bool isNoteOn() const { return s == 144 && v; }
  bool isNoteOff() const { return s == 128 || (s == 144 && !v); }
  bool isAllNotesOff() const { return s == 176 && n == 123; }
  bool isAllSoundOff() const { return s == 176 && n == 120; }
  int getNoteNumber() const { return n; }
};
struct MidiBuffer : std::vector<MidiMessage> {
  void addEvent(MidiMessage m, int) { push_back(m); }
};
template <class T> struct AudioBuffer {
  T data[8][256]{}, *ptr[8];
  int samples;
  void setSize(int c, int n) {
    samples = n;
    for (int i = 0; i < c; i++)
      ptr[i] = data[i];
  }
  int getNumChannels() { return 1; } // only queried on mono output
  int getNumSamples() { return samples; }
  void clear() { std::fill_n(ptr[0], samples, T{}); }
  T *getWritePointer(int k) { return ptr[k]; }
  const T *getReadPointer(int k) { return ptr[k]; }
  T **getArrayOfWritePointers() { return ptr; }
  void addSample(int c, int i, T y) { data[c][i] += y; }
};
namespace dsp {
template <class T> struct AudioBlock {
  T **p;
  size_t channels, n;
  T *getChannelPointer(int k) { return p[k]; }
};
struct Stage {
  float delay = 0, z[16]{};
  template <int N>
  void run(const float (&a)[N], float *src, float *dst, int n, bool up) {
    auto path = [&](float x, int first, int end) {
      for (int i = first; i < end; i++) {
        float y = a[i] * x + z[i];
        z[i] = x - a[i] * y;
        x = y;
      }
      return x;
    };
    for (int i = 0; i < n; i++) {
      float direct = path(src[up ? i : i * 2], 0, (N + 1) / 2);
      float delayed = path(src[up ? i : i * 2 + 1], (N + 1) / 2, N);
      if (up) {
        dst[i * 2] = direct;
        dst[i * 2 + 1] = delayed;
      } else {
        dst[i] = (delay + direct) * .5f;
        delay = delayed;
      }
    }
    for (auto &x : z)
      if (std::abs(x) <= 1e-8f)
        x = 0;
  }
};
template <class T> struct Oversampling {
  enum Type { filterHalfBandPolyphaseIIR };
  Oversampling(int, int, Type, bool, bool) {}
  Stage stages[4];
  float mid[512], high[1024], *ptr = high;
  void initProcessing(size_t) {}
  void reset() {
    for (auto &s : stages)
      s = {};
  }
  float getLatencyInSamples() { return latency; }
  AudioBlock<T> processSamplesUp(AudioBlock<T> b) {
    stages[0].run(c0, *b.p, mid, b.n, true);
    stages[2].run(c2, mid, high, b.n * 2, true);
    return {&ptr, 1, b.n * 4};
  }
  void processSamplesDown(AudioBlock<T> b) {
    stages[3].run(c3, high, mid, b.n * 2, false);
    stages[1].run(c1, mid, *b.p, b.n, false);
  }
};
} // namespace dsp
} // namespace juce
