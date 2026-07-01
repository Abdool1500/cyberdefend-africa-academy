"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroBackground } from "@/components/marketing/hero-background";
import { TerminalWindow } from "@/components/marketing/terminal-window";
import { WaitlistDialog } from "@/components/marketing/waitlist-dialog";

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden pt-16">
      <HeroBackground />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-cyan-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
            Enrollment opening soon — Africa-wide
          </span>

          <h1 className="mt-6 font-heading text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Build the Next Generation of{" "}
            <span className="text-gradient-cyber">Cybersecurity Professionals</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Professional cybersecurity training for Ethical Hackers, SOC Analysts, AI Security Engineers
            and Digital Defenders.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <WaitlistDialog>
              <Button
                size="lg"
                className="group bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
              >
                Join Waitlist
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </WaitlistDialog>
            <Button asChild size="lg" variant="outline" className="border-white/15 hover:bg-white/5">
              <Link href="#programs">
                <Compass className="h-4 w-4" />
                Explore Courses
              </Link>
            </Button>
          </div>

          <div className="mt-12 flex items-center gap-8 text-sm text-muted-foreground">
            <div>
              <p className="font-heading text-2xl font-bold text-foreground">2,400+</p>
              <p>Students Trained</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="font-heading text-2xl font-bold text-foreground">24+</p>
              <p>Countries Reached</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
          className="flex justify-center lg:justify-end"
        >
          <TerminalWindow />
        </motion.div>
      </div>
    </section>
  );
}
