"use client";

import { motion } from "framer-motion";
import { FlaskConical, GraduationCap, Sparkles, Target } from "lucide-react";

const pillars = [
  {
    icon: Target,
    title: "Practical Learning",
    description: "Every concept is reinforced with hands-on labs, not just theory.",
  },
  {
    icon: FlaskConical,
    title: "Real-World Labs",
    description: "Cloud-based environments modeled on real enterprise networks.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Education",
    description: "Adaptive learning paths personalized to your pace and skill level.",
  },
  {
    icon: GraduationCap,
    title: "Career-Focused Certification",
    description: "Certifications and portfolios built to get you hired.",
  },
];

export function About() {
  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">
              About the Academy
            </span>
            <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Training Africa&apos;s Next Generation of Cyber Defenders
            </h2>
            <p className="mt-6 text-muted-foreground">
              CyberDefend Africa Academy is a professional cybersecurity training institution built to close
              the cybersecurity skills gap across the continent. Founded by{" "}
              <span className="font-medium text-foreground">Abdulhakeem Umar</span>, a Certified AI Security
              Engineer (CAISE), our mission is to train African cybersecurity professionals through
              practical learning, real-world labs, AI-powered education, and career-focused certification.
            </p>
            <p className="mt-4 text-muted-foreground">
              We combine industry-grade curricula with live mentorship and 24/7 virtual labs so students
              graduate ready to defend real systems — not just pass exams.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="glass rounded-2xl p-6 transition-colors hover:border-cyan-400/30"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-base font-semibold">{pillar.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{pillar.description}</p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
