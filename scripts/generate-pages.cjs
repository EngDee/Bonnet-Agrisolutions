const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const routes = {
  'shop': ['Shop agricultural supplies', 'Browse breeding, veterinary, genetics and dairy farm solutions.'],
  'solutions': ['Farm solutions', 'Explore practical solutions for every stage of your farm journey.'],
  'ai-breeding': ['AI & breeding equipment', 'Browse artificial insemination equipment, storage tanks and accessories.'],
  'genetics-semen': ['Genetics & semen', 'Explore conventional and sexed semen options for your breeding plans.'],
  'veterinary-supplies': ['Veterinary supplies', 'Find practical veterinary tools and animal health supplies.'],
  'dairy-solutions': ['Dairy farm solutions', 'Explore udder care, hygiene and dairy farm management supplies.'],
  'product': ['Product details', 'Product information and enquiry options from Bonnet Agrisolutions Limited.'],
  'about': ['About Bonnet Agrisolutions', 'Learn about Bonnet Agrisolutions Limited and its farm-first approach.'],
  'delivery': ['Delivery information', 'Ask our team about delivery options for your farm.'],
  'contact': ['Contact our team', 'Send a product or farm solutions enquiry to Bonnet Agrisolutions Limited.'],
  'support': ['Product support', 'Get help choosing and using the right farm supplies.'],
  'search': ['Search the farm shop', 'Search products by name, category or description.'],
  'cart': ['Your enquiry basket', 'Review your selected products before preparing an enquiry.'],
  'enquiry': ['Prepare your enquiry', 'Share your product shortlist with the Bonnet Agrisolutions team.'],
  'sign-in': ['Sign in to your workspace', 'Choose a local preview role to explore buyer, seller or admin tools.'],
  'buyer-dashboard': ['Buyer workspace', 'Manage your local buyer profile, enquiries and attachments.'],
  'seller-dashboard': ['Seller workspace', 'Manage your local product listings and product images.'],
  'admin-cms': ['Admin content manager', 'Manage local storefront copy, products and category content.'],
  'seller-apply': ['Become a seller', 'Request seller access to manage your product listings.']
};

for (const [page, [title, description]] of Object.entries(routes)) {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#123f2a" />
    <meta name="description" content="${description}" />
    <title>${title} | Bonnet Agrisolutions Limited</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css" />
    <link rel="stylesheet" href="search.css" />
    <link rel="stylesheet" href="pages.css" />
    <script src="catalog.js" defer></script>
    <script src="cms.js" defer></script>
    <script src="pages.js" defer></script>
    <script src="app.js" defer></script>
  </head>
  <body data-page="${page}">
    <div id="page-root" aria-live="polite" aria-busy="true"></div>
  </body>
</html>
`;
  fs.writeFileSync(path.join(root, `${page}.html`), html);
}

console.log(`Generated ${Object.keys(routes).length} dedicated storefront pages.`);

