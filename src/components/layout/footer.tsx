"use client";

import Link from "next/link";
import { useState } from "react";
import { Send } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared/logo";

const quickLinks = [
  { label: "About Us", href: "#about" },
  { label: "Programs", href: "#programs" },
  { label: "Why Choose Us", href: "#why-us" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

const courseLinks = [
  { label: "Ethical Hacking", href: "/courses/ethical-hacking" },
  { label: "SOC Analyst", href: "/courses/soc-analyst" },
  { label: "AI Security Engineering", href: "/courses/ai-security-engineering" },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const socialLinks = [
  { label: "Twitter", href: "https://twitter.com", icon: FaXTwitter },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "YouTube", href: "https://youtube.com", icon: FaYoutube },
];

export function Footer() {
  const [subscribed, setSubscribed] = useState(false);

  function handleNewsletterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubscribed(true);
  }

  return (
    <footer className="border-t border-white/5 bg-background/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Training the next generation of African cybersecurity professionals through practical labs,
              AI-powered education, and career-focused certification.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-muted-foreground transition-colors hover:border-cyan-400/40 hover:text-cyan-400"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">Quick Links</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-cyan-400 focus-visible:text-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400/40"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">Programs</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {courseLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-cyan-400 focus-visible:text-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400/40"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 font-heading text-sm font-semibold text-foreground">Legal</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-cyan-400 focus-visible:text-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400/40"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">Stay Updated</h3>
            <p className="mt-4 text-sm text-muted-foreground">
              Subscribe for new cohort announcements and cybersecurity insights.
            </p>
            {subscribed ? (
              <p className="mt-4 text-sm text-cyan-400">Thanks — you&apos;re subscribed!</p>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="mt-4 flex gap-2">
                <Input type="email" required placeholder="Email address" className="bg-white/5" />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Subscribe to newsletter"
                  className="shrink-0 bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            )}
            <div className="mt-6 text-sm text-muted-foreground">
              <p>contact@cyberdefendafrica.academy</p>
              <p className="mt-1">Lagos · Nairobi · Accra (Remote-first)</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CyberDefend Africa Academy. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Founded by Abdulhakeem Umar, Certified AI Security Engineer (CAISE)
          </p>
        </div>
      </div>
    </footer>
  );
}
