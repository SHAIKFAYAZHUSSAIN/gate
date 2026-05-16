import { useRef, useEffect, useCallback, useState } from 'react';
import Matter from 'matter-js';

const { Engine, Render, Runner, Bodies, Composite, Body } = Matter;

/**
 * StatusOrb — Physics-contained marble visualization using Matter.js.
 *
 * WHY this design:
 * - Each subtopic becomes a physical sphere whose color reflects its state.
 * - When a state changes, the sphere reacts with tactile, weighted physics.
 * - CPU Optimization: physics only runs when `active` prop is true.
 *
 * PHASE 3 UPGRADE — Green Achievement Burst:
 * - When a sphere transitions to green, a cinematic lens-flare glow + particle
 *   burst renders on a separate overlay canvas. This avoids polluting the
 *   Matter.js render loop and can be GPU-composited independently.
 *
 * STUDY PSYCHOLOGY:
 * - The green burst makes "Mastered" feel like a real achievement.
 * - Keeping physics weighty (not bouncy) maintains the grounded, serious aesthetic.
 */

const STATE_COLORS = {
  red: '#cc3333',
  orange: '#e08830',
  green: '#45b35a',
};

const STATE_GLOW = {
  red: 'rgba(204, 51, 51, 0.35)',
  orange: 'rgba(224, 136, 48, 0.35)',
  green: 'rgba(69, 179, 90, 0.35)',
};

/** Particle burst system — renders on a separate overlay canvas */
class ParticleBurst {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.animFrame = null;
  }

  emit(x, y, color = '#45b35a') {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.4;
      const speed = 1.2 + Math.random() * 2;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 2,
        alpha: 1,
        color,
        decay: 0.015 + Math.random() * 0.015,
      });
    }

    // Also emit the lens-flare glow ring
    this.particles.push({
      x, y,
      vx: 0, vy: 0,
      radius: 3,
      alpha: 0.9,
      color,
      decay: 0.02,
      isGlow: true,
      maxRadius: 30,
      growRate: 1.5,
    });

    if (!this.animFrame) this.tick();
  }

  tick = () => {
    const { ctx, canvas, particles } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      if (p.isGlow) {
        // Lens-flare expanding ring
        p.radius = Math.min(p.radius + p.growRate, p.maxRadius);
        p.alpha -= p.decay;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = p.color.replace(')', `, ${p.alpha * 0.6})`).replace('rgb', 'rgba');
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner glow
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(69, 179, 90, ${p.alpha * 0.3})`);
        grad.addColorStop(1, `rgba(69, 179, 90, 0)`);
        ctx.fillStyle = grad;
        ctx.fill();
      } else {
        // Normal particle
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // slight gravity
        p.alpha -= p.decay;

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.1, p.radius * p.alpha), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(69, 179, 90, ${p.alpha})`;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0) {
      this.animFrame = requestAnimationFrame(this.tick);
    } else {
      this.animFrame = null;
    }
  };

  destroy() {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    this.particles = [];
  }
}

export default function StatusOrb({ subtopics, active = false, size = 'small' }) {
  const canvasRef = useRef(null);
  const burstCanvasRef = useRef(null);
  const engineRef = useRef(null);
  const renderRef = useRef(null);
  const runnerRef = useRef(null);
  const bodiesRef = useRef([]);
  const prevStatesRef = useRef({});
  const burstRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const dimensions = size === 'large'
    ? { width: 200, height: 120 }
    : { width: 120, height: 60 };

  const sphereRadius = size === 'large' ? 8 : 5;

  // Initialize burst system
  useEffect(() => {
    if (burstCanvasRef.current && !burstRef.current) {
      burstRef.current = new ParticleBurst(burstCanvasRef.current);
    }
    return () => {
      if (burstRef.current) {
        burstRef.current.destroy();
        burstRef.current = null;
      }
    };
  }, []);

  // Initialize the physics engine
  const initEngine = useCallback(() => {
    if (!canvasRef.current || isInitialized) return;

    const engine = Engine.create({
      gravity: { x: 0, y: 1.2, scale: 0.001 },
    });

    const render = Render.create({
      canvas: canvasRef.current,
      engine: engine,
      options: {
        width: dimensions.width,
        height: dimensions.height,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio || 1,
      },
    });

    // Create container walls (invisible)
    const wallOpts = {
      isStatic: true,
      render: { visible: false },
      friction: 0.3,
      restitution: 0.4,
    };

    const walls = [
      Bodies.rectangle(
        dimensions.width / 2, dimensions.height + 10,
        dimensions.width, 20, wallOpts
      ),
      Bodies.rectangle(
        -10, dimensions.height / 2,
        20, dimensions.height, wallOpts
      ),
      Bodies.rectangle(
        dimensions.width + 10, dimensions.height / 2,
        20, dimensions.height, wallOpts
      ),
    ];

    Composite.add(engine.world, walls);

    const bodies = subtopics.map((st, i) => {
      const cols = Math.ceil(Math.sqrt(subtopics.length));
      const x = ((i % cols) + 0.5) * (dimensions.width / cols);
      const y = -20 - (Math.floor(i / cols) * (sphereRadius * 3));

      return Bodies.circle(x, y, sphereRadius, {
        restitution: 0.6,
        friction: 0.1,
        density: 0.002,
        render: { fillStyle: STATE_COLORS[st.state] },
        label: st.id,
      });
    });

    Composite.add(engine.world, bodies);
    bodiesRef.current = bodies;

    const states = {};
    subtopics.forEach(st => { states[st.id] = st.state; });
    prevStatesRef.current = states;

    engineRef.current = engine;
    renderRef.current = render;

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);
    runnerRef.current = runner;

    setIsInitialized(true);
  }, [subtopics, dimensions.width, dimensions.height, sphereRadius, isInitialized]);

  // Handle activation/deactivation
  useEffect(() => {
    if (active && !isInitialized) {
      initEngine();
    }
    if (!active && runnerRef.current) {
      Runner.stop(runnerRef.current);
    }
    if (active && runnerRef.current && isInitialized) {
      Runner.run(runnerRef.current, engineRef.current);
    }
  }, [active, isInitialized, initEngine]);

  // Handle state changes — physics reactions + green burst
  useEffect(() => {
    if (!isInitialized || !bodiesRef.current.length) return;

    subtopics.forEach((st) => {
      const prevState = prevStatesRef.current[st.id];
      if (prevState === st.state) return;

      const body = bodiesRef.current.find(b => b.label === st.id);
      if (!body) return;

      body.render.fillStyle = STATE_COLORS[st.state];

      if (st.state === 'green') {
        // Weighty pop — not bouncy, just a firm upward push
        Body.applyForce(body, body.position, {
          x: (Math.random() - 0.5) * 0.002,
          y: -0.006,
        });

        // 🎬 Cinematic achievement burst
        if (burstRef.current) {
          burstRef.current.emit(body.position.x, body.position.y, '#45b35a');
        }
      } else if (st.state === 'orange') {
        Body.applyForce(body, body.position, {
          x: (Math.random() - 0.5) * 0.001,
          y: -0.003,
        });
      } else if (st.state === 'red') {
        Body.setPosition(body, { x: body.position.x, y: -20 });
        Body.setVelocity(body, { x: 0, y: 0 });
      }
    });

    const states = {};
    subtopics.forEach(st => { states[st.id] = st.state; });
    prevStatesRef.current = states;
  }, [subtopics, isInitialized]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (runnerRef.current) Runner.stop(runnerRef.current);
      if (renderRef.current) Render.stop(renderRef.current);
      if (engineRef.current) Engine.clear(engineRef.current);
      setIsInitialized(false);
    };
  }, []);

  return (
    <div className={`status-orb status-orb--${size}`}>
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="status-orb__canvas"
      />
      {/* Burst overlay canvas — composited on top for particles */}
      <canvas
        ref={burstCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="status-orb__burst-canvas"
      />
      {!active && !isInitialized && (
        <div className="status-orb__static">
          {subtopics.map((st) => (
            <div
              key={st.id}
              className="status-orb__dot"
              style={{
                background: STATE_COLORS[st.state],
                boxShadow: `0 0 6px ${STATE_GLOW[st.state]}`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
