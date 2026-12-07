# Open questions for the redesign

## Answers so far (2026-12-04)

- **Q1:** present Erudit as a **company** ("we"). It's mostly Ed, with others hired per project.
- **Q2:** target services and ideal client are **not decided yet**. Come back to it.
- **Q4/Q8:** offer **all three**: email, book a call, contact form. Default address
  **hello@erudit.com.au**. An email-sending service is needed.
- **Q10/Q11:** the ETF tool has been removed.
- **Q18:** work on **feature branches** with Vercel previews and PRs. Never push straight to `main`.
- Design direction: a game-like site (see `../design/01-game-concept.md`).

**Update 2026-12-07:**

- **Q2 answered:** services are websites (SMEs and corporates), Cloud & DXP (Azure, AWS,
  Sitecore, Optimizely), architecture reviews, and performance & security assessments, plus
  AI-enabled delivery. Full copy: `../content/01-site-copy.md`.
- **Q4/Q8 changed:** email **eljefe@erudit.com.au** (Zoho mailbox, replaces hello@) plus a contact
  form through FormWit, on the website and in the game. Call booking dropped for now.
- **Q6:** one post so far; more will be added over time. The blog intro avoids promising a schedule.
- Regular website redesign: three options on a design canvas, see `../design/02-website-options.md`.

Answer inline (or just tell me in chat). **Bold** = blocks work; the rest can default.

## A. Business & positioning
1. **Who is Erudit today?** A solo consultancy (you) or you plus associates/partners? Should the site
   say "I" or "we", and should it put you front and centre (name, photo, bio, LinkedIn)?
2. **What do you want to sell over the next 12–24 months?** The current list is Sitecore, .NET,
   Azure and digital marketing. Is the focus shifting (e.g. toward AI/agentic development, Sitecore
   XM Cloud migrations, fractional CTO/architect work, fixing stuck projects)? Which service brings in the most money, and which do you want more of?
3. **Who is the ideal client?** Enterprise marketing or IT teams, agencies needing a Sitecore
   specialist subcontractor, SMEs, government? Australia only or global?
4. **What do you want a visitor to do?** Email, book a call (Cal.com/Calendly), fill in a form,
   download something, or hire you via an agency? How many leads a month would make this a success?
5. Proof you can show: client logos (with permission), case studies, testimonials,
   certifications (Sitecore MVP or certifications, Microsoft/Azure), years of experience, notable projects?

## B. Content
6. Will you write blog posts regularly? Topics, how often, and do you want help drafting them?
7. Pages you expect: Home, Services (one page per service?), About, Case studies, Blog,
   Contact, Tools/Labs, Privacy. Anything else?
8. **Contact email:** should the site use an @erudit.com.au address (Zoho is set up) in place of
   `jobs@edkhoze.com`? Which address?
9. Should the site show business details (ABN, Sydney/Melbourne/etc. location, phone)?

## C. ETF Sectors tool
10. ~~What should happen to `/tools/etfsectors`?~~ **Answered:** remove it (done 2026-12-03).
11. ~~Fix the security problems?~~ No longer applies now the tool is gone.

## D. Brand & design (you said you'll share your direction, so only practical points here)
12. Are you keeping the **name "Erudit"** and the current logo, or is a new logo or wordmark in scope?
13. Any **reference sites** you like, or dislike?
14. Light, dark, or both with a toggle?
15. Do you have real photography (headshot, workspace), or should we use illustration or type-led design with no stock imagery?

## E. Platform & ops
16. Stay on **Next.js + Vercel**? And will you move to **Vercel Pro**, since Hobby is
    non-commercial only?
17. How do you want to edit content: Markdown in the repo (current), MDX, or a headless CMS?
    Given your Sitecore background, a CMS such as Sitecore XM Cloud, Sanity or Payload could also
    serve as a showcase.
18. **Workflow:** may I work on a branch with Vercel preview deployments and open PRs, so `main`
    (production) changes only when you merge?
19. Analytics/consent: are Vercel Analytics enough, or do you want GA4/PostHog (you have a
    PostHog connector)? Any cookie-banner requirement?
20. Launch deadline, if any?
