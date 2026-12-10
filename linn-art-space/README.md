# Linn's site (linn-art-space)

A small website for Linn's zines, essays, drawings, markets and shop.
It's free to run: free hosting, a free web editor, and payments that only cost a small fee per sale.

- **Site**: plain HTML built with [Eleventy](https://www.11ty.dev/) from the files in `src/`.
- **Editor**: [Pages CMS](https://pagescms.org), a free web editor for GitHub repos. Linn logs in with GitHub and edits forms. No code. Setup is in `.pages.yml`.
- **Hosting**: [Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-an-eleventy-site/), free. It rebuilds the site every time something is saved.
- **Payments**: [Stripe Payment Links](https://stripe.com/payments/payment-links) for card, Apple Pay and Google Pay (Stripe's Vipps support is in closed preview as of Dec 2026). Each product, zine and ticket has a "Buy link" field. Leave it empty and the button says "coming soon".
- **Stall applications**: any free form tool (for example Tally). Paste its link into *Site text & links*.
- **Sketchbook**: a feed of work-in-progress pages at `/sketchbook/`, with the latest four on the front page.
- **Causes**: a page at `/causes/` listing the groups Linn supports and what share of sales goes to each.
- **Newsletter ("Linn's Letters")**: any free newsletter tool with a sign-up page (for example Buttondown or MailerLite). Paste its link into *Site text & links*.

## Setup

The site lives in Linn's own GitHub repo, `Linnscart/linn-art-space`. Step-by-step instructions for her are in the PDF guide (*Linn-setup-guide.pdf*). In short:

1. **Upload the files** to the repo with GitHub's *Add file → Upload files*. Make sure `.pages.yml` is included, because it's hidden on a Mac.
2. **Hosting.** In Cloudflare go to *Workers & Pages → Create application → Pages → Import an existing Git repository* and pick `linn-art-space`. Set the framework preset to *Eleventy*: build command `npx @11ty/eleventy`, build directory `_site`. The site will be at `linn-art-space.pages.dev`, or a custom domain.
3. **Editor.** Go to [app.pagescms.org](https://app.pagescms.org), sign in with GitHub, and open `linn-art-space`.
4. **Payments.** Make a [Stripe](https://stripe.com) account as an individual and add a bank account. Then make a Payment Link for each item and paste it into the item's *Buy link*. These links take card, Apple Pay and Google Pay. *Optional Vipps:* with a registered enkeltpersonforetak, order a Vippsnummer (about 1.75% per sale, no monthly fee) and enter it under *Site text & links → Vipps number*.
5. **Forms and newsletter.** Make a stall form (e.g. Tally) and a newsletter sign-up (e.g. Buttondown), then paste the links into *Site text & links*.
6. Replace the sample content, then untick *Show the 'sample content' note*.

Selling in Norway: if sales grow beyond a hobby, check [Skatteetaten's rules](https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/employment-benefits-and-pensions/hobby-odd-jobs-and-extra-income/odd-jobs-and-services/).

## Working on the code

```sh
npm install
npm start      # preview at http://localhost:8080
npm run build  # builds into _site/
```

- `src/index.njk`: the front page
- `src/_includes/`: page layouts (zine, essay, art) and the buy button
- `src/assets/site.css`: all the styling. Colours are at the top.
- `src/_data/site.json`: site text and links, which can be edited in the editor
- `src/zines`, `essays`, `art`, `events`, `shop`, `sketchbook`, `causes`: one Markdown file per item
