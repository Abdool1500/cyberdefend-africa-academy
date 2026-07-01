"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { WaitlistDialog } from "@/components/marketing/waitlist-dialog";
import { navLinks } from "@/lib/marketing-data";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-cyan-400 focus-visible:text-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400/40"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Button asChild variant="ghost" className="text-sm">
            <Link href="/login">Login</Link>
          </Button>
          <WaitlistDialog>
            <Button className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan">
              Join Waitlist
            </Button>
          </WaitlistDialog>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="glass-strong w-72 border-white/10">
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-6 px-4">
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-sm text-base font-medium text-muted-foreground transition-colors outline-none hover:text-cyan-400 focus-visible:text-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400/40"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <Button asChild variant="outline" className="border-white/15">
                  <Link href="/login">Login</Link>
                </Button>
                <WaitlistDialog>
                  <Button className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90">
                    Join Waitlist
                  </Button>
                </WaitlistDialog>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
