# Handover notes

## Still needed from the firm

These are left off the site until the firm confirms them. Fill them in `src/contact.json`, run `python3 build.py`, and push. Buttons for calling, WhatsApp and email then appear by themselves.

1. **Phone number**, and a WhatsApp number if there is one.
2. **Email address** for enquiries.
3. **ISI licence number (CM/L)**, if the extinguishers carry the ISI mark. Do not claim the mark without it.
4. **Fire ratings** (such as 2A or 21B) for each size.
5. **Foam cartridge size**, and a check of every figure on the product pages.
6. **Real photographs** of the works and the people, if they would like them shown.
7. The firm's agreement to the wording on the About page.

## Please check with the firm

- **Reach and running time** for each size (product pages and data sheets). Where the listing gave none, the figures are typical ones for that size.
- **Planner counts** follow IS 2190: one extinguisher for every 300 m² of light risk or 100 m² of high risk, two on each floor at least, and a longest walk of 20 m (15 m for high risk).
- **Service dates** follow IS 2190: refill, pressure test and retirement by type.
- **Smallest order of 5 pieces** is shown to anyone asking to buy for resale.
- **Fire advice** on the guide and practise pages is general. A fire officer should read it once before it is promoted.

## What can be printed

Each product page has a one-page data sheet. The planner, the wall notice, the service tags, the fire drill record and the enquiry also print on clean A4, or save as PDF from the print window.

## Where the present facts come from

Address, GSTIN, founding year, sizes, minimum order and delivery time come from the firm's public TradeIndia listing. Product details come from that listing and from the printed labels in its photographs.

## Changing things

- Product sizes and details: `src/products.json`
- Words on a page: `src/pages/`
- Hindi: `src/hi/` (the English phrase on the left, Hindi on the right)

## Moving to the firm's own domain

Change `URL` near the top of `build.py`, the addresses in `src/base.html`, add a `CNAME` file in `Website/` with the domain name, and point the domain at GitHub Pages.
