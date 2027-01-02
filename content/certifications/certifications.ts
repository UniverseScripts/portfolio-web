import { CertificationSchema } from "../types";

// What a credential is comes from `kind` (rendered as words), never from a colour.

export const certifications = [
  {
    id: "aws-cloud-quest-generative-ai-architect",
    title: "AWS Cloud Quest: Generative AI Architect",
    authority: "AWS Training & Certification",
    date: "2026-12-09",
    kind: "completion",
    verificationUrl: "https://www.credly.com/badges/34e21f75-79a5-48a4-a4be-1d49fec8d763/public_url"
  },
  {
    id: "aws-cloud-quest-generative-ai-practitioner",
    title: "AWS Cloud Quest: Generative AI Practitioner",
    authority: "AWS Training & Certification",
    date: "2026-10-28",
    kind: "completion",
    verificationUrl: "https://www.credly.com/badges/bbf31895-fcdf-446f-98f0-1eb989f75ae4/public_url"
  },
  {
    id: "flyrank-backend-ai-engineering",
    title: "Backend AI Engineering",
    authority: "FlyRank AI Internship Program",
    date: "2026-09-16",
    kind: "programme",
    note: "Internship programme, 1 Jul – 16 Sep 2026 (July 2026 cohort). Certificate ID FR-D11-62286-4A975.",
    verificationUrl: "https://internship.flyrank.ai/verify?id=FR-D11-62286-4A975&first_name=Yoshio"
  },
  {
    id: "flyrank-ai-fluency",
    title: "AI Fluency",
    authority: "FlyRank AI Internship Program",
    date: "2026-09-16",
    kind: "programme",
    note: "Internship programme, 1 Jul – 16 Sep 2026 (July 2026 cohort). Certificate ID FR-D11-15C28-A543D.",
    verificationUrl: "https://internship.flyrank.ai/verify?id=FR-D11-15C28-A543D&first_name=Yoshio"
  },
  {
    id: "vercel-nextjs-approuter",
    title: "Next.js App Router Fundamentals",
    authority: "Vercel",
    date: "2026-02-20",
    kind: "completion"
  },
  {
    id: "deeplearning-ai-genai-llm",
    title: "Generative AI with Large Language Models",
    authority: "DeepLearning.AI & AWS — via Coursera",
    date: "2026-01-02",
    kind: "completion",
    verificationUrl: "https://coursera.org/verify/YADAK43947Y7"
  },
  {
    id: "gdgoc-national-hackathon-2026",
    title: "Top 30 Finalist Award",
    authority: "GDGoC National Hackathon 2026 (Hanoi)",
    date: "2026-05-20",
    kind: "placement",
    note: "Team Hackaphobia. The nationwide programme — a separate event from the GDGoC DevCamp at HCMUT that produced Vora."
  },
  {
    id: "aws-cloud-practitioner",
    title: "AWS Cloud Practitioner Essentials",
    authority: "Amazon Web Services (AWS)",
    date: "2025-12-03",
    kind: "foundational",
    note: "A foundational certificate, not cloud experience."
  },
  {
    id: "cs50x",
    title: "CS50x: CS50's Introduction to Computer Science",
    authority: "HarvardX via edX",
    date: "2025-12-01",
    kind: "completion",
    verificationUrl: "https://courses.edx.org/certificates/42aa9bdf21cb4bb6b6c2cd2ea7b82978"
  },
  {
    id: "uts-dean-list-2026",
    title: "Dean's List 2026",
    authority: "University of Technology Sydney",
    date: "2026-07-09",
    kind: "honour"
  },
  {
    id: "nvidia-ai-open-hackathon",
    title: "Certificate of Attendance",
    authority: "Vietnam AI Open Hackathon (NVIDIA / OpenACC)",
    date: "2026-06-09",
    kind: "attendance",
    note: "Selected as one of 10 teams from ~100 registrants to compete."
  }
] satisfies readonly CertificationSchema[];

export const verifiedCertifications = Object.fromEntries(certifications.map(cert => [cert.id, cert]))
