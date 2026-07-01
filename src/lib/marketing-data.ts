import type { LucideIcon } from "lucide-react";
import {
  Terminal,
  ShieldAlert,
  BrainCircuit,
  FlaskConical,
  Users,
  Radio,
  Sparkles,
  BriefcaseBusiness,
  Award,
  FolderGit2,
  Cloud,
  GraduationCap,
  Trophy,
  Globe2,
  BookOpenCheck,
} from "lucide-react";

export type NavLink = {
  label: string;
  href: string;
};

export const navLinks: NavLink[] = [
  { label: "About", href: "#about" },
  { label: "Programs", href: "#programs" },
  { label: "Why Us", href: "#why-us" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export type Program = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  duration: string;
  level: string;
  certificate: string;
  icon: LucideIcon;
  gradient: string;
  topicsPreview: string[];
};

export const programs: Program[] = [
  {
    slug: "ethical-hacking",
    title: "Ethical Hacking",
    tagline: "Offensive Security & Penetration Testing",
    description:
      "Master the full attack lifecycle — from reconnaissance to exploitation and reporting — in hands-on virtual labs modeled on real enterprise networks.",
    duration: "6 Months",
    level: "Beginner → Advanced",
    certificate: "CyberDefend Certified Ethical Hacker",
    icon: Terminal,
    gradient: "from-cyan-500/20 to-blue-600/20",
    topicsPreview: ["Networking & Linux", "Kali Linux", "Web Security & OWASP", "Active Directory & Red Team"],
  },
  {
    slug: "soc-analyst",
    title: "SOC Analyst",
    tagline: "Detection, Response & Threat Hunting",
    description:
      "Learn to defend live networks using industry-standard SIEM platforms, threat intelligence, and the MITRE ATT&CK framework in a simulated 24/7 SOC.",
    duration: "5 Months",
    level: "Beginner → Intermediate",
    certificate: "CyberDefend Certified SOC Analyst",
    icon: ShieldAlert,
    gradient: "from-blue-500/20 to-indigo-600/20",
    topicsPreview: ["Splunk & Microsoft Sentinel", "Incident Response", "MITRE ATT&CK", "Digital Forensics"],
  },
  {
    slug: "ai-security-engineering",
    title: "AI Security Engineering",
    tagline: "Securing the Next Generation of AI Systems",
    description:
      "Go beyond traditional cybersecurity into AI governance, LLM security, adversarial machine learning, and secure MLOps for cloud-native AI systems.",
    duration: "6 Months",
    level: "Intermediate → Advanced",
    certificate: "CyberDefend Certified AI Security Engineer (CAISE)",
    icon: BrainCircuit,
    gradient: "from-violet-500/20 to-cyan-500/20",
    topicsPreview: ["LLM & Prompt Injection Security", "Adversarial AI", "AI Governance & Compliance", "Secure MLOps"],
  },
];

export type Feature = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export const features: Feature[] = [
  {
    title: "Hands-on Labs",
    description: "Practice on realistic virtual infrastructure, not just slides — every module ends in a live lab.",
    icon: FlaskConical,
  },
  {
    title: "Industry Mentors",
    description: "Learn directly from working practitioners in ethical hacking, SOC operations, and AI security.",
    icon: Users,
  },
  {
    title: "Live Classes",
    description: "Weekly live sessions with real-time Q&A, delivered alongside self-paced recorded content.",
    icon: Radio,
  },
  {
    title: "AI-Powered Learning",
    description: "Adaptive learning paths and AI-assisted feedback that meet you at your current skill level.",
    icon: Sparkles,
  },
  {
    title: "Career Support",
    description: "CV reviews, mock interviews, and direct introductions to hiring partners across Africa.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Certification",
    description: "Earn a verifiable, industry-recognized CyberDefend Africa Academy certificate on completion.",
    icon: Award,
  },
  {
    title: "Real Projects",
    description: "Build a portfolio of real-world security projects you can showcase to employers.",
    icon: FolderGit2,
  },
  {
    title: "Virtual Labs",
    description: "24/7 cloud access to Kali Linux, Windows, and Ubuntu lab environments — no local setup required.",
    icon: Cloud,
  },
];

export type Stat = {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
};

export const stats: Stat[] = [
  { label: "Students Trained", value: 2400, suffix: "+", icon: GraduationCap },
  { label: "Graduates", value: 1150, suffix: "+", icon: Trophy },
  { label: "Labs Completed", value: 18500, suffix: "+", icon: FlaskConical },
  { label: "Countries Reached", value: 24, suffix: "+", icon: Globe2 },
  { label: "Courses Offered", value: 12, suffix: "+", icon: BookOpenCheck },
];

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  initials: string;
};

export const testimonials: Testimonial[] = [
  {
    name: "Amaka Chukwu",
    role: "SOC Analyst, Lagos",
    quote:
      "The SOC Analyst track gave me hands-on SIEM experience I couldn't get anywhere else. I was hired within three weeks of graduating.",
    initials: "AC",
  },
  {
    name: "Kwame Boateng",
    role: "Penetration Tester, Accra",
    quote:
      "CyberDefend Africa Academy's labs feel like real client environments. The Ethical Hacking program is the most practical training I've taken.",
    initials: "KB",
  },
  {
    name: "Fatima Bello",
    role: "AI Security Engineer, Abuja",
    quote:
      "AI Security Engineering was exactly what I needed to pivot from data science into securing production ML systems. Incredible mentors.",
    initials: "FB",
  },
  {
    name: "Tendai Moyo",
    role: "Cybersecurity Graduate, Harare",
    quote:
      "The mentorship and career support were as valuable as the technical training. I felt fully prepared walking into interviews.",
    initials: "TM",
  },
];

export type FaqItem = {
  question: string;
  answer: string;
};

export const faqs: FaqItem[] = [
  {
    question: "Do I need prior IT experience to enroll?",
    answer:
      "No. Our Ethical Hacking and SOC Analyst tracks start with foundational networking and Linux modules, so beginners are welcome. AI Security Engineering assumes some prior programming or IT familiarity.",
  },
  {
    question: "Are classes live or self-paced?",
    answer:
      "Both. You get on-demand recorded modules for self-paced learning, plus weekly live classes with instructors for real-time discussion and Q&A.",
  },
  {
    question: "Will I get access to real labs?",
    answer:
      "Yes. Every program includes 24/7 cloud-based virtual labs with Kali Linux, Windows, Ubuntu, and cloud environments so you can practice safely against realistic targets.",
  },
  {
    question: "Is the certificate recognized by employers?",
    answer:
      "Our certifications are designed with input from industry mentors and hiring partners across Africa, and are backed by a portfolio of real projects you complete during training.",
  },
  {
    question: "What is the class format — online or in-person?",
    answer:
      "All programs are delivered online through our Virtual Classroom, with live sessions, recorded content, and cloud labs accessible from anywhere.",
  },
  {
    question: "How do I join the waitlist?",
    answer:
      "Click \"Join Waitlist\" at the top of the page to reserve your spot ahead of enrollment opening — you'll be first to know when seats become available.",
  },
];
