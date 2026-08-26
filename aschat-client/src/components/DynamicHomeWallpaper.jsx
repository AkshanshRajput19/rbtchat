import { useEffect, useRef } from "react";
import "./DynamicHomeWallpaper.css";

const ICONS = ["₹", "$", "€", "₿", "💬", "⚡", "Ξ", "🔒", "📈", "✨", "💎", "🌐"];

export default function DynamicHomeWallpaper() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Floating Currency & Tech Particle Nodes
    const particleCount = Math.min(45, Math.floor(width / 30));
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 2.5 + 1.5,
        symbol: Math.random() > 0.35 ? ICONS[Math.floor(Math.random() * ICONS.length)] : null,
        symbolSize: Math.floor(Math.random() * 14 + 16),
        alpha: Math.random() * 0.6 + 0.35,
        pulseSpeed: Math.random() * 0.03 + 0.015,
        pulseOffset: Math.random() * Math.PI * 2,
        color:
          Math.random() > 0.6
            ? "#ec4899"
            : Math.random() > 0.3
            ? "#06b6d4"
            : Math.random() > 0.15
            ? "#a855f7"
            : "#fbbf24",
      });
    }

    // High-Tech Shooting Laser Beams
    const laserBeams = [];
    const maxLasers = 6;

    const spawnLaser = () => {
      const angle = (Math.random() * 30 - 15) * (Math.PI / 180); // slight angle
      laserBeams.push({
        x: -100,
        y: Math.random() * height,
        length: Math.random() * 260 + 180,
        speed: Math.random() * 16 + 18,
        angle: angle,
        width: Math.random() * 2 + 1.5,
        color: Math.random() > 0.5 ? "#ec4899" : "#06b6d4",
        alpha: Math.random() * 0.5 + 0.5,
      });
    };

    // Laser Flash Burst Event
    let flashTimer = 0;
    let activeFlash = 0;

    // Mouse tracking
    let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };

    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };

    window.addEventListener("mousemove", handleMouseMove);

    let time = 0;

    const render = () => {
      time += 0.02;
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Periodically trigger laser burst
      flashTimer++;
      if (flashTimer % 180 === 0 && Math.random() > 0.3) {
        spawnLaser();
        activeFlash = 1.0;
      }
      if (laserBeams.length < maxLasers && Math.random() < 0.04) {
        spawnLaser();
      }

      // Draw Laser Flash Background Wave
      if (activeFlash > 0.01) {
        activeFlash *= 0.92;
        const flashGrad = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          10,
          mouse.x,
          mouse.y,
          width * 0.8
        );
        flashGrad.addColorStop(0, `rgba(236, 72, 153, ${activeFlash * 0.22})`);
        flashGrad.addColorStop(0.5, `rgba(6, 182, 212, ${activeFlash * 0.12})`);
        flashGrad.addColorStop(1, "transparent");
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw connecting circuit/network laser lines between nearby particles
      ctx.lineWidth = 0.85;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const lineAlpha = (1 - dist / 140) * 0.32;
            const grad = ctx.createLinearGradient(
              particles[i].x,
              particles[i].y,
              particles[j].x,
              particles[j].y
            );
            grad.addColorStop(0, particles[i].color);
            grad.addColorStop(1, particles[j].color);
            ctx.strokeStyle = grad;
            ctx.globalAlpha = lineAlpha;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Render Fast Shooting Laser Beams
      for (let i = laserBeams.length - 1; i >= 0; i--) {
        const lb = laserBeams[i];
        lb.x += Math.cos(lb.angle) * lb.speed;
        lb.y += Math.sin(lb.angle) * lb.speed;

        ctx.save();
        ctx.globalAlpha = lb.alpha;
        const laserGrad = ctx.createLinearGradient(
          lb.x - lb.length,
          lb.y,
          lb.x,
          lb.y
        );
        laserGrad.addColorStop(0, "transparent");
        laserGrad.addColorStop(0.7, lb.color);
        laserGrad.addColorStop(1, "#ffffff");

        ctx.strokeStyle = laserGrad;
        ctx.lineWidth = lb.width;
        ctx.shadowColor = lb.color;
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.moveTo(lb.x - lb.length, lb.y);
        ctx.lineTo(lb.x, lb.y);
        ctx.stroke();

        // Laser head bright flash
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(lb.x, lb.y, lb.width * 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if (lb.x - lb.length > width + 100) {
          laserBeams.splice(i, 1);
        }
      }

      // Draw floating dynamic elements (currency symbols, message bubbles, tech nodes)
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around boundaries
        if (p.x < -50) p.x = width + 50;
        if (p.x > width + 50) p.x = -50;
        if (p.y < -50) p.y = height + 50;
        if (p.y > height + 50) p.y = -50;

        const currentAlpha = Math.max(
          0.2,
          p.alpha + Math.sin(time * 2.5 + p.pulseOffset) * 0.25
        );
        ctx.globalAlpha = currentAlpha;

        if (p.symbol) {
          // Render floating 3D neon currency / messaging glyph with laser flare
          ctx.font = `bold ${p.symbolSize}px "Segoe UI", system-ui, sans-serif`;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 16;
          ctx.fillText(p.symbol, p.x, p.y);
          ctx.shadowBlur = 0;
        } else {
          // Render tech node particle with glowing core
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div className="dynamic-home-wallpaper-container" aria-hidden="true">
      {/* 3D High-Def Cyber Artwork Layer */}
      <div className="dynamic-home-bg-image" />

      {/* Dynamic Laser Beams Sweeping Across the Canvas */}
      <div className="dynamic-home-laser-beam dynamic-home-laser-1" />
      <div className="dynamic-home-laser-beam dynamic-home-laser-2" />
      <div className="dynamic-home-laser-beam dynamic-home-laser-3" />

      {/* Laser Energy Flash & Cyber Glow Wave */}
      <div className="dynamic-home-cyber-glow" />

      {/* Interactive HTML5 Floating Particles & Shooting Laser Streaks */}
      <canvas ref={canvasRef} className="dynamic-home-canvas" />

      {/* Translucent Frost Vignette for Content Readability */}
      <div className="dynamic-home-frost-vignette" />
    </div>
  );
}
