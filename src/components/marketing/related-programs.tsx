"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { programs } from "@/lib/marketing-data";

export function RelatedPrograms({ currentSlug }: { currentSlug: string }) {
  const others = programs.filter((p) => p.slug !== currentSlug);

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">Explore More</span>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl">Other Programs</h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {others.map((program) => {
            const Icon = program.icon;
            return (
              <motion.div
                key={program.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5 }}
              >
                <Link
                  href={`/courses/${program.slug}`}
                  className={`glass group flex flex-col gap-3 rounded-2xl border-white/10 p-6 transition-all hover:-translate-y-1 hover:border-cyan-400/40`}
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${program.gradient}`}>
                    <Icon className="h-6 w-6 text-cyan-200" />
                  </div>
                  <p className="font-heading text-lg font-semibold">{program.title}</p>
                  <p className="text-sm text-muted-foreground">{program.tagline}</p>
                  <span className="mt-2 flex items-center gap-1 text-sm font-medium text-cyan-400">
                    Learn more
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
