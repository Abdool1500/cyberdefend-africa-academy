"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Award, Clock, Signal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { programs } from "@/lib/marketing-data";

export function Programs() {
  return (
    <section id="programs" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">
            Featured Programs
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Choose Your Path in Cybersecurity
          </h2>
          <p className="mt-4 text-muted-foreground">
            Three career-focused tracks, each combining live instruction, hands-on labs, and
            industry-recognized certification.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program, idx) => {
            const Icon = program.icon;
            return (
              <motion.div
                key={program.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
                className="glass group flex flex-col rounded-2xl border-white/10 p-1 transition-all hover:-translate-y-1 hover:border-cyan-400/40 hover:glow-cyan"
              >
                <div
                  className={`relative flex h-40 items-center justify-center rounded-xl bg-gradient-to-br ${program.gradient}`}
                >
                  <Icon className="h-16 w-16 text-cyan-300/80" strokeWidth={1.25} />
                  <div className="absolute inset-0 bg-cyber-grid opacity-40" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-xl font-semibold">{program.title}</h3>
                  <p className="mt-1 text-sm font-medium text-cyan-400">{program.tagline}</p>
                  <p className="mt-4 flex-1 text-sm text-muted-foreground">{program.description}</p>

                  <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-cyan-400" /> {program.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Signal className="h-3.5 w-3.5 text-cyan-400" /> {program.level}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-cyan-400" /> Certificate
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground italic">{program.certificate}</p>

                  <Button
                    asChild
                    className="mt-6 w-full bg-white/5 text-foreground hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:text-slate-950"
                  >
                    <Link href={`/courses/${program.slug}`}>
                      Enroll Now <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
