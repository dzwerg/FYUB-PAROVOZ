#!/bin/bash
set -eu
J=${JUCE:?}/modules
flags="-std=c++20 -O1 -I$J -DJUCE_GLOBAL_MODULE_SETTINGS_INCLUDED=1 -DJUCE_USE_CURL=0 -DJUCE_WEB_BROWSER=0 -DJUCE_USE_FLAC=0 -DJUCE_USE_OGGVORBIS=0 -DJUCE_USE_OPUS=0 -DNATIVE"
mkdir -p build
for m in core core_CompilationTime audio_basics audio_formats dsp; do
 o=build/$m.o
 test -f "$o" || g++ $flags -c "$J/juce_${m%_CompilationTime}/juce_$m.cpp" -o "$o"
done
g++ $flags bridge.cpp build/*.o -pthread -ldl -lz -o build/ref
