-- Sample data for local development / demos.
--
-- Only catalog/reference data is seeded here (courses, offerings, resources,
-- articles, webinars, achievements, announcements, compliance docs, site
-- settings). Tables like enrollments, certificates, notifications, invoices,
-- etc. reference `profiles(id)`, which in turn references `auth.users(id)` —
-- those rows only exist once real accounts are created through Supabase
-- Auth (sign-up or the admin panel), so they can't be meaningfully seeded
-- ahead of time. Once you have a few real accounts, add rows for those
-- tables by hand or from the admin panel.

insert into public.courses (slug, title, tagline, description, duration, level, certificate_name) values
  (
    'ethical-hacking',
    'Ethical Hacking',
    'Offensive Security & Penetration Testing',
    'Master the full attack lifecycle — from reconnaissance to exploitation and reporting — in hands-on virtual labs modeled on real enterprise networks.',
    '6 Months',
    'Beginner → Advanced',
    'CyberDefend Certified Ethical Hacker'
  ),
  (
    'soc-analyst',
    'SOC Analyst',
    'Detection, Response & Threat Hunting',
    'Learn to defend live networks using industry-standard SIEM platforms, threat intelligence, and the MITRE ATT&CK framework in a simulated 24/7 SOC.',
    '5 Months',
    'Beginner → Intermediate',
    'CyberDefend Certified SOC Analyst'
  ),
  (
    'ai-security-engineering',
    'AI Security Engineering',
    'Securing the Next Generation of AI Systems',
    'Go beyond traditional cybersecurity into AI governance, LLM security, adversarial machine learning, and secure MLOps for cloud-native AI systems.',
    '6 Months',
    'Intermediate → Advanced',
    'CyberDefend Certified AI Security Engineer (CAISE)'
  );

insert into public.course_offerings (course_id, semester, credits, capacity, status, starts_on, ends_on)
select id, '2026 Fall', 12, 60, 'open', date '2026-09-07', date '2027-02-27'
from public.courses;

insert into public.compliance_documents (title, category, file_url, version) values
  ('Student Code of Conduct', 'student_agreement', '/documents/student-code-of-conduct.pdf', '1.0'),
  ('Academic Regulations', 'academic_regulation', '/documents/academic-regulations.pdf', '1.0'),
  ('Cyber Ethics & Responsible Disclosure Policy', 'cyber_ethics', '/documents/cyber-ethics-policy.pdf', '1.0'),
  ('Data Privacy Policy', 'policy', '/documents/data-privacy-policy.pdf', '1.0');

insert into public.resources (course_id, title, type, url, category)
select id, 'Networking & Linux Fundamentals Notes', 'note', '/resources/networking-linux-notes.pdf', 'Foundations'
from public.courses where slug = 'ethical-hacking';

insert into public.resources (course_id, title, type, url, category)
select id, 'Kali Linux Toolkit Walkthrough', 'video', '/resources/kali-toolkit-walkthrough', 'Tools'
from public.courses where slug = 'ethical-hacking';

insert into public.resources (course_id, title, type, url, category)
select id, 'MITRE ATT&CK Navigator Guide', 'slide', '/resources/mitre-attack-navigator.pdf', 'Threat Intelligence'
from public.courses where slug = 'soc-analyst';

insert into public.resources (course_id, title, type, url, category)
select id, 'LLM Prompt Injection Cheat Sheet', 'download', '/resources/prompt-injection-cheatsheet.pdf', 'AI Security'
from public.courses where slug = 'ai-security-engineering';

insert into public.research_articles (title, author, category, abstract, url, published_at) values
  (
    'Adversarial Prompt Injection in Production LLMs',
    'CyberDefend Research Team',
    'AI Security',
    'A survey of prompt injection techniques observed against production LLM deployments and mitigation strategies.',
    '/research/adversarial-prompt-injection',
    '2026-03-14'
  ),
  (
    'MITRE ATT&CK Coverage Gaps in African SOC Teams',
    'CyberDefend Research Team',
    'Threat Intelligence',
    'An analysis of detection coverage gaps mapped against MITRE ATT&CK across surveyed African security operations centers.',
    '/research/attack-coverage-gaps',
    '2026-01-22'
  );

insert into public.webinars (title, description, host, scheduled_at, registration_deadline, join_url) values
  (
    'Breaking Into Cybersecurity: Career Paths in 2026',
    'A live panel on how to break into ethical hacking, SOC analysis, and AI security roles.',
    'Abdulhakeem Umar',
    now() + interval '14 days',
    now() + interval '12 days',
    '/webinars/career-paths-2026'
  ),
  (
    'Live Threat Hunting with Microsoft Sentinel',
    'A hands-on walkthrough of threat hunting queries in Microsoft Sentinel.',
    'CyberDefend SOC Faculty',
    now() + interval '21 days',
    now() + interval '19 days',
    '/webinars/threat-hunting-sentinel'
  );

insert into public.achievements (title, description, icon, points) values
  ('First Lab Completed', 'Completed your first virtual lab.', 'FlaskConical', 50),
  ('Perfect Attendance — Month 1', 'Attended every live class in your first month.', 'CalendarCheck', 75),
  ('Competency Exam Passed', 'Passed a competency exam on the first attempt.', 'Award', 150),
  ('Capstone Completed', 'Successfully completed a program capstone project.', 'Trophy', 300);

insert into public.announcements (title, body, audience) values
  (
    'Welcome to CyberDefend Africa Academy',
    'Enrollment for the 2026 Fall cohort is now open across all three programs.',
    'all'
  );

insert into public.site_settings (key, value) values
  ('site_name', '"CyberDefend Africa Academy"'),
  ('maintenance_mode', 'false'),
  ('support_email', '"contact@cyberdefendafrica.academy"');
