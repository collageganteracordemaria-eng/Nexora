 "use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

type Obstacle = { x: number; w: number; h: number };
export function FestaJump() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const state = useRef({ running: false, y: 0, vy: 0, obstacles: [] as Obstacle[], distance: 0, last: 0, spawn: 0, scoreSaved: false });
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [score, setScore] = useState(0);
  const { token } = useAuth();

  const jump = useCallback(() => {
    const s = state.current;
    if (!s.running) return;
    if (s.y >= 0) s.vy = -590;
  }, []);

  const start = useCallback(() => {
    const s = state.current;
    s.running = true; s.y = 0; s.vy = 0; s.obstacles = []; s.distance = 0; s.last = 0; s.spawn = 0; s.scoreSaved = false;
    setScore(0); setEnded(false); setPlaying(true);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) { e.preventDefault(); jump(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [jump]);

  useEffect(() => {
    const el = canvas.current; const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let raf = 0;
    const draw = (time: number) => {
      const s = state.current; const w = el.width; const h = el.height;
      const dt = s.last ? Math.min(.035, (time - s.last) / 1000) : 0; s.last = time;
      ctx.clearRect(0,0,w,h);
      const sky = ctx.createLinearGradient(0,0,0,h); sky.addColorStop(0,"#263d65"); sky.addColorStop(1,"#f0a36b"); ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);
      ctx.fillStyle="#ffe4a5"; ctx.beginPath(); ctx.arc(675,78,34,0,Math.PI*2); ctx.fill();
      // Skyline inspired by Mataró's old town.
      for(let i=0;i<9;i++){const bw=65+(i%3)*22;const x=i*105-((s.distance*.18)%105);ctx.fillStyle=["#596b75","#6d6666","#8a7668"][i%3];ctx.fillRect(x,205-(i%3)*24,bw,115+(i%3)*24);ctx.fillStyle="#f4d6a2";for(let k=0;k<3;k++)ctx.fillRect(x+12+k*17,220-(i%3)*24,8,13);}
      ctx.fillStyle="#34432f";ctx.fillRect(0,320,w,80);ctx.fillStyle="#d8c28b";ctx.fillRect(0,320,w,5);
      ctx.fillStyle="#5a5150";ctx.fillRect(0,325,w,75);
      // Player: a little giant with a red cape and golden crown.
      const px=130, py=320-s.y;
      ctx.fillStyle="#e0b64e";ctx.beginPath();ctx.moveTo(px-25,py-84);ctx.lineTo(px-18,py-108);ctx.lineTo(px,py-91);ctx.lineTo(px+18,py-108);ctx.lineTo(px+25,py-84);ctx.fill();
      ctx.fillStyle="#b83d38";ctx.fillRect(px-22,py-82,44,49);
      ctx.fillStyle="#c98f68";ctx.beginPath();ctx.arc(px,py-96,22,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#222";ctx.fillRect(px-10,py-101,5,5);ctx.fillRect(px+6,py-101,5,5);
      ctx.fillStyle="#29384c";ctx.fillRect(px-20,py-33,14,32);ctx.fillRect(px+6,py-33,14,32);
      if(s.running){
        s.distance += dt*220; s.vy += 1550*dt; s.y = Math.max(0,s.y+s.vy*dt); if(s.y===0)s.vy=0;
        s.spawn -= dt;
        if(s.spawn<=0){s.obstacles.push({x:w+30,w:28+Math.random()*20,h:30+Math.random()*24});s.spawn=1.1+Math.random()*.8;}
        s.obstacles.forEach(o=>o.x-=dt*(270+Math.min(160,s.distance*.03)));
        s.obstacles=s.obstacles.filter(o=>o.x>-60);
        ctx.fillStyle="#7a3c2e";
        s.obstacles.forEach(o=>{ctx.fillRect(o.x,320-o.h,o.w,o.h);ctx.fillStyle="#e4b65d";ctx.fillRect(o.x-4,320-o.h,o.w+8,7);ctx.fillStyle="#7a3c2e";});
        const hit=s.obstacles.some(o=>o.x<px+17 && o.x+o.w>px-17 && s.y<o.h+3);
        if(hit){s.running=false;setPlaying(false);setEnded(true);const final=Math.floor(s.distance);setScore(final);if(!s.scoreSaved){s.scoreSaved=true;void api.post("/games/sessions",{gameSlug:"festa-jump",score:final,durationMs:Math.floor(s.distance/220*1000),metadata:{distance:final}},{token}).catch(()=>undefined);}}
        else if(Math.floor(s.distance)%10===0)setScore(Math.floor(s.distance));
      }
      ctx.fillStyle="#fff";ctx.font="bold 20px Arial";ctx.fillText(`DISTÀNCIA  ${Math.floor(s.distance)} m`,24,38);
      raf=requestAnimationFrame(draw);
    };
    raf=requestAnimationFrame(draw);
    return()=>cancelAnimationFrame(raf);
  },[token,playing]);

  return <div className="mx-auto max-w-4xl">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="kicker">Plataformes · Mataró</p><h2 className="display mt-2 text-3xl">Travessa la ciutat!</h2></div><span className="tag tag-lime">Rècord de distància</span></div>
    <canvas ref={canvas} width={800} height={400} className="w-full rounded-2xl border border-line shadow-2xl" aria-label="Joc de plataformes Festa Jump" />
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-dim">Prem ESPAI, W o ↑ per saltar. També pots tocar el botó.</p><div className="flex gap-2"><button className="btn btn-sm" onClick={jump} disabled={!playing}>Saltar ↑</button><button className="btn btn-primary btn-sm" onClick={start}>{ended?"Tornar-ho a provar":"Començar"}</button></div></div>
    {ended&&<div className="panel mt-5 p-5 text-center"><p className="display text-3xl text-grad">Bona cursa!</p><p className="mt-2 text-dim">Has recorregut {score} metres. Torna-ho a intentar i supera el teu rècord.</p></div>}
  </div>;
}
