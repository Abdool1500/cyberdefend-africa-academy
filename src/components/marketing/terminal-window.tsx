"use client";

import { useEffect, useState } from "react";

const SCRIPT_LINES = [
  { prompt: "student@cyberdefend:~$", text: "nmap -sV -T4 target.cyberdefend.africa" },
  { prompt: "", text: "[+] Starting reconnaissance scan..." },
  { prompt: "", text: "22/tcp   open  ssh" },
  { prompt: "", text: "443/tcp  open  https" },
  { prompt: "student@cyberdefend:~$", text: "sudo msfconsole -q" },
  { prompt: "", text: "[*] Loading exploit modules..." },
  { prompt: "", text: "[+] Vulnerability confirmed. Lab objective complete ✔" },
  { prompt: "student@cyberdefend:~$", text: "echo \"Access Granted: CyberDefend Africa Academy\"" },
];

export function TerminalWindow() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (visibleLines >= SCRIPT_LINES.length) {
      const resetTimer = window.setTimeout(() => {
        setVisibleLines(0);
        setCharCount(0);
      }, 2500);
      return () => window.clearTimeout(resetTimer);
    }

    const currentLine = SCRIPT_LINES[visibleLines].text;
    if (charCount < currentLine.length) {
      const typingTimer = window.setTimeout(() => setCharCount((c) => c + 1), 28);
      return () => window.clearTimeout(typingTimer);
    }

    const lineTimer = window.setTimeout(() => {
      setVisibleLines((v) => v + 1);
      setCharCount(0);
    }, 500);
    return () => window.clearTimeout(lineTimer);
  }, [visibleLines, charCount]);

  return (
    <div className="glass-strong w-full max-w-md rounded-xl border-white/10 font-mono text-xs shadow-2xl sm:text-sm">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
        <span className="ml-2 text-muted-foreground">cyberdefend-lab — zsh</span>
      </div>
      <div className="min-h-[220px] px-4 py-4">
        {SCRIPT_LINES.slice(0, visibleLines).map((line, idx) => (
          <p key={idx} className="text-cyan-300/90">
            {line.prompt && <span className="text-blue-400">{line.prompt} </span>}
            <span className="text-foreground/90">{line.text}</span>
          </p>
        ))}
        {visibleLines < SCRIPT_LINES.length && (
          <p className="text-cyan-300/90">
            {SCRIPT_LINES[visibleLines].prompt && (
              <span className="text-blue-400">{SCRIPT_LINES[visibleLines].prompt} </span>
            )}
            <span className="text-foreground/90">
              {SCRIPT_LINES[visibleLines].text.slice(0, charCount)}
            </span>
            <span className="animate-pulse text-cyan-400">▊</span>
          </p>
        )}
      </div>
    </div>
  );
}
