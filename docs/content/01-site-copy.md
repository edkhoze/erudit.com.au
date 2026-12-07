# Site copy (agreed 2026-12-07)

The approved words for every section. **The source of truth is `src/content/site.ts`**: the website
and the game both read it, so a change there updates both. Tests check that both show every
sentence (`tests/game/content.test.tsx`, `e2e/content.spec.ts`). This page records what was agreed
and why; if the two ever differ, the code wins.
Australian spelling throughout ("specialise", "optimisation"). The site speaks as "we".

## 1. Who we are (Erudit HQ)

Erudit is a boutique Australian IT consultancy with a global mindset. Don't let the word
"consultancy" fool you: we do the work ourselves, and we're focused on tangible results for our
clients, delivered on time and on budget.

We specialise in websites for small businesses and large corporates, digital experience platforms
(Sitecore and Optimizely), cloud (Azure and AWS), architecture, solution and cybersecurity reviews,
and AI-enabled development and testing using custom LLM workflows and AI agents that run in your
own environment.

## 2. What makes us different (The Workshop)

- Experience with some of the world's biggest businesses and busiest websites
- A hands-on, no-nonsense approach to delivery
- Deep expertise in good old-fashioned computer science, solution design and system architecture
- AI-enabled delivery that keeps our solutions cost-effective

## 3. Services (The Market, one stall each)

| Stall | Text |
|---|---|
| Websites | Website design, development and testing, for small and medium businesses and large corporates. |
| Cloud & DXP | Solution design and development on the leading cloud platforms (Azure and AWS) and some of the best DXPs and CMSs available (Sitecore and Optimizely). |
| Architecture reviews | Reviews of existing and target-state architectures, with a focus on quality attributes and non-functional requirements such as performance and security. |
| Performance & security | Hands-on assessments of how your solution performs and how well it stands up to cybersecurity threats in the age of AI. |

## 4. Blog (The Newsstand)

Notes from our work: what we're building, testing and learning.

## 5. Contact (The Phone Box)

Tell us about your project.

- Email: hello@erudit.com.au
- Message form: coming later (a simple form on the website, a pop-up in the game).

## Decisions behind the wording

- "Strictly on time and on budget" was softened to "delivered on time and on budget", so it reads
  as a commitment, not a guarantee (Australian Consumer Law and expectations).
- "The world's biggest businesses" became "some of the world's biggest…". Naming clients or
  sectors would make it stronger, if NDAs allow.
- "Local agents" became "AI agents that run in your own environment", which says why it matters.
- Architecture reviews (design on paper) and performance & security assessments (testing the
  running system) are kept apart on purpose.
- Dropped from the old site: .NET as a separate service, digital consulting. Call booking is
  dropped for now.
- Blog title changed from "My Thoughts on…" to "Thoughts on…" to match the "we" voice; its date was
  corrected to 2025-11-27.

## Other copy in `site.ts`

- Header labels: Who we are, Why us, Services, Blog, Contact.
- Tour links on each section page: "Next stop", "See it in the game", "Back to the start"; in the
  game: "Open this page on the website".
- Search descriptions for the section pages are built from the agreed copy (first paragraph,
  first two points, the service names, the blog intro, the contact line), not new wording.

## Still open

- The hello@erudit.com.au alias in Zoho must exist before launch.
- The contact form and the email-sending service behind it.
- A short privacy note next to the form.
