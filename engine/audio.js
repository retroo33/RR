export class AudioEngine {
  constructor(base){this.base=base;this.buffers=new Map();this.sources=[];this.missing=[];}
  async init(){
    if(this.context){await this.context.resume();return;}
    this.context=new (window.AudioContext||window.webkitAudioContext)();
    this.master=this.context.createGain();this.master.gain.value=.75;
    this.destination=this.context.createMediaStreamDestination();this.master.connect(this.context.destination);this.master.connect(this.destination);
    await this.context.resume();
    await Promise.all(['bgm','vo','sfx'].map(async name=>{try{const r=await fetch(new URL(`${name}.mp3`,this.base));if(!r.ok)throw Error(r.status);this.buffers.set(name,await this.context.decodeAudioData(await r.arrayBuffer()));}catch{this.missing.push(name);}}));
  }
  stop(){for(const s of this.sources){try{s.stop();}catch{} }this.sources=[];}
  play(at){this.stop();for(const [name,buffer] of this.buffers){const s=this.context.createBufferSource();s.buffer=buffer;const g=this.context.createGain();g.gain.value=name==='bgm'?.35:name==='sfx'?.75:1;s.connect(g);g.connect(this.master);s.start(at);this.sources.push(s);}}
  get stream(){return this.destination.stream;}
}
