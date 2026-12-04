function makeNoise(context) {
  const size = Math.floor(context.sampleRate * .19);
  const buffer = context.createBuffer(1, size, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let previous = 0;
  for (let i = 0; i < size; i++) {
    previous = .36 * previous + .64 * (Math.random() * 2 - 1);
    samples[i] = previous;
  }
  return buffer;
}

export function footsteps() {
  let context;
  let buffer;
  let volume;
  let muted = false;
  let side = 1;

  function enable() {
    if (muted) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) {
        context = new Audio();
        buffer = makeNoise(context);
        volume = context.createGain();
        volume.gain.value = .36;
        volume.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch {
      // Walking remains usable on devices with audio disabled.
    }
  }

  function play(surface, impact) {
    if (muted || context?.state !== 'running') return;
    const carpet = surface === 'carpet';
    const landing = impact === 'land';
    const outside = surface === 'balcony';
    const time = context.currentTime;
    const strength = landing ? 1.45 : .80 + Math.random() * .23;
    const output = context.createStereoPanner ? context.createStereoPanner() : context.createGain();
    if (output.pan) output.pan.value = landing ? 0 : (side *= -1) * .19;
    output.connect(volume);

    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.playbackRate.value = .89 + Math.random() * .20;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = carpet ? 270 : outside ? 1080 : 680;
    filter.Q.value = carpet ? .45 : .66;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.001, time);
    envelope.gain.exponentialRampToValueAtTime((carpet ? .16 : .30) * strength, time + .009);
    envelope.gain.exponentialRampToValueAtTime(.001, time + (landing ? .145 : .104));
    noise.connect(filter).connect(envelope).connect(output);
    noise.start(time);
    noise.stop(time + .165);

    const thud = context.createOscillator();
    thud.type = 'sine';
    const pitch = (carpet ? 82 : 123) + Math.random() * 14;
    thud.frequency.setValueAtTime(pitch, time);
    thud.frequency.exponentialRampToValueAtTime(pitch * .59, time + .075);
    const decay = context.createGain();
    decay.gain.setValueAtTime(.001, time);
    decay.gain.exponentialRampToValueAtTime((carpet ? .12 : .084) * strength, time + .008);
    decay.gain.exponentialRampToValueAtTime(.001, time + .105);
    thud.connect(decay).connect(output);
    thud.onended = () => output.disconnect();
    thud.start(time);
    thud.stop(time + .170);
  }

  return {
    enable,
    play,
    setMuted(next) {
      muted = next;
      if (volume) volume.gain.setTargetAtTime(muted ? 0 : .36, context.currentTime, .02);
      if (!muted) enable();
    }
  };
}
