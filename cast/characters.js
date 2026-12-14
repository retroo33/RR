import {glowEye,aura} from '../engine/vfx.js';
// Base rig v1: change poses through parameters, not this palette or geometry.
export const CAST=Object.freeze({
  hero:Object.freeze({name:'NOX',skin:'#b9c1d3',hair:'#101522',coat:'#202b40',shade:'#111522',rim:'#35eaff'}),
  rival:Object.freeze({name:'VEX',skin:'#c4a8ac',hair:'#26151e',coat:'#39202c',shade:'#170e17',rim:'#ff355b'})
});
function poly(c,points,fill,stroke='#080b12',width=5){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
export function drawCharacter(c,character,{x,y,scale=1,facing=1,lean=0,strike=0,eye=1,t=0}={}){
  const p=character;c.save();c.translate(x,y);c.scale(scale*facing,scale);c.rotate(lean);
  aura(c,-65,-170,t,p.rim);
  poly(c,[[-115,90],[-60,82],[-30,305],[-102,340],[-125,210]],p.shade);
  poly(c,[[20,80],[78,75],[155,285],[90,325],[36,210]],p.coat);
  poly(c,[[-62,-105],[-155,-45],[-115,100],[-180,265],[10,210],[125,255],[88,25],[135,-45],[65,-105]],p.coat,p.rim,4);
  poly(c,[[-62,-100],[-8,-35],[-35,128],[-115,100],[-155,-45]],p.shade);
  poly(c,[[65,-82],[112,-48],[155+strike*128,-78-strike*28],[170+strike*128,-30-strike*28],[95,18],[52,-15]],p.coat,p.rim,4);
  poly(c,[[-60,-128],[-72,-215],[-35,-260],[40,-252],[76,-206],[60,-135],[10,-95]],p.skin);
  poly(c,[[-72,-215],[-88,-262],[-40,-250],[-22,-294],[5,-270],[53,-285],[85,-235],[53,-186],[30,-228],[10,-180],[-15,-229],[-48,-179]],p.hair,p.rim,3);
  poly(c,[[-58,-178],[-19,-170],[-7,-149],[-46,-153]],p.shade);
  glowEye(c,37,-171,p.rim,eye);c.strokeStyle='#33303e';c.lineWidth=4;c.beginPath();c.moveTo(34,-122);c.lineTo(53,-125);c.stroke();c.restore();
}
