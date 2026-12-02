import { CONFIG, type GigantDef, type RecorregutDef } from "../data/data";

export interface HudState {
  puntuacio: number;
  monedes: number;
  vides: number;
  videsMax: number;
  velocitat: number;
  distancia: number;
  poders?: string;
}

export interface RunnerResult {
  puntuacio: number;
  distancia: number;
  monedes: number;
  temps: number;
  nouRecord: boolean;
}

export interface EngineOptions {
  gigant: GigantDef;
  recorregut: RecorregutDef;
  onHud: (h: HudState) => void;
  onGameOver: (r: RunnerResult) => void;
}

type ObsKind = "barrera" | "pal" | "carrossa";

interface Obstacle {
  kind: ObsKind;
  lane: number;
  d: number;
  len: number;
  color: string;
  dead: boolean;
}

interface Coin {
  lane: number;
  d: number;
  taken: boolean;
}

interface Pt {
  x: number;
  y: number;
  s: number;
}

const CARROSSA_COLORS = ["#e74c3c", "#3498db", "#f39c12", "#9b59b6", "#1abc9c"];

const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const t = f < 0 ? 0 : 255;
  const p = Math.abs(f);
  const r = Math.round(((n >> 16) & 255) * (1 - p) + t * p);
  const g = Math.round(((n >> 8) & 255) * (1 - p) + t * p);
  const b = Math.round((n & 255) * (1 - p) + t * p);
  return `rgb(${r},${g},${b})`;
}

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}


export function drawGigant(ctx: CanvasRenderingContext2D, def: GigantDef, x: number, y: number, h: number, t: number) {
  const w=h*.48, bob=Math.sin(t*7)*h*.018, head=h*.18;
  ctx.save();ctx.translate(x,y+bob);
  ctx.fillStyle="#302723";ctx.beginPath();ctx.ellipse(-w*.2,0,w*.16,h*.04,.06,0,Math.PI*2);ctx.ellipse(w*.2,0,w*.16,h*.04,-.06,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=def.color;ctx.beginPath();ctx.moveTo(-w*.48,-h*.05);ctx.lineTo(w*.48,-h*.05);ctx.lineTo(w*.31,-h*.62);ctx.lineTo(-w*.31,-h*.62);ctx.closePath();ctx.fill();
  ctx.fillStyle=def.color2;ctx.fillRect(-w*.34,-h*.4,w*.68,h*.045);
  ctx.strokeStyle=def.color;ctx.lineWidth=h*.065;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-w*.3,-h*.57);ctx.lineTo(-w*.51,-h*.4+Math.sin(t*7)*h*.025);ctx.moveTo(w*.3,-h*.57);ctx.lineTo(w*.51,-h*.4-Math.sin(t*7)*h*.025);ctx.stroke();
  ctx.fillStyle="#e8b99a";ctx.beginPath();ctx.arc(0,-h*.77,head,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#38231e";ctx.beginPath();ctx.arc(0,-h*.81,head*1.04,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fff4d8";ctx.beginPath();ctx.arc(-head*.35,-h*.78,head*.18,0,Math.PI*2);ctx.arc(head*.35,-h*.78,head*.18,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#30201d";ctx.beginPath();ctx.arc(-head*.35,-h*.78,head*.08,0,Math.PI*2);ctx.arc(head*.35,-h*.78,head*.08,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f4ca59";
  if(def.id==="gegant"){ctx.beginPath();ctx.moveTo(-head,-h*.91);ctx.lineTo(-head*.6,-h*1.08);ctx.lineTo(-head*.2,-h*.93);ctx.lineTo(0,-h*1.12);ctx.lineTo(head*.25,-h*.93);ctx.lineTo(head*.7,-h*1.08);ctx.lineTo(head,-h*.91);ctx.closePath();ctx.fill()}
  else if(def.id==="geganta"){ctx.fillStyle="#ed6d83";ctx.beginPath();ctx.arc(head*.8,-h*.83,head*.3,0,Math.PI*2);ctx.fill();ctx.fillStyle="#38231e";ctx.beginPath();ctx.arc(0,-h*.94,head*.38,0,Math.PI*2);ctx.fill()}
  else if(def.id==="drac"){ctx.fillStyle="#f4ca59";ctx.beginPath();ctx.moveTo(-head*.7,-h*.9);ctx.lineTo(-head*.45,-h*1.13);ctx.lineTo(-head*.1,-h*.92);ctx.moveTo(head*.7,-h*.9);ctx.lineTo(head*.45,-h*1.13);ctx.lineTo(head*.1,-h*.92);ctx.fill();ctx.fillStyle="#26864e";ctx.beginPath();ctx.moveTo(-w*.3,-h*.5);ctx.lineTo(-w*.8,-h*.74+Math.sin(t*7)*h*.025);ctx.lineTo(-w*.6,-h*.42);ctx.closePath();ctx.moveTo(w*.3,-h*.5);ctx.lineTo(w*.8,-h*.74-Math.sin(t*7)*h*.025);ctx.lineTo(w*.6,-h*.42);ctx.closePath();ctx.fill()}
  else{ctx.fillStyle="#d4a044";ctx.beginPath();ctx.moveTo(-head*.2,-h*.75);ctx.lineTo(head*.9,-h*.68);ctx.lineTo(0,-h*.58);ctx.closePath();ctx.fill();ctx.strokeStyle="#765535";ctx.lineWidth=h*.06;ctx.beginPath();ctx.moveTo(-w*.34,-h*.54);ctx.lineTo(-w*.9,-h*.7);ctx.moveTo(w*.34,-h*.54);ctx.lineTo(w*.9,-h*.7);ctx.stroke()}
  ctx.fillStyle="#f4ca59";ctx.beginPath();ctx.arc(0,-h*.53,h*.035,0,Math.PI*2);ctx.fill();ctx.restore();
}
import * as THREE from "three";
const KEY=(id:string)=>"gegants-runner:record:"+id;
export function getRecord(id:string){try{return Number(localStorage.getItem(KEY(id)))||0}catch{return 0}}
export function saveRecord(id:string,n:number){try{localStorage.setItem(KEY(id),String(n))}catch{}}
type K="barrera"|"pal"|"carrossa"|"coin"|"gralla"|"tabal"|"magnet"|"escut";
type E={kind:K;lane:number;d:number;len:number;dead:boolean;g:THREE.Group};
const X=[-1.25,0,1.25],M=(c:THREE.ColorRepresentation)=>new THREE.MeshStandardMaterial({color:c,roughness:.72});
function B(p:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:THREE.ColorRepresentation){const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));a.position.set(x,y,z);a.castShadow=true;p.add(a);return a}
function S(p:THREE.Object3D,x:number,y:number,z:number,r:number,c:THREE.ColorRepresentation){const a=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),M(c));a.position.set(x,y,z);p.add(a);return a}
function build(d:GigantDef){const g=new THREE.Group(),robe=M(d.color),trim=M(d.color2),dark=M("#38231e"),gold=M("#f4ca59");
 const torso=new THREE.Mesh(new THREE.CylinderGeometry(.42,.72,1.5,12),robe);torso.position.y=1.02;torso.castShadow=true;g.add(torso);
 const hem=new THREE.Mesh(new THREE.CylinderGeometry(.73,.76,.14,12),trim);hem.position.y=.32;g.add(hem);B(g,0,1.26,0,.8,.12,.13,d.color2).rotation.z=-.2;
 S(g,0,1.94,0,.34,"#e8b99a");S(g,0,1.83,.27,.055,"#e8b99a");for(const x of [-.13,.13]){S(g,x,2.01,.285,.06,"#fff4d8");S(g,x,2.01,.334,.027,"#30201d")}
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.36,14,9,0,Math.PI*2,0,Math.PI*.48),dark);hair.position.y=2.13;g.add(hair);B(g,0,1.76,.31,.16,.035,.025,"#55322e");
 for(const x of [-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.73,8),robe);a.position.set(x*.49,1.11,0);a.rotation.z=-x*.36;g.add(a);S(g,x*.24,.1,.1,.2,"#392b28")}
 const jewel=new THREE.Mesh(new THREE.OctahedronGeometry(.14),gold);jewel.position.set(0,1.48,.37);g.add(jewel);
 if(d.id==="gegant"){const c=new THREE.Mesh(new THREE.CylinderGeometry(.17,.28,.27,8),gold);c.position.y=2.48;g.add(c);for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(.07,.22,5),gold);t.position.set((i-2)*.095,2.7-Math.abs(i-2)*.03,0);g.add(t)}}
 if(d.id==="geganta"){const locks=S(g,0,1.92,-.1,.38,"#40231e");locks.scale.set(1,1.4,.8);S(g,0,2.43,-.02,.16,"#40231e");for(let i=0;i<5;i++)S(g,.27+Math.cos(i*1.25)*.13,2.26+Math.sin(i*1.25)*.13,.12,.07,"#ed6d83")}
 if(d.id==="drac"){for(const x of [-1,1]){const horn=new THREE.Mesh(new THREE.ConeGeometry(.13,.4,6),gold);horn.position.set(x*.22,2.52,0);g.add(horn);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(x*.7,.55);sh.lineTo(x*.48,.02);sh.lineTo(x*.65,-.3);sh.lineTo(0,-.18);const w=new THREE.Mesh(new THREE.ShapeGeometry(sh),M("#26864e"));w.position.set(x*.2,1.66,-.12);g.add(w)}const sn=S(g,0,1.94,.37,.22,"#35a65b");sn.scale.set(1.3,.7,.8)}
 if(d.id==="aliga"){const h=new THREE.Mesh(new THREE.SphereGeometry(.43,12,8,0,Math.PI*2,0,Math.PI*.58),M("#715039"));h.position.y=2.12;g.add(h);const b=new THREE.Mesh(new THREE.ConeGeometry(.16,.5,5),gold);b.position.set(0,1.95,.4);b.rotation.x=Math.PI/2;g.add(b);for(const x of [-1,1]){const f=new THREE.Mesh(new THREE.ConeGeometry(.14,.55,5),trim);f.position.set(x*.2,2.5,0);g.add(f);const w=new THREE.Mesh(new THREE.ConeGeometry(.32,.82,5),M("#765535"));w.position.set(x*.58,1.52,0);w.rotation.z=Math.PI/2+x*.15;g.add(w)}}
 g.scale.setScalar(1.18);return g}
export class RunnerEngine{
 private renderer:THREE.WebGLRenderer;private scene=new THREE.Scene();private camera=new THREE.PerspectiveCamera(54,1,.1,180);private player:THREE.Group;
 private raf=0;private last=0;private scenery:{g:THREE.Group;z:number}[]=[];private obs:E[]=[];private loot:E[]=[];
 private lane=0;private laneX=0;private y=0;private vy=0;private slideT=0;private speed:number;private dist=0;private time=0;private next=12;private coins=0;private lives:number;private inv=0;private deadT=0;private ended=false;private over=false;private paused=false;private destroyed=false;private hudT=0;private magnet=0;private shield=0;
 constructor(private canvas:HTMLCanvasElement,private opts:EngineOptions){const r=opts.recorregut;this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.scene.background=new THREE.Color(r.cel1);this.scene.fog=new THREE.Fog(r.cel2,38,120);this.camera.position.set(0,5.3,9.5);this.camera.lookAt(0,1,-8);this.scene.add(new THREE.HemisphereLight("#e4f4ff","#80644c",2));const sun=new THREE.DirectionalLight("#fff0d3",3);sun.position.set(-5,12,5);sun.castShadow=true;this.scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),M("#77786c"));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.09,-45);this.scene.add(floor);this.street();this.player=build(opts.gigant);this.player.position.set(0,0,1.5);this.scene.add(this.player);this.lives=opts.gigant.vidas;this.speed=r.velocitatBase*opts.gigant.velocitat;this.resize()}
 private street(){const r=this.opts.recorregut;for(let i=0;i<8;i++){const g=new THREE.Group();for(let row=0;row<7;row++)for(let col=0;col<9;col++){const a=new THREE.Mesh(new THREE.BoxGeometry(.9,.025,2.45),M((row+col+i)%3?"#c6baa2":"#a99d87"));a.position.set(-3.6+col*.9,.07,-7.5+row*2.5);g.add(a)}B(g,0,-.02,0,8.7,.14,18,"#b1a68e");for(const x of [-4.25,4.25])B(g,x,.1,0,.45,.23,18,"#e1d5bc");for(const x of [-.68,.68])for(let j=0;j<4;j++)B(g,x,.095,-7+j*4.6,.035,.012,1.9,"#f2d594");
 for(const side of [-1,1]){const x=side*(6.1+i%3*.25),f=new THREE.Mesh(new THREE.BoxGeometry(3.2,7.3,17.4),M(r.edificis[(i+(side>0?2:0))%r.edificis.length]));f.position.set(x,3.55,0);g.add(f);B(g,x,.4,0,3.28,.45,17.5,"#795b43");for(let n=0;n<3;n++)for(let c=0;c<2;c++){const wx=x+(c?.78:-.78),y=1.8+n*1.65;B(g,wx,y,8.76*side,.82,1.08,.08,"#526b73");B(g,wx,y+.58,8.8*side,1.05,.08,.18,"#f2e7d5");B(g,wx,y-.57,8.87*side,1.08,.08,.36,"#292c2e");B(g,wx,y-.35,8.92*side,.82,.035,.04,"#25292b")}B(g,x,1.1,8.85*side,2.65,.18,.72,i%2?"#b95643":"#e7d8bd")}
 for(const side of [-1,1]){const x=side*(3.8+i%2*.4),z=-6.8+i%3*4.4,t=new THREE.Mesh(new THREE.CylinderGeometry(.12,.19,3.1,7),M("#62432d"));t.position.set(x,1.55,z);g.add(t);for(let c=0;c<5;c++){const l=new THREE.Mesh(new THREE.SphereGeometry(.86,10,8),M(["#477a47","#56834a","#3f7043"][c%3]));l.scale.set(1,.78,.9);l.position.set(x+Math.sin(c*2.4)*.68,3.3+c%2*.35,z+Math.cos(c*2.4)*.58);g.add(l)}if(i%2===0){const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,4.1,8),M("#303a3b"));p.position.set(side*3.5,2,z+1);g.add(p);B(g,side*3.5,4.1,z+1,.55,.09,.12,"#fff0bb")}}
 if(i%2===0)for(const side of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.38,.31,.48,8),M("#88735e"));p.position.set(side*3.35,.33,5.5);g.add(p);const b=new THREE.Mesh(new THREE.SphereGeometry(.52,10,7),M("#477347"));b.scale.set(1.25,.75,.9);b.position.set(side*3.35,.85,5.5);g.add(b)}g.position.z=-i*18;this.scene.add(g);this.scenery.push({g,z:-i*18})}}
 start(){this.last=performance.now();this.opts.onHud(this.hud());const loop=(t:number)=>{if(this.destroyed)return;const dt=Math.min(.05,(t-this.last)/1000);this.last=t;if(!this.paused)this.update(dt);this.renderer.render(this.scene,this.camera);this.raf=requestAnimationFrame(loop)};this.raf=requestAnimationFrame(loop)}
 destroy(){this.destroyed=true;cancelAnimationFrame(this.raf);this.renderer.dispose()}pause(){this.paused=true}resume(){this.paused=false;this.last=performance.now()}isPaused(){return this.paused}
 resize(){const r=this.canvas.getBoundingClientRect();this.renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);this.camera.aspect=r.width/Math.max(1,r.height);this.camera.updateProjectionMatrix()}
 moveLeft(){if(!this.over&&!this.paused)this.lane=Math.max(-1,this.lane-1)}moveRight(){if(!this.over&&!this.paused)this.lane=Math.min(1,this.lane+1)}jump(){if(!this.over&&!this.paused&&this.y<=0){this.vy=CONFIG.salt;this.y=.001;this.slideT=0}}slide(){if(!this.over&&!this.paused){if(this.y<=0)this.slideT=CONFIG.duradaSlide;else this.vy=-CONFIG.caiguda}}
 private score(){return Math.floor(this.dist*.5*this.opts.gigant.multiplicador)+this.coins*10}private hud():HudState{return{puntuacio:this.score(),monedes:this.coins,vides:Math.max(0,this.lives),videsMax:this.opts.gigant.vidas,velocitat:Math.round(this.speed*4),distancia:Math.floor(this.dist),poders:[this.magnet>0?"🧲 Iman":"",this.shield>0?"🛡️ Escut":""].filter(Boolean).join(" · ")}}
 private finish(){const id=this.opts.recorregut.id,puntuacio=this.score(),nouRecord=puntuacio>getRecord(id);if(nouRecord)saveRecord(id,puntuacio);this.opts.onGameOver({puntuacio,distancia:Math.floor(this.dist),monedes:this.coins,temps:Math.floor(this.time),nouRecord})}
 private update(dt:number){if(this.over){this.deadT-=dt;if(this.deadT<=0&&!this.ended){this.ended=true;this.finish()}return}const {gigant,recorregut:r}=this.opts;this.time+=dt;this.speed=Math.min(r.velocitatMax,r.velocitatBase+r.acceleracio*this.time)*gigant.velocitat;const adv=this.speed*dt;this.dist+=adv;this.laneX+=(this.lane-this.laneX)*Math.min(1,dt*12*gigant.agilitat);if(this.y>0||this.vy>0){this.vy-=CONFIG.gravetat*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=0;this.vy=0}}this.slideT=Math.max(0,this.slideT-dt);this.inv=Math.max(0,this.inv-dt);this.magnet=Math.max(0,this.magnet-dt);this.shield=Math.max(0,this.shield-dt);
 this.player.position.x+=(X[this.lane+1]-this.player.position.x)*Math.min(1,dt*12*gigant.agilitat);this.player.position.y=this.y+(this.slideT>0?-.3:0);this.player.rotation.z=(this.laneX-this.lane)*-.1;this.player.rotation.y=Math.sin(this.time*8)*.055;this.player.visible=this.inv<=0||Math.floor(this.time*14)%2===0;
 for(const s of this.scenery){s.z+=adv;if(s.z>18)s.z-=144;s.g.position.z=s.z}for(const e of [...this.obs,...this.loot]){e.d-=adv;e.g.position.z=-e.d;e.g.position.x=X[e.lane+1];if(["gralla","tabal","magnet","escut"].includes(e.kind))e.g.rotation.y+=dt*1.8}while(this.dist>=this.next)this.spawn();this.collide();
 this.obs=this.obs.filter(e=>{if(!e.dead&&e.d+e.len>-3)return true;this.scene.remove(e.g);return false});this.loot=this.loot.filter(e=>{if(!e.dead&&e.d>-3)return true;this.scene.remove(e.g);return false});this.hudT+=dt;if(this.hudT>=.1){this.hudT=0;this.opts.onHud(this.hud())}}
 private spawn(){const r=this.opts.recorregut,d=CONFIG.profunditat-(this.dist-this.next),gap=Math.max(9,this.speed*(.6+Math.random()*.5)/r.densitat),ls=[-1,0,1].sort(()=>Math.random()-.5),n=Math.random()<.55?1:Math.random()<.78?2:3,blocked:number[]=[];for(let i=0;i<n;i++){const k:K=Math.random()<.34?"carrossa":Math.random()<.52?"barrera":"pal",len=k==="carrossa"?3.2:k==="barrera"?.7:.5,g=this.obstacle(k);g.position.set(X[ls[i]+1],0,-d);this.scene.add(g);this.obs.push({kind:k,lane:ls[i],d,len,dead:false,g});blocked.push(ls[i])}const free=[-1,0,1].filter(l=>!blocked.includes(l));if(free.length&&Math.random()<.94){const lane=free[Math.floor(Math.random()*free.length)],n=gap>=13?5:3,start=d+gap/2-(n-1)*.75;for(let i=0;i<n;i++)this.pick("coin",lane,start+i*1.5)}if(free.length&&Math.random()<.48)this.pick(Math.random()<.55?"gralla":"tabal",free[Math.floor(Math.random()*free.length)],d+gap*.72);if(Math.random()<.22)this.pick(Math.random()<.5?"magnet":"escut",[-1,0,1][Math.floor(Math.random()*3)],d+gap*.86);this.next+=gap}
 private obstacle(k:K){const g=new THREE.Group();if(k==="carrossa"){B(g,0,1,0,1.55,1.65,2.1,["#bd5d48","#527995","#bd984a","#8b6191"][Math.floor(Math.random()*4)]);B(g,0,1.93,-.1,1.18,.16,1.65,"#f1cf68");B(g,0,2.2,-.1,.08,.48,.08,"#fff0b5");for(const x of [-.58,.58])for(const z of [-.68,.68]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.12,12),M("#272524"));w.rotation.z=Math.PI/2;w.position.set(x,.35,z);g.add(w)}}else if(k==="barrera"){B(g,0,.45,0,1.35,.8,.36,"#df6045");for(let i=0;i<4;i++)B(g,-.48+i*.32,.45,.2,.12,.62,.03,"#fff1d2");for(const x of [-.48,.48])B(g,x,.18,0,.12,.36,.15,"#6f5443")}else{for(const x of [-.48,.48])B(g,x,.82,0,.12,1.65,.13,"#746b5d");B(g,0,1.45,0,1.12,.16,.3,"#d8b456");for(let i=0;i<5;i++)B(g,0,1.45-i*.035,.16,1.08,.018,.02,i%2?"#df4a46":"#f4d86c")}return g}
 private pick(k:"coin"|"gralla"|"tabal"|"magnet"|"escut",lane:number,d:number){const g=new THREE.Group();if(k==="coin"){const a=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.075,20),new THREE.MeshStandardMaterial({color:"#ffd74f",metalness:.7,roughness:.2}));a.rotation.x=Math.PI/2;a.position.y=.9;g.add(a);const r=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,16),M("#fff1a6"));r.position.y=.9;g.add(r)}else if(k==="gralla"){const a=new THREE.Mesh(new THREE.CylinderGeometry(.055,.12,.94,10),M("#bc7438"));a.position.y=.82;a.rotation.z=-.2;g.add(a);const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.065,.25,12),M("#d4a044"));b.position.set(.1,.34,0);b.rotation.z=Math.PI/2;g.add(b);for(let i=0;i<4;i++)S(g,-.03,.62+i*.13,.09,.025,"#422a1b")}else if(k==="tabal"){const a=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.5,16),M("#a64c38"));a.rotation.x=Math.PI/2;a.position.y=.78;g.add(a);for(const z of [-.27,.27]){const b=new THREE.Mesh(new THREE.CircleGeometry(.36,16),M("#f0d7a4"));b.position.set(0,.78,z);if(z<0)b.rotation.y=Math.PI;g.add(b)}}else{const a=new THREE.Mesh(new THREE.TorusGeometry(.38,.105,10,20),M(k==="magnet"?"#56d5ee":"#fae077"));a.position.y=.9;g.add(a);B(g,0,.9,0,.15,.45,.12,"#fff8df")}g.position.set(X[lane+1],0,-d);this.scene.add(g);this.loot.push({kind:k,lane,d,len:0,dead:false,g})}
 private collide(){for(const o of this.obs){if(o.dead||Math.abs(o.lane-this.lane)>.5||!(o.d<1&&o.d+o.len>-.8))continue;const hit=o.kind==="barrera"?this.y<.82:o.kind==="pal"?this.slideT<=0&&this.y<1.45:this.y<2.8;if(hit&&this.inv<=0){o.dead=true;if(this.shield>0){this.shield=0;continue}this.lives--;this.inv=CONFIG.vidaInvulnerable;if(this.lives<=0){this.over=true;this.deadT=.9;this.opts.onHud(this.hud())}}}for(const c of this.loot){if(c.dead||Math.abs(c.lane-this.lane)>.62||!(c.d<1.4&&c.d>-.9))continue;if(c.kind==="coin"&&(this.y>1.1||this.slideT>0))continue;c.dead=true;if(c.kind==="coin")this.coins++;else if(c.kind==="gralla")this.coins+=5;else if(c.kind==="tabal"){this.coins+=3;this.speed=Math.min(this.opts.recorregut.velocitatMax,this.speed+3)}else if(c.kind==="magnet")this.magnet=8;else this.shield=7}if(this.magnet>0)for(const c of this.loot)if(c.kind==="coin"&&Math.abs(c.d)<8)c.lane=this.lane}
}
