export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function speedLines(ctx,w,h,t,strength=1){
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<76;i++){
    const r=(Math.sin(i*127.1)*43758.5453)%1, x=Math.abs(r)*w;
    const y=((i*173+t*2200)% (h+600))-300;
    ctx.strokeStyle=`rgba(155,225,255,${strength*(.12+(i%5)*.07)})`;
    ctx.lineWidth=1+i%4; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+12,y+130+(i%7)*65); ctx.stroke();
  } ctx.restore();
}
export function aura(ctx,x,y,t,color){
  ctx.save(); ctx.strokeStyle=color; ctx.shadowColor=color; ctx.shadowBlur=24;
  for(let i=0;i<7;i++){ctx.globalAlpha=.12+i*.035;ctx.lineWidth=3+i;ctx.beginPath();ctx.moveTo(x+i*9-30,y);ctx.bezierCurveTo(x-85+Math.sin(t*8+i)*35,y-70,x+95,y-130,x+Math.sin(t*5+i)*75,y-220-i*9);ctx.stroke();}ctx.restore();
}
export function glowEye(ctx,x,y,color,amount=1){
  ctx.save();ctx.shadowColor=color;ctx.shadowBlur=22*amount;ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(x-26,y-8);ctx.lineTo(x+26,y-15);ctx.lineTo(x+12,y+8);ctx.lineTo(x-13,y+10);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.fillRect(x-3,y-5,7,10);ctx.restore();
}
export function impactFrame(ctx,w,h,phase){
  // Three discrete frames: white / black / white, with contrasting slash geometry.
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const invert=phase===1;
  ctx.fillStyle=invert?'#000':'#fff';ctx.fillRect(0,0,w,h);ctx.fillStyle=invert?'#fff':'#000';
  for(let i=0;i<24;i++){let a=i*Math.PI/12;ctx.beginPath();ctx.moveTo(w/2+Math.cos(a)*120,h/2+Math.sin(a)*120);ctx.lineTo(w/2+Math.cos(a-.025)*2200,h/2+Math.sin(a-.025)*2200);ctx.lineTo(w/2+Math.cos(a+.045)*2200,h/2+Math.sin(a+.045)*2200);ctx.fill();}
  ctx.beginPath();ctx.moveTo(0,h*.78);ctx.lineTo(w,h*.18);ctx.lineTo(w,h*.27);ctx.lineTo(0,h*.83);ctx.fill();ctx.restore();
}
