import type { LucideIcon } from "lucide-react";
import {
  ArrowUpCircle,
  Activity,
  Bot,
  BrainCircuit,
  Bug,
  ClipboardList,
  Cloud,
  Cog,
  FileCheck2,
  FileSearch,
  FileWarning,
  Fingerprint,
  Globe,
  ListTree,
  Lock,
  Map,
  MessageSquareWarning,
  Network,
  Radar,
  Scale,
  ScanLine,
  Search,
  Shield,
  ShieldCheck,
  Siren,
  Skull,
  Swords,
  Syringe,
  Target,
  Terminal,
  Trophy,
  Users2,
  Wifi,
} from "lucide-react";

export type CurriculumTopic = {
  title: string;
  icon: LucideIcon;
};

export type CourseDetails = {
  slug: string;
  topics: CurriculumTopic[];
  outcomes: string[];
};

export const courseDetails: Record<string, CourseDetails> = {
  "ethical-hacking": {
    slug: "ethical-hacking",
    topics: [
      { title: "Networking Fundamentals", icon: Network },
      { title: "Linux", icon: Terminal },
      { title: "Kali Linux", icon: Terminal },
      { title: "Reconnaissance", icon: Search },
      { title: "Scanning", icon: ScanLine },
      { title: "Enumeration", icon: ListTree },
      { title: "Exploitation", icon: Bug },
      { title: "Privilege Escalation", icon: ArrowUpCircle },
      { title: "Web Security", icon: Globe },
      { title: "OWASP Top 10", icon: ShieldCheck },
      { title: "Wireless Security", icon: Wifi },
      { title: "Active Directory", icon: Users2 },
      { title: "Red Team Operations", icon: Swords },
      { title: "Malware Analysis", icon: FileWarning },
      { title: "Final Capstone Project", icon: Trophy },
    ],
    outcomes: [
      "Run a full penetration test from reconnaissance through reporting",
      "Identify and exploit real vulnerabilities across networks and web applications",
      "Operate offensively against Active Directory environments like a red teamer",
      "Analyze malware samples safely in an isolated lab environment",
    ],
  },
  "soc-analyst": {
    slug: "soc-analyst",
    topics: [
      { title: "SIEM Fundamentals", icon: Activity },
      { title: "Splunk", icon: BrainCircuit },
      { title: "Microsoft Sentinel", icon: Cloud },
      { title: "IBM QRadar", icon: Radar },
      { title: "Incident Response", icon: Siren },
      { title: "Threat Hunting", icon: Target },
      { title: "MITRE ATT&CK", icon: Map },
      { title: "Detection Engineering", icon: Cog },
      { title: "Log Analysis", icon: FileSearch },
      { title: "Digital Forensics", icon: Fingerprint },
      { title: "SOC Operations", icon: Shield },
    ],
    outcomes: [
      "Triage and respond to real security incidents under time pressure",
      "Build detection rules mapped to the MITRE ATT&CK framework",
      "Operate industry-standard SIEM platforms used in enterprise SOCs",
      "Conduct log analysis and forensic investigations after a breach",
    ],
  },
  "ai-security-engineering": {
    slug: "ai-security-engineering",
    topics: [
      { title: "Secure AI Systems", icon: Lock },
      { title: "LLM Security", icon: Bot },
      { title: "Prompt Injection", icon: MessageSquareWarning },
      { title: "Model Poisoning", icon: Syringe },
      { title: "Adversarial AI", icon: Skull },
      { title: "AI Governance", icon: Scale },
      { title: "MLOps Security", icon: Cog },
      { title: "Cloud AI", icon: Cloud },
      { title: "Secure APIs", icon: ShieldCheck },
      { title: "AI Risk Assessment", icon: ClipboardList },
      { title: "AI Compliance", icon: FileCheck2 },
    ],
    outcomes: [
      "Identify and mitigate prompt injection and jailbreak attacks against LLMs",
      "Secure the MLOps pipeline from training data to production deployment",
      "Assess AI systems for governance, compliance, and risk exposure",
      "Design secure APIs and cloud architecture for production AI systems",
    ],
  },
};
