/**
 * Smooth Ambient Web Audio Music Synthesizer
 * Generates a warm, dreamy, satisfying ambient pad & soft chime progression
 * with silky fade-in/fade-out and zero external audio dependencies.
 */
export function initAmbientAudio() {
  const toggleBtn = document.getElementById("sound-toggle-btn");
  const labelEl = document.getElementById("sound-toggle-label");
  if (!toggleBtn) return;

  let ctx = null;
  let masterGain = null;
  let delayNode = null;
  let isPlaying = false;
  let chordTimer = null;
  let chimeTimer = null;
  let chordIndex = 0;

  // Warm dreamy maj9 / add9 chord progression (frequencies in Hz)
  const CHORDS = [
    [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
    [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
    [110.0, 164.81, 220.0, 246.94, 329.63],  // Am9
    [196.0, 246.94, 293.66, 329.63, 440.0],  // G6/9
  ];

  const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];

  function setupAudioGraph() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    // Warm low-pass filter on master bus
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = "lowpass";
    masterFilter.frequency.setValueAtTime(2200, ctx.currentTime);

    // Soft ambient echo/reverb loop
    delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.setValueAtTime(0.42, ctx.currentTime);

    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.36, ctx.currentTime);

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.setValueAtTime(1200, ctx.currentTime);

    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(masterFilter);

    masterFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    return true;
  }

  function playPadChord() {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;
    const notes = CHORDS[chordIndex % CHORDS.length];
    chordIndex += 1;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      const peak = idx === 0 ? 0.045 : 0.025;
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(peak, now + 2.2);
      voiceGain.gain.linearRampToValueAtTime(peak * 0.7, now + 5.0);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 7.8);

      osc.connect(voiceGain);
      voiceGain.connect(delayNode);
      voiceGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 8.0);
    });
  }

  function playSoftChime() {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;
    const freq = CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    osc.connect(gain);
    gain.connect(delayNode);

    osc.start(now);
    osc.stop(now + 3.0);
  }

  function startMusic() {
    if (!ctx && !setupAudioGraph()) return;
    if (ctx.state === "suspended") ctx.resume();

    isPlaying = true;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.85, now + 1.2);

    playPadChord();
    chordTimer = setInterval(playPadChord, 6500);
    chimeTimer = setInterval(() => {
      if (Math.random() > 0.25) playSoftChime();
    }, 2400);

    toggleBtn.classList.add("is-playing");
    toggleBtn.setAttribute("aria-pressed", "true");
    if (labelEl) labelEl.textContent = "Sound On";
  }

  function stopMusic() {
    isPlaying = false;
    if (chordTimer) clearInterval(chordTimer);
    if (chimeTimer) clearInterval(chimeTimer);
    chordTimer = null;
    chimeTimer = null;

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
    }

    toggleBtn.classList.remove("is-playing");
    toggleBtn.setAttribute("aria-pressed", "false");
    if (labelEl) labelEl.textContent = "Sound Off";
  }

  toggleBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });
}
