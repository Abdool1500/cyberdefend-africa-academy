"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function CourseOutcomes({ outcomes }: { outcomes: string[] }) {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">
            Career Outcomes
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            What You&apos;ll Be Able To Do
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="glass-strong mt-12 flex flex-col gap-4 rounded-2xl border-white/10 p-8"
        >
          {outcomes.map((outcome) => (
            <div key={outcome} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
              <p className="text-sm text-foreground/90 sm:text-base">{outcome}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
