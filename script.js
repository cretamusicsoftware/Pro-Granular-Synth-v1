const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let sourceBuffer = null;
let isRunning = false;
let playheadPos = 0;
let nextGrainTime = 0;

const params = {
  grainSize: 0.1,
  overlap: 2,
  stretch: 1.0,
};

// 1. File Loader with State Guard
document.getElementById("sample-upload").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const arrayBuffer = await file.arrayBuffer();
  // DecodeAudioData is async - we must wait for it to finish
  sourceBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  drawWaveform(sourceBuffer);
  console.log("Sample Decoded & Ready");
};

// 2. The Professional Grain Scheduler
// This runs independently of the grain spawning to ensure no lag
function scheduler() {
  if (!isRunning || !sourceBuffer) return;

  // Schedule grains for the next 100ms
  while (nextGrainTime < audioCtx.currentTime + 0.1) {
    spawnGrain(nextGrainTime);

    // Calculate delay until next grain based on overlap
    const spacing = params.grainSize / params.overlap;
    nextGrainTime += spacing;

    // Advance playhead
    const advanceAmount = (spacing * params.stretch) / sourceBuffer.duration;
    playheadPos = (playheadPos + advanceAmount) % 1; // Loop playhead
  }

  // Call scheduler again in 25ms
  setTimeout(scheduler, 25);
}

// 3. The Clean Grain Spawner
function spawnGrain(time) {
  const source = audioCtx.createBufferSource();
  source.buffer = sourceBuffer;

  const envelope = audioCtx.createGain();
  const offset = playheadPos * sourceBuffer.duration;

  // Ensure the grain doesn't try to play past the end of the actual file
  if (offset + params.grainSize >= sourceBuffer.duration) {
    playheadPos = 0; // Reset playhead if it hits the end
    return;
  }

  // ADSR / Windowing to prevent clicks
  envelope.gain.setValueAtTime(0, time);
  envelope.gain.linearRampToValueAtTime(0.6, time + params.grainSize / 2);
  envelope.gain.linearRampToValueAtTime(0, time + params.grainSize);

  source.connect(envelope);
  envelope.connect(audioCtx.destination);

  source.start(time, offset, params.grainSize);

  // Garbage Collection: Clean up nodes after they finish playing
  source.stop(time + params.grainSize);

  // Update UI playhead (throttled for performance)
  if (Math.random() > 0.8) {
    requestAnimationFrame(() => {
      document.getElementById("playhead").style.left = `${playheadPos * 100}%`;
    });
  }
}

// 4. Controls
document.getElementById("power-btn").onclick = (e) => {
  if (!sourceBuffer) {
    alert("Upload a sample first!");
    return;
  }

  isRunning = !isRunning;
  if (isRunning) {
    audioCtx.resume();
    nextGrainTime = audioCtx.currentTime;
    scheduler();
    e.target.innerText = "HALT ENGINE";
    e.target.classList.add("active");
  } else {
    e.target.innerText = "ENGAGE ENGINE";
    e.target.classList.remove("active");
  }
};

// Parameter Listeners (Syncing UI to the Params object)
document.getElementById("grain-size").oninput = (e) => {
  params.grainSize = parseFloat(e.target.value) / 1000;
  document.getElementById("size-val").innerText = e.target.value + "ms";
};

document.getElementById("overlap").oninput = (e) => {
  params.overlap = parseInt(e.target.value);
  document.getElementById("overlap-val").innerText = e.target.value + "x";
};

document.getElementById("stretch").oninput = (e) => {
  params.stretch = parseFloat(e.target.value);
  document.getElementById("stretch-val").innerText = e.target.value + "x";
};

// Waveform Drawing logic remains the same...
function drawWaveform(buffer) {
  const canvas = document.getElementById("waveform-canvas");
  const ctx = canvas.getContext("2d");
  const data = buffer.getChannelData(0);
  const step = Math.ceil(data.length / canvas.width);
  const amp = canvas.height / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#38bdf8";
  for (let i = 0; i < canvas.width; i++) {
    let min = 1.0,
      max = -1.0;
    for (let j = 0; j < step; j++) {
      const datum = data[i * step + j];
      if (datum < min) min = datum;
      if (datum > max) max = datum;
    }
    ctx.fillRect(i, (1 + min) * amp, 1, Math.max(1, (max - min) * amp));
  }
}
