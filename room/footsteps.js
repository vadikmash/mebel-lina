const masterLevel=.055;
const surfaceLevel={wood:1,carpet:.63,balcony:.82};

export function footsteps(recordings) {
  const buffers=new Map();
  const lastSample=new Map();
  let context;
  let volume;
  let muted=false;
  let side=1;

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
    }
  };
}
