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
| site.js | Lenis smooth scroll (all pages) + WebGL dot field behind the home hero; both off with reduced motion |
| vendor/lenis.min.js | Lenis 1.3.30 (MIT), self-hosted |
| img/ | Photos (WebP), see Photos below |

Header and footer markup is repeated in every page: change all pages together.
Navigation: Home · Services · Sectors · About · Contact. The current page link gets `aria-current="page"` (other links grey; current link black and bold, no background).

Copy source: `../Content/M4 new website content.pdf`. Keep wording from it; edit for length only.

## Design

Owner's design rules (2026-12-10):
- Colours: only white #fff, black #000, #7acdc7 (teal) and #f7f8f4 (off-white), in an 80/15/5 split: white + #f7f8f4 about 80% (page and band backgrounds), black about 15% (text, buttons, one dark section, footer), teal about 5% (accents only). Teal is 1.8:1 on white: use it for decoration on light backgrounds (button dots, hero circle and dot field, hover rules, link underlines, selection) and as text only on black. Secondary text is black at 64% opacity.
- Fonts: Gill Sans Light (300) for body text, Gill Sans Medium (500) for headings, nav, buttons and labels. System font, not hosted (commercial licence); stack `"Gill Sans Nova", "Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif`. Apple's Gill Sans has no Medium, so Macs/iPhones show Regular for 500.
- Typography: headings, titles, eyebrows, step labels and buttons are 3 words or fewer. Every paragraph, list item and heading runs 2 lines or fewer at desktop width (1440px); shorten copy or split into two short paragraphs, never cut facts OCI relies on (not a vendor, no commissions/referral fees, conflicts disclosed, the six DMAP elements).
Layout (from the original metafouragency.com; measured spec in `../metafouragency-design-audit.md`): 1200px container; h1 48px, h2 34px, h3 24px, dark-section h2 48px, body 18px/1.6; square buttons `15px 40px` with a 6px dot 20px after the label; 2-column service items with a 70px rule on hover; #f7f8f4 CTA band; black footer with column headings. Sections fade in on scroll (CSS only, off with reduced motion). Home hero: teal WebGL dot field on the right, plus a Toronto photo with a teal circle behind it, the round portrait overlapping it and a 70px rule.
Layout patterns inspired by pixydrops.com/infetech/index-3.html (owner's request, 2026-12-10; patterns only, no assets): eyebrows with a 30px teal line; #f7f8f4 home hero with three white fact cards overlapping its bottom edge (teal corner square, outlined 01–03); centred section heads; a bordered 4-column service card grid with inline line icons on a teal-tint circle and hover shadow; a teal strip ("Need an independent view?") straddling the top of the dark section. Skipped from it: stock photos, statistics/counters, testimonials, newsletter, its colours.
Photos (owner chose free-licence photos, 2026-12-10): Unsplash License (free commercial use, no attribution required); credits sit in an HTML comment at the end of each page's main. toronto (hero) Layla FT; towers (home dark section) Andrew Gook; aerial (about) CAYMAN; finance Julian Gentile; retail Clark Street Mercantile; construction Feng Sun; manufacturing Ant Rozetsky; public Filip Mroz. Rules: no identifiable people (they would read as Meta4's team or clients), no readable company names or logos, never Unsplash+ (paid). Shown greyscale (palette stays white/black/teal) with a teal duotone on hover; downloaded via images.unsplash.com with fm=webp and fixed crops.
Motion: hero WebGL dots follow the cursor (trailing lens) and ripple on click; photos zoom out as they scroll into view; cards rise in staggered; a band of service names scrolls (pauses on hover). All off with reduced motion.
Deliberately not copied from the original (broken or against the rules below): strike-through nav indicator (owner asked for bold instead), missing focus states, placeholder-only form labels, missing h1, stock photo, platform logos, demo/Dubai/phone content.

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
- Hero portrait (index.html, `.portrait`): currently the M4 logo as a placeholder. Replace with a real photo of the owner; never a stock photo.
- Social icons from the original hero: add only when real profile URLs are supplied.
