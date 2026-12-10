# Meta4 website

Static marketing site for Meta4 (Metafour), a Toronto-based data management, governance and AI-readiness consulting firm. Plain HTML + one CSS file, no build step. Deployable as-is to GitHub Pages or Vercel.

Repo: github.com/afillioapp/Metafour · Domain: www.metafouragency.com

## Goal

Support Meta4's application to become a Digital Adoption Consultant (DAC) in the Ontario Centre of Innovation (OCI) Digital Competence Centre (DCC). Reviewers check that a DAC is:
- based in Ontario
- vendor-neutral, not a technology vendor or reseller, and discloses conflicts of interest (commissions, referral fees, equity)
- able to deliver every DMAP element: current state + SWOT, 3+ technology options, vendor fit, roadmap with costs, capacity/change management, ROI

Source: OCI "DAC and DMAP Requirements", April 2026.

## Structure

| File | Content |
|---|---|
| index.html | Home: positioning, Toronto, "Book an introductory call" |
| services.html | 7 services with deliverables + digital adoption plans |
| sectors.html | Banking, retail, construction, manufacturing, government |
| about.html | Purpose, mission, values, vision + technology ecosystems |
| contact.html | Inquiry form, email, Toronto |
| privacy.html | Privacy notice for the contact form |
| 404.html | Not found |
| styles.css | All styling |
| form.js | Turns the contact form into a pre-filled email (no server) |

Header and footer markup is repeated in every page: change all pages together.
Navigation: Services · Sectors · About · Contact. The current page link gets `aria-current="page"` (shown struck through, as on the old site).

Copy source: `../Content/M4 new website content.pdf`. Keep wording from it; edit for length only.

## Design

Minimal, like ollama.com: white, one narrow centred column, generous spacing, grey secondary text, system/Inter font. From the old metafouragency.com keep: the M4 logo, square black buttons with a dot, struck-through current nav link, one dark section per page at most. No stock photos, no carousels, no animation beyond hover.

## Publication restrictions (must follow)

1. Do not invent credentials, certifications, clients, case studies, testimonials, partnerships, team members, years in business, statistics or results. Add them only when the owner supplies them. The Team section on about.html holds owner-approved `[bracketed]` placeholders: replace them with real details, never with made-up ones.
2. Technology names (Microsoft, Oracle, QuickBooks, Zoho, SAP, OpenAI) appear as plain text under "Technology ecosystems", never as logos and never labelled "Partners". Partnerships or referral arrangements would also conflict with OCI's vendor-neutrality rule.
3. Do not claim to be an OCI-approved, OCI-listed or government-endorsed consultant, and do not use OCI or Government of Ontario logos. Describing plans that follow the DMAP structure is fine.
4. Address: Toronto, Ontario only. No street address unless supplied; no non-Ontario offices.
5. Contact: info@metafouragency.com (confirmed by owner). No phone number unless supplied.
6. No tracking or analytics scripts without a matching update to privacy.html.
7. Meet WCAG 2.1 AA: labelled form fields, visible focus, 4.5:1 text contrast, semantic headings.

## Open items for the owner

- Decide whether a booking link (e.g. Calendly) should replace the form.
- Fill the Team placeholders on about.html (#team) with real bios and credentials (OCI values degrees, MBA/CPA, SME digital-adoption experience).
- Choose hosting and point the domain.
