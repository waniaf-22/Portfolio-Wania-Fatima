/**
 * Short quotes from teammates, professors or clients about your TECH work.
 * Only add real quotes from real people (ask them first!).
 * The quotes wall stays hidden until this list has at least one entry.
 *
 * Example:
 *   {
 *     text: "Wania rebuilt our API layer in a week and it never went down during the demo.",
 *     name: "Ali Khan",
 *     role: "Teammate, SwiftBus",
 *     link: "https://www.linkedin.com/in/…",   // optional, where the quote can be verified
 *   },
 */
export type Quote = { text: string; name: string; role?: string; link?: string };

export const quotes: Quote[] = [];
