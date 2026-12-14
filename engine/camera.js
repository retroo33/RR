export class Camera {
  constructor(width, height) { this.width=width; this.height=height; this.trauma=0; this.direction=0; }
  reset(){ this.trauma=0; this.direction=0; }
  hit(amount=0.8, direction=0){ this.trauma=Math.min(1,this.trauma+amount); this.direction=direction; }
  update(dt){ this.trauma=Math.max(0,this.trauma-dt*1.9); }
  apply(ctx,t,{zoom=1,angle=0,x=0,y=0}={}){
    const s=this.trauma**2, wave=Math.sin(t*115)*s*42;
    const dx=Math.cos(this.direction)*wave+Math.sin(t*173)*s*12;
    const dy=Math.sin(this.direction)*wave+Math.cos(t*149)*s*18;
    ctx.translate(this.width/2+dx,this.height/2+dy);
    ctx.rotate(angle+Math.sin(t*97)*s*.035);
    ctx.scale(zoom,zoom); ctx.translate(-this.width/2-x,-this.height/2-y);
  }
}
