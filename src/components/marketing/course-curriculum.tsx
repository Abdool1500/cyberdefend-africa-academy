"use client";

import { motion } from "framer-motion";
import { courseDetails } from "@/lib/course-details";

export function CourseCurriculum({ slug }: { slug: string }) {
  // Looked up here (inside the Client Component) rather than passed as a
  // prop, since each topic carries a Lucide icon component reference that
  // can't cross the Server->Client Component boundary as serialized data.
  const topics = courseDetails[slug].topics;

  return (
    <section id="curriculum" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">Curriculum</span>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl">What You&apos;ll Study</h2>
          <p className="mt-4 text-muted-foreground">
            A structured, hands-on curriculum built module by module toward a final capstone.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, idx) => {
            const Icon = topic.icon;
            return (
              <motion.div
                key={topic.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: (idx % 6) * 0.06 }}
                className="glass flex items-center gap-3 rounded-xl p-4 transition-colors hover:border-cyan-400/30"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-xs font-bold text-cyan-300">
                  {idx + 1}
                </span>
                <Icon className="h-4 w-4 shrink-0 text-cyan-400" />
                <span className="text-sm font-medium">{topic.title}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
