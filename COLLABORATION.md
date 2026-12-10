# AI Collaboration Workflow

Project: **Bonnet Agrisolutions Limited**  
GitHub source of truth: **EngDee/Bonnet-Agrisolutions**  
Default branch: **main**

## Working with multiple assistants

- Work from the latest version of this repository. Do not start from an old downloaded copy when the current branch is available.
- Give each assistant one focused task at a time. Avoid having multiple assistants edit the same files concurrently.
- Keep experiments on a separate branch named for the tool and task, such as `ai/lovable/mobile-shop-layout` or `ai/claude/search-review`.
- Submit changes as a pull request with a short summary, changed files, any decisions or assumptions, and checks performed. Do not overwrite `main` or another contributor's work.
- Share feedback and design proposals as notes or screenshots when that is enough; code changes should still be reviewed in the repository.
- Do not add credentials, customer information, unverified business claims, or confidential data to prompts, branches, or commits.

## Whole-site acceptance checklist

Before integrating a change, check the affected pages and the full customer journey on desktop and mobile:

1. The browser title and visible identity use **Bonnet Agrisolutions Limited**.
2. Navigation, category links, page anchors, and responsive menu work.
3. Product search, category filters, and sorting show the expected results.
4. Customers can add products to the enquiry basket, adjust quantities, remove items, and retain the basket while navigating.
5. Continuing from the basket carries the selected items into the enquiry draft.
6. The enquiry form states clearly that it is a preview and does not send submissions until a real service is connected.
7. Keyboard use, labels, focus states, and readable contrast remain usable.
8. No unverified prices, stock, delivery promises, reviews, contact details, payment claims, or product specifications are introduced.
9. JavaScript syntax and the available project checks pass; summarize any checks that could not be run.
10. Public navigation and primary calls to action lead to their own product, category, delivery, contact, support, search, basket or account page.
11. Buyer, seller and admin local CMS workflows work, and every local preview screen explains that browser-only roles and uploads are not secure or shared.

## Integration

Use a pull request to review incoming work against this checklist. Resolve conflicts by preserving the latest approved work and checking the complete project after changes. Only update the default branch after review; upload the finished result to GitHub and verify the uploaded files.

## Current launch details still needed

- Approved product catalogue, product images, and prices or quotation rules
- Business phone and WhatsApp details
- Verified delivery areas, costs, and timelines
- Company story and approved policies
- A real service to receive enquiries
- Checkout, payment, inventory, or order-management configuration if online ordering is required
- Lovable project connection, secure authentication, role-based database policies, shared media storage, and server-side role enforcement before using real accounts or customer data

