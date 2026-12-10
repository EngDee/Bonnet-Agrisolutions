# Bonnet Agrisolutions Limited

A responsive storefront preview for Bonnet Agrisolutions Limited, focused on agricultural, breeding, veterinary and dairy farm supplies in Kenya.

## Develop locally

The storefront is written in TypeScript and served as a static site. Install the pinned development tools and compile the browser script:

```sh
npm ci
npm run build
```

Then start the local server and open the address it prints:

```sh
npm run dev
```

Serving over one local origin keeps the multi-page preview and browser file storage working. The checked-in JavaScript files are the compiled browser build.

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

## Local CMS preview

Open `sign-in.html` and choose the buyer, seller or admin preview role. The local workspaces let you:

- Edit homepage and delivery copy, and create or update catalogue listings as an admin.
- Add and manage seller product listings with image uploads.
- Update a buyer profile and add local enquiry attachments.

This preview stores text in browser local storage and files in IndexedDB on the current device and browser. Role selection is simulated and is not authentication or access control. Do not put real passwords, private customer information or confidential files into the local preview. Connect the application to Lovable with server-enforced roles and shared storage before production use.

## Collaboration

Use the shared workflow in [COLLABORATION.md](COLLABORATION.md) when Grok, Lovable, Claude, Gemini, or another contributor proposes changes. Keep contributions in this repository and review the complete shopping journey before integrating them.

