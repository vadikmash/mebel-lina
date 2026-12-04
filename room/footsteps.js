const masterLevel=.055;
const surfaceLevel={wood:1,carpet:.63,balcony:.82};

export function footsteps(recordings) {
  const buffers=new Map();
  const lastSample=new Map();
  let context;
  let volume;
  let muted=false;
  let side=1;
  let noiseBuffer;
  const openTaps=new Set();
  const streams=new Map();

  function waterSource(frequency){
    if(!noiseBuffer){
      noiseBuffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
      const samples=noiseBuffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const source=context.createBufferSource();
    source.buffer=noiseBuffer;
    source.loop=true;
    const filter=context.createBiquadFilter();
    filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.55;
    const gain=context.createGain();
    source.connect(filter).connect(gain).connect(volume);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
    return {source,filter,gain};
  }
  function syncTaps(){
    for(const [tap,stream] of streams){
      if(openTaps.has(tap)&&!muted)continue;
      stream.gain.gain.setTargetAtTime(0,context.currentTime,.018);
      stream.source.stop(context.currentTime+.09);
      streams.delete(tap);
    }
    if(!context||muted)return;
    for(const tap of openTaps){
      if(streams.has(tap))continue;
      const stream=waterSource(2300);
      stream.gain.gain.setValueAtTime(0,context.currentTime);
      stream.gain.gain.linearRampToValueAtTime(.72,context.currentTime+.09);
      stream.source.start(0,Math.random());
      streams.set(tap,stream);
    }
  }

  function enable() {
    if(muted)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      if(!context){
        context=new Audio();
        volume=context.createGain();
        volume.gain.value=masterLevel;
        volume.connect(context.destination);
        for(const [surface,samples] of Object.entries(recordings)){
          const decoded=[];
          buffers.set(surface,decoded);
          for(const bytes of samples){
            context.decodeAudioData(bytes.slice().buffer,buffer=>decoded.push(buffer),()=>{});
          }
        }
      }
      if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{
      // Walking still works if audio is unavailable.
    }
  }

  function play(surface,impact) {
    const samples=buffers.get(surface);
    if(muted||context?.state!=='running'||!samples?.length)return;
    const landing=impact==='land';
    const previous=lastSample.get(surface);
    const alternatives=samples.filter(sample=>sample!==previous);
    const choices=alternatives.length?alternatives:samples;
    const sample=choices[Math.floor(Math.random()*choices.length)];
    lastSample.set(surface,sample);

    const player=context.createBufferSource();
    player.buffer=sample;
    player.playbackRate.value=(landing?.91:1)*(.97+Math.random()*.06);
    const level=context.createGain();
    level.gain.value=surfaceLevel[surface]*(landing?1.32:.78+Math.random()*.19);
    player.connect(level);
    const panner=context.createStereoPanner?.();
    if(panner){
      panner.pan.value=landing?0:(side*=-1)*.075;
      level.connect(panner).connect(volume);
    }else{
      level.connect(volume);
    }
    player.onended=()=>{
      level.disconnect();
      panner?.disconnect();
    };
    player.start();
  }

  return {
    enable,
    play,
    setTap(tap,open){
      if(open){openTaps.add(tap);enable()}
      else openTaps.delete(tap);
      syncTaps();
    },
    playFlush(){
      enable();
      if(!context||muted)return;
      const {source,filter,gain}=waterSource(930);
      const now=context.currentTime;
      filter.frequency.exponentialRampToValueAtTime(270,now+1.6);
      filter.frequency.exponentialRampToValueAtTime(1500,now+2.55);
      gain.gain.setValueAtTime(.001,now);
      gain.gain.linearRampToValueAtTime(2.8,now+.14);
      gain.gain.exponentialRampToValueAtTime(.65,now+1.65);
      gain.gain.exponentialRampToValueAtTime(.001,now+2.59);
      source.start(now);source.stop(now+2.6);
    },
    playIntercom(){
      enable();
      if(!context||muted||context.state==='closed')return;
      const tone=context.createOscillator(),gain=context.createGain();
      const now=context.currentTime;
      tone.type='sine';
      tone.frequency.value=840;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(.9,now+.012);
      gain.gain.setValueAtTime(.9,now+.115);
      gain.gain.exponentialRampToValueAtTime(.001,now+.19);
      tone.connect(gain).connect(volume);
      tone.onended=()=>{tone.disconnect();gain.disconnect()};
      tone.start(now);tone.stop(now+.20);
    },
    playDoor(open){
      enable();
      const sample=buffers.get(open?'doorOpen':'doorClose')?.[0];
      if(muted||!sample||context.state==='closed')return;
      const player=context.createBufferSource();
      player.buffer=sample;
      player.connect(volume);
      player.onended=()=>player.disconnect();
      player.start();
    },
    playGlazing(open) {
      enable();
      if (muted || !context || context.state === 'closed') return;
      // A soft rolling scrape followed by the rollers settling against the stop.
      const duration = open ? 0.43 : 0.49;
      const buffer = context.createBuffer(1, Math.ceil(duration * context.sampleRate), context.sampleRate);
      const samples = buffer.getChannelData(0);
      let low = 0,
        mid = 0;
      const lowMix = 1 - Math.exp((-2 * Math.PI * 320) / context.sampleRate);
      const midMix = 1 - Math.exp((-2 * Math.PI * 2100) / context.sampleRate);
      for (let i = 0; i < samples.length; i++) {
        const t = i / context.sampleRate,
          phase = t / duration;
        const noise = 2 * Math.random() - 1;
        low += (noise - low) * lowMix;
        mid += (noise - mid) * midMix;
        const roll = Math.sin(Math.PI * phase) ** 1.4;
        const texture = 0.8 + 0.2 * Math.cos(2 * Math.PI * 31 * t);
        const stopTime = Math.max(0, t - duration + 0.07);
        const stop = 0.13 * Math.sin(2 * Math.PI * 145 * stopTime) * Math.exp(-85 * stopTime);
        samples[i] = 0.48 * (mid - low) * roll * texture + stop;
      }
      const player = context.createBufferSource();
      player.buffer = buffer;
      player.connect(volume);
      player.onended = () => player.disconnect();
      player.start();
    },
    playPile(){
      enable();
      if(muted||!context)return;
      const tone=context.createOscillator(), envelope=context.createGain();
      const now=context.currentTime;
      tone.type='triangle';
      tone.frequency.setValueAtTime(175,now);
      tone.frequency.exponentialRampToValueAtTime(48,now+.20);
      envelope.gain.setValueAtTime(.001,now);
      envelope.gain.exponentialRampToValueAtTime(1.7,now+.012);
      envelope.gain.exponentialRampToValueAtTime(.001,now+.24);
      tone.connect(envelope).connect(volume);
      tone.onended=()=>{tone.disconnect();envelope.disconnect()};
      tone.start(now);
      tone.stop(now+.25);
    },
    setMuted(next){
      muted=next;
      if(volume)volume.gain.setTargetAtTime(muted?0:masterLevel,context.currentTime,.018);
      if(!muted)enable();
      syncTaps();
    }
  };
}
