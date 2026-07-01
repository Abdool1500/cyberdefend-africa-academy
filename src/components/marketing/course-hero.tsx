"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Award, ChevronRight, Clock, ListChecks, Signal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroBackground } from "@/components/marketing/hero-background";
import { WaitlistDialog } from "@/components/marketing/waitlist-dialog";
import { programs } from "@/lib/marketing-data";

export function CourseHero({ slug, topicCount }: { slug: string; topicCount: number }) {
  // `programs` (and each program's `.icon` component reference) is looked up
  // here, inside the Client Component, rather than passed in as a prop from
  // the server page — a Lucide icon component can't cross the Server->Client
  // Component boundary as serialized prop data.
  const program = programs.find((p) => p.slug === slug)!;
  const Icon = program.icon;

  return (
    <section className="relative isolate overflow-hidden pt-16">
      <HeroBackground />

      <div className="relative mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <nav className="mb-8 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-cyan-400">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/#programs" className="hover:text-cyan-400">
            Programs
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground">{program.title}</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-start gap-6"
        >
          <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${program.gradient} glow-cyan`}>
            <Icon className="h-8 w-8 text-cyan-200" strokeWidth={1.5} />
          </div>

          <div>
            <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">{program.tagline}</span>
            <h1 className="mt-2 font-heading text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              {program.title}
            </h1>
          </div>

          <p className="max-w-2xl text-lg text-muted-foreground">{program.description}</p>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-cyan-400" /> {program.duration}
            </span>
            <span className="flex items-center gap-1.5">
              <Signal className="h-4 w-4 text-cyan-400" /> {program.level}
            </span>
            <span className="flex items-center gap-1.5">
              <ListChecks className="h-4 w-4 text-cyan-400" /> {topicCount} Modules
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="h-4 w-4 text-cyan-400" /> {program.certificate}
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <WaitlistDialog>
              <Button size="lg" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan">
                Join Waitlist
              </Button>
            </WaitlistDialog>
            <Button asChild size="lg" variant="outline" className="border-white/15 hover:bg-white/5">
              <Link href="#curriculum">View Curriculum</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
