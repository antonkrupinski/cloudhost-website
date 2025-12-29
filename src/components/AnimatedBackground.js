"use client";
import { useEffect } from "react";

export default function AnimatedBackground() {
  useEffect(() => {
    // Particle background
    const canvas = document.getElementById('particle-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = window.innerWidth, h = window.innerHeight;
    canvas.width = w; canvas.height = h;
    window.addEventListener('resize',()=>{w=window.innerWidth;h=window.innerHeight;canvas.width=w;canvas.height=h;});
    const particles = Array.from({length:60},()=>({
      x:Math.random()*w,
      y:Math.random()*h,
      r:Math.random()*2+1,
      dx:(Math.random()-0.5)*0.7,
      dy:(Math.random()-0.5)*0.7,
      hue:Math.random()*360
    }));
    function drawParticles(){
      ctx.clearRect(0,0,w,h);
      for(const p of particles){
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,2*Math.PI);
        ctx.fillStyle = 'hsl(' + p.hue + ',100%,60%)';
        ctx.shadowColor = 'hsl(' + p.hue + ',100%,60%)';
        ctx.shadowBlur = 12;
        ctx.fill();
        p.x+=p.dx;p.y+=p.dy;p.hue=(p.hue+0.5)%360;
        if(p.x<0||p.x>w)p.dx*=-1;
        if(p.y<0||p.y>h)p.dy*=-1;
      }
      requestAnimationFrame(drawParticles);
    }
    drawParticles();

    // Enhanced cursor
    const cursor = document.getElementById('custom-cursor');
    const trail = document.getElementById('cursor-trail');
    const ripple = document.getElementById('cursor-ripple');
    let lastX = 0, lastY = 0, trailX = 0, trailY = 0;
    function animateTrail() {
      trailX += (lastX - trailX) * 0.15;
      trailY += (lastY - trailY) * 0.15;
      trail.style.transform = 'translate(' + (trailX - 32) + 'px, ' + (trailY - 32) + 'px)';
      requestAnimationFrame(animateTrail);
    }
    document.addEventListener('mousemove', e => {
      lastX = e.clientX;
      lastY = e.clientY;
      cursor.style.transform = 'translate(' + (lastX - 16) + 'px, ' + (lastY - 16) + 'px)';
      ripple.style.left = (lastX - 40) + 'px';
      ripple.style.top = (lastY - 40) + 'px';
    });
    // Animate cursor color and aura
    let hue = 0;
    const colorInterval = setInterval(() => {
      hue = (hue + 2) % 360;
      cursor.style.background = 'radial-gradient(circle at 30% 30%, hsl(' + hue + ',100%,60%) 60%, hsl(' + ((hue+60)%360) + ',100%,50%) 100%)';
      cursor.style.boxShadow = '0 0 32px 8px hsl(' + hue + ',100%,60%)';
      trail.style.background = 'radial-gradient(circle at 50% 50%, hsl(' + ((hue+180)%360) + ',100%,60%) 60%, hsl(' + ((hue+240)%360) + ',100%,50%) 100%)';
      trail.style.boxShadow = '0 0 32px 8px hsl(' + ((hue+180)%360) + ',100%,60%)';
    }, 30);
    // Style the trail
    trail.style.position = 'fixed';
    trail.style.width = '64px';
    trail.style.height = '64px';
    trail.style.borderRadius = '50%';
    trail.style.pointerEvents = 'none';
    trail.style.zIndex = '9998';
    trail.style.opacity = '0.25';
    trail.style.mixBlendMode = 'difference';
    animateTrail();
    // Ripple effect on click
    document.addEventListener('mousedown',()=>{
      ripple.style.transition='none';
      ripple.style.opacity=0.5;
      ripple.style.transform='scale(0.7)';
      setTimeout(()=>{
        ripple.style.transition='opacity 0.5s, transform 0.5s';
        ripple.style.opacity=0;
        ripple.style.transform='scale(2.5)';
      },10);
    });
    return () => {
      clearInterval(colorInterval);
    };
  }, []);

  return (
    <>
      <canvas id="particle-bg" style={{position:'fixed',top:0,left:0,width:'100vw',height:'100vh',zIndex:0,pointerEvents:'none'}}></canvas>
      <div id="custom-cursor" className="custom-cursor"></div>
      <div id="cursor-trail"></div>
      <div id="cursor-ripple" style={{position:'fixed',zIndex:9999,pointerEvents:'none',borderRadius:'50%',width:'80px',height:'80px',opacity:0,background:'radial-gradient(circle,#00eaff88 0%,transparent 80%)'}}></div>
    </>
  );
}
