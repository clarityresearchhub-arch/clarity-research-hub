# Clarity Research Hub — Full Frontend Source

Prepared for Umar Hayat · Lodhi Developer.
Source baseline: 9d10d718120d16ad46034701a1e7a51cd60d6954.

## Chalane ka tareeqa
1. ZIP extract karein.
2. Node.js 18 ya newer installed ho.
3. Windows par START_WEBSITE.bat double-click karein, ya terminal mein `npm start` chalayein.
4. http://localhost:3000 kholein. Band karne ke liye Ctrl+C.
Koi npm dependencies install nahi karni. `public/index.html` directly bhi khul sakti hai; reviews storage ke liye local server use karein.

## Included features
- Responsive Home, Services, Portfolio and Reviews pages.
- Approved combined logo, symbol assets and favicon.
- Animated book/chart, orbiting gold ball, pause/play, reduced-motion support.
- Service filters, recommendation selector, FAQs, sample portfolio dialogs.
- Inquiry preview and prefilled WhatsApp project brief.
- Chat help, quick topics, prepared answers, clear chat and WhatsApp handoff.
- Reviews: rating, browser-local persistence, search, filter, sorting and removal.
- All editable HTML, CSS, JS and logo files. No paid builder required.

## Delivery status — read before client launch
This is the complete source of the approved FRONTEND DEMO, not a completed production backend.
- Chat is a prepared-answer guide, NOT live AI. No LLM/API connected.
- Reviews save only in that visitor's localStorage. No public review database or admin moderation.
- Inquiry form previews locally. WhatsApp opens a draft; visitor presses Send in WhatsApp.
- No authentication, admin panel, email backend, payments, database or uploads.
- Portfolio is illustrative. Genuine testimonials have not been supplied.
- Google Fonts requires internet; fallback fonts work without it.
- clarityresearchhub.com registration/DNS is not included or connected.
Keep demo disclosures until real integrations exist.

## Files
public/index.html — homepage
public/services.html — services
public/work.html — illustrative portfolio
public/reviews.html — review demo
public/style.css — layout, responsive styles and animation
public/enhancements.css — chat, WhatsApp, reviews and recommendation styles
public/app.js — homepage interactions
public/pages.js — detail dialogs
public/enhancements.js — chat, WhatsApp, local reviews
public/assets/ — logos
server.mjs — local static server, NOT a backend API

## Editing contacts
WhatsApp: `const contact` in public/enhancements.js (currently 923171872595).
Visible phone/email: HTML files. Current email: zenithdataworks@gmail.com.
Confirm client details before launch.

## Hosting
Upload CONTENTS of public/ to any static hosting document root. Preserve asset paths.
Netlify: included netlify.toml sets public/ as publish folder; alternatively manually deploy public/.
Do not upload credentials or secrets to public/. None are present in this package.

## Production integrations still required
Server-side review storage/moderation and spam protection; secure live AI backend with provider credentials, grounding and usage limits; inquiry delivery with consent; actual policies and approved business details; real authorised testimonials/work samples; domain/HTTPS. AI keys must remain server-side.

## Validation
`npm run check` checks JS syntax. Handover validates internal page/asset links and local server routes. Earlier browser QA checked animation pause/play, inquiry preview, portfolio dialogs, chat replies and local review save/search. Production integrations listed above are not implemented or tested.
