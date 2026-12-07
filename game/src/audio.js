export function createAudio() {
  let context;
  let master;
  let enabled = false;

  function initialize() {
    if (context) return;
    context = new AudioContext();
    master = context.createGain(); master.gain.value = 0; master.connect(context.destination);
    const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let rain = 0;
    for (let index = 0; index < samples.length; index += 1) {
      rain = (rain + (Math.random() * 2 - 1) * .025) / 1.025;
      samples[index] = rain * 3;
    }
    const source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
    const filter = context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1500;
    const volume = context.createGain(); volume.gain.value = .2;
    source.connect(filter).connect(volume).connect(master); source.start();
    const fireBuffer = context.createBuffer(1, context.sampleRate * 7, context.sampleRate);
    const fireSamples = fireBuffer.getChannelData(0);
    let nextCrackle = Math.floor(context.sampleRate * .08);
    while (nextCrackle < fireSamples.length) {
      const length = Math.floor(context.sampleRate * (.003 + Math.random() * .024));
      const strength = .2 + Math.random() * .65;
      for (let index = 0; index < length && nextCrackle + index < fireSamples.length; index += 1) {
        fireSamples[nextCrackle + index] = (Math.random() * 2 - 1) * strength * Math.exp(-index / (length * .18));
      }
      nextCrackle += Math.floor(context.sampleRate * (.045 + Math.random() * .2));
    }
    const fireSource = context.createBufferSource(); fireSource.buffer = fireBuffer; fireSource.loop = true;
    const fireFilter = context.createBiquadFilter(); fireFilter.type = 'highpass'; fireFilter.frequency.value = 1800;
    const fireSoftener = context.createBiquadFilter(); fireSoftener.type = 'lowpass'; fireSoftener.frequency.value = 6500;
    const fireVolume = context.createGain(); fireVolume.gain.value = .55;
    fireSource.connect(fireFilter).connect(fireSoftener).connect(fireVolume).connect(master); fireSource.start();
  }

  function toggle() {
    initialize();
    enabled = !enabled;
    if (enabled) context.resume().catch(() => {});
    master.gain.setTargetAtTime(enabled ? .32 : 0, context.currentTime, .08);
    return enabled;
  }

  function chime(kind = 'click') {
    if (!enabled || !context) return;
    const notes = kind === 'light' ? [392, 523.25, 783.99] : kind === 'find' ? [523.25, 659.25] : [290];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      const start = context.currentTime + index * .1;
      gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(.14, start + .012); gain.gain.exponentialRampToValueAtTime(.001, start + .7);
      oscillator.connect(gain).connect(master); oscillator.start(start); oscillator.stop(start + .72);
    });
  }
  return { toggle, chime, get enabled() { return enabled; } };
}
