/**
 * Certificates & tech wins: hackathons, contests, certifications, scholarships, dean's list…
 * The section stays hidden while this list is empty. Newest first.
 *
 * Fields: title (required), org, year, note (one line), link (certificate / verify page), icon (Font Awesome class).
 * Certificate files live in public/certificates/ and are linked as "/certificates/<file>".
 */
export type Win = { title: string; org?: string; year?: string; note?: string; link?: string; icon?: string };

export const wins: Win[] = [
  {
    title: "3rd Place — AI-Mustaqbil Hackathon",
    org: "NASTP Karachi",
    note: "Built Waasta AI: an emergency SOS app with LLM intent classification and live hospital routing.",
    link: "https://waasta.vercel.app/",
    icon: "fa-solid fa-trophy",
  },
  {
    title: "AI Agents Bootcamp",
    org: "AI Season",
    year: "2026",
    note: "Prompt engineering, RAG, LangChain, LangGraph, MCP, A2A communication & conversational AI. ID AIS-B1-0085.",
    link: "/certificates/ai-season-ai-agents-bootcamp.webp",
    icon: "fa-solid fa-robot",
  },
  {
    title: "Freelancing",
    org: "DigiSkills Training Program",
    year: "2021",
    note: "Batch 10 (Jun–Sep 2021). Verify at digiskills.pk/verify — ID ZNFJ222PQ.",
    link: "/certificates/digiskills-freelancing.pdf",
    icon: "fa-solid fa-laptop-code",
  },
];
