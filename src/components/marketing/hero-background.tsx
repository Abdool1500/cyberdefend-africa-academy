"use client";

import { motion } from "framer-motion";
import { Globe2 } from "lucide-react";

// Deterministic pseudo-random generator (seeded) so server and client render
// identical particle positions and avoid hydration mismatches.
function seededRandom(seed: number) {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

const PARTICLES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: seededRandom(i + 1) * 100,
  top: seededRandom(i + 50) * 100,
  size: 1 + seededRandom(i + 100) * 2.5,
  duration: 6 + seededRandom(i + 150) * 10,
  delay: seededRandom(i + 200) * 6,
}));

export function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Cyber grid */}
      <div className="absolute inset-0 bg-cyber-grid [mask-image:radial-gradient(ellipse_60%_60%_at_50%_20%,black,transparent)]" />

      {/* Radial glow */}
      <div className="absolute inset-0 bg-cyber-radial" />

      {/* World map silhouette */}
      <Globe2
        className="absolute top-1/2 left-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 text-cyan-500/[0.05]"
        strokeWidth={0.5}
      />

      {/* Floating glowing elements */}
      <motion.div
        className="absolute top-1/4 left-[12%] h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl"
        animate={{ y: [0, -24, 0], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 right-[10%] h-56 w-56 rounded-full bg-blue-600/20 blur-3xl"
        animate={{ y: [0, 30, 0], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      <motion.div
        className="absolute bottom-10 left-[35%] h-32 w-32 rounded-full bg-sky-400/20 blur-3xl"
        animate={{ y: [0, -18, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      {/* Particles */}
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-cyan-300"
          style={{
            left: `${p.left.toFixed(4)}%`,
            top: `${p.top.toFixed(4)}%`,
            width: `${p.size.toFixed(4)}px`,
            height: `${p.size.toFixed(4)}px`,
          }}
          animate={{ opacity: [0, 0.8, 0], y: [0, -40, 0] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}

      {/* Bottom fade into page background */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
