# GRAIN-LAB: Real-Time Granular Resynthesis Engine

A professional-grade granular synthesizer and time-stretch engine built using the **Web Audio API**. This project explores the decomposition of audio into micro-grains (10ms–500ms) to allow for independent control over time and pitch.

## 🛠 Engineering Highlights

- **Look-Ahead Grain Scheduler:** Implements a non-recursive scheduling loop that prevents main-thread blocking and stack overflow, ensuring stable playback even at high grain densities.
- **Asynchronous PCM Decoding:** High-speed decoding of user-uploaded assets into raw `AudioBuffer` format for zero-latency grain access.
- **Independent Time-Stretching:** Decouples playback rate from pitch by manipulating the buffer offset increment independently of the sample playback rate.
- **Linear Windowing (Envelope):** Real-time gain scheduling to apply anti-aliasing windows to each grain, preventing DC offset clicks and phase artifacts.

## 🚀 Performance Features

- **Garbage Collection Optimization:** Explicit node termination (`source.stop`) to prevent memory leaks during high-concurrency playback.
- **Dynamic Waveform Rendering:** Buffer-accurate visualization using the Canvas API to map amplitude peaks across the audio timeline.

## 🧠 Concepts Covered

- Granular synthesis (Windowing & Overlap)
- Time-domain vs. Frequency-domain stretching
- Scheduling with the `AudioContext` high-resolution clock.

![preview img](/GRAIN-ENGINE-Pro-Granular-Synth.png)
