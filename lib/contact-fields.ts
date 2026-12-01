// Shared by the form (browser) and the email handler (server).
export const NEEDS = ["Website", "App", "Business software", "AI system", "Marketing and SEO"] as const;
export const LIMITS = { name: 100, email: 200, budget: 100, message: 3000, minMessage: 10 } as const;
