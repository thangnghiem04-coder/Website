# Roadmap
- [x] Tailor the full experience as Timothy Nghiem's personal portfolio website.
- [x] Build the approved editorial single-page design and interactions.
- [x] Verify desktop and mobile presentation and all external links.
- [x] Update map color coding, capability accordions, and contact banner.
- [x] Verify the new interactions and responsive presentation.
- [x] Replace the About map and update Timothy's international background.
- [x] Add university marks and the Bachelor’s Thesis feature.
- [x] Update opening language and enlarge capability symbols.
- [x] Verify the refreshed content on desktop and mobile.
- [x] Remove both university logos from Academic Rigor.
- [x] Add “Business portfolio” to the header.
- [x] Replace the About map with the newly supplied map.
- [x] Remove the Strategic & Military Doctrine capability card.
- [x] Add a construction animation and emphasize “Currently under development” in section 5.
- [x] Verify the updated desktop and mobile presentation.
- [x] Add the Skills & Work Experience section with Greenmore intro, map, and tool accordions.
- [x] Replace the perspective construction animation with a working excavator.

## Job & networking upgrade (done)
- At-a-glance strip + languages line
- CV download in hero and contact
- Greenmore + Finland research roles as formal experience entries
- "What I am looking for" in contact
- Perspective/blog section scaled down
- Sharpened page title and description (no og:image; hosting supplies preview)
- [x] Add "Personal AI & Tech Projects" subsection between experience and tools
- [x] Add a header language menu with full English, Spanish, French, and Chinese translations
- [x] Refine the Chinese portfolio wording using the supplied translation
- [x] Refine the French portfolio wording using the supplied translation
- [x] Refine the Spanish portfolio wording using the supplied translation

## 2026-09-23
- [x] Section 5 (Skills & Experience) translated to Spanish and Chinese using user-supplied wording: 33 Spanish + 45 Chinese dictionary entries updated in src/lib/portfolio-translations.ts (role titles/bullets, AI projects, all 6 tool rows incl. notes). Verified es + zh at 1280px, build OK.
- [x] Section 5 translated to French using user-supplied wording: 47 French dictionary entries updated in src/lib/portfolio-translations.ts (role titles/bullets, AI projects, tools section incl. subtitles). Verified fr at 1280px and 390px (lang=fr, no overflow, no console errors), build OK. Note: corrected user's 'feutres de calcul' typo to 'feuilles de calcul'.

## 2026-10-05
- [x] Status line in the at-a-glance strip updated to "Based in Vietnam • Open to global remote, hybrid, or on-site roles" (user-supplied ES/FR/ZH wording), verified in all four languages.
- [x] Added phone number +84 039 853 6417 to the contact section link list (beside the existing +358 number).

## 2026-10-13
- [x] Hero eyebrow label "Finance · Governance · Economics" changed to "Analyst · Governance · Economics" with user-supplied ES/FR/ZH wording (Analista / Analyste / 分析师); dictionary keys renamed in src/lib/portfolio-translations.ts so all four languages match the new source text. Verified at 1280px in en/es/fr/zh, build OK.
- [x] CV Drive link updated to file 1IJQkYcHJTz41ZHBT3L8vzLLXrFzwiMGU (hero + Contact buttons); verified the old link is gone in all four languages.
- 2026-10-14: Added "Personal research" subsection in Selected Work with divider, Oil Price Shock box (3 bullets, all four languages), and Drive folder link.
- 2026-11-04: Added "Business Analytics & Strategic Advisory Reports" box above Personal research (user-supplied ES/FR/ZH wording) with Drive folder link; verified in all four languages at 1280px.
- [x] Add the military supply-chain dossier to Section 6, copy the supplied standalone article unchanged, and add its language-choice page; verified English/Vietnamese selection, return navigation, and mobile layout.

## 2026-11-10 — Visual upgrade (sections 01–05; header, section 06 and footer untouched)
- [x] Fix build breakers in src/routes/index.tsx: duplicate `AboutMap` declaration, missing `travelMapImg` import, undefined `researchPoints`.
- [x] About map rebuilt from Natural Earth boundaries in the portfolio palette (src/components/AboutMap.tsx) with legend.
- [x] Oil price research card: three stat tiles with sparklines above the existing bullets.
- [x] Experience shown as a timeline; small monospace font (`font-meta`, IBM Plex Mono) for numbers and dates.
- [x] "Now" line under the profile strip linking to Perspective; left section index (`SectionRail`, 1500px and up); scroll-linked reveal (`reveal-scroll`, CSS only).
- [x] ES/FR/ZH entries added for all new strings in src/lib/portfolio-translations.ts.

## 2026-12-02
- [x] Added the financial data pipeline (SEC EDGAR, Python, Google BigQuery, Power BI) to "Personal AI & tech projects", linked to its Drive folder.
- [x] Redesigned the AI & tech projects block (src/components/TechProjects.tsx): a dark panel with an interactive raw / staging / mart walkthrough of one real quarter (Apple, fiscal 2017), a cross-check bar (Nvidia, four quarters = TTM revenue) and flow diagrams for the two existing systems. Reduced-motion and keyboard (arrow keys on the layer tabs) supported.
- [x] Added "SQL & Google BigQuery" to Tools & systems and BigQuery to the Core tools line; ES/FR/ZH translations added for all new text.

