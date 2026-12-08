# Bonnet Agrisolutions Limited

A responsive storefront preview for Bonnet Agrisolutions Limited, focused on agricultural, breeding, veterinary and dairy farm supplies in Kenya.

## Develop locally

The storefront is written in TypeScript and served as a static site. Install the pinned development tools and compile the browser script:

```sh
npm ci
npm run build
```

Then open `index.html` or serve the project directory with a local web server. The checked-in `app.js` is the compiled browser build, so the storefront still works without a build step after cloning.

## Current storefront features

- Responsive homepage, category browsing and product catalogue
- Search, category filters and alphabetical sorting
- Persistent enquiry basket with quantity controls
- Contact form preview with clear notice that enquiries are not transmitted
- Quote-first product cards; no invented product prices or checkout claims

## Before launch

- Replace illustrative catalogue entries and imagery with approved products and business assets.
- Add verified phone and WhatsApp details, company information, delivery coverage, policies and product data.
- Connect the enquiry form and basket to a business email, CRM or backend.
- Configure real prices, inventory, checkout and payment only after the business supplies the required information.

Product photography is currently loaded from Unsplash. Replace it with business-approved, optimized images for production.

## TypeScript source

- `src/catalog.ts` contains the typed product catalogue and shared helpers.
- `src/app.ts` contains typed storefront interactions.
- `catalog.js` and `app.js` are generated browser scripts; rebuild them with `npm run build`.

## Collaboration

Use the shared workflow in [COLLABORATION.md](COLLABORATION.md) when Grok, Lovable, Claude, Gemini, or another contributor proposes changes. Keep contributions in this repository and review the complete shopping journey before integrating them.

