import {CAST,drawCharacter} from '../../cast/characters.js';
import {speedLines,impactFrame,clamp} from '../../engine/vfx.js';
export const FPS=60, DURATION=5, WIDTH=1080, HEIGHT=1920;
export const AUDIO_BASE=new URL('./audio/',import.meta.url);
const HIT=210, FREEZE=3;
export class Episode {
  constructor(camera){this.camera=camera;this.reset();}
  reset(){this.camera.reset();this.last=-1;}
  render(ctx,frame){
    if(frame<this.last)this.reset();
    for(let f=this.last+1;f<=frame;f++){if(f===0)this.camera.hit(.65,-.4);if(f===HIT)this.camera.hit(1,-.65);if(f<HIT||f>=HIT+FREEZE)this.camera.update(1/FPS);}
    this.last=frame;const t=frame/FPS, poseFrame=frame>=HIT&&frame<HIT+FREEZE?HIT:frame>=HIT+FREEZE?frame-FREEZE+1:frame, p=poseFrame/FPS;
    const w=WIDTH,h=HEIGHT;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#080b14';ctx.fillRect(0,0,w,h);
    const close=t>=1.5&&t<3.0;const dash=clamp((p-3)/.5);const retreat=clamp((p-3.55)/.75);
    ctx.save();this.camera.apply(ctx,t,{zoom:close?2.65:1.22,angle:close?-.13:.075*Math.cos(p*2),x:close?-175:0,y:close?-265:0});
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#111e35');bg.addColorStop(1,'#220c1b');ctx.fillStyle=bg;ctx.fillRect(-w,-h,w*3,h*3);
    ctx.fillStyle='#0a101c';for(let i=0;i<12;i++){let x=i*130-250;ctx.fillRect(x,350+(i%4)*95,95,1150);}
    speedLines(ctx,w,h,t,close?.25:.85);
    const hx=350+dash*160-retreat*85, rx=770-dash*145+retreat*95;
    if(!close)drawCharacter(ctx,CAST.rival,{x:rx,y:1050,scale:1.55,facing:-1,lean:-.13,strike:dash,t:p});
    if(t>=3&&t<3.5){ctx.save();ctx.globalAlpha=.22;drawCharacter(ctx,CAST.hero,{x:hx-100,y:1050,scale:1.6,lean:.26,strike:dash,t:p});ctx.restore();}
    drawCharacter(ctx,CAST.hero,{x:hx,y:1050,scale:1.6,lean:close?0:.12+dash*.12,strike:t<1.5?.8:dash,eye:close?2:1,t:p});
    ctx.restore();
    if(frame>=HIT&&frame<HIT+3){impactFrame(ctx,w,h,frame-HIT);return;}
    if(close){ctx.save();ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=12;ctx.strokeStyle='#05070c';ctx.fillStyle='#fff';ctx.strokeText('แกยังไม่รู้จักความมืด',w/2,1490);ctx.fillText('แกยังไม่รู้จักความมืด',w/2,1490);ctx.restore();}
    if(t>=4.75){ctx.fillStyle=`rgba(0,0,0,${clamp((t-4.75)/.2)})`;ctx.fillRect(0,0,w,h);}
  }
}
