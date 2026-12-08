# SaSaKara portfolio

Bilingual portfolio and résumé for Said Samed Karabulut, a Computer Engineering student at Marmara University. The site uses plain HTML, CSS and JavaScript and ships its WebP illustrations and photography locally.

## Local development

Open `index.html` directly for a quick preview. For clipboard and production-like behavior, run `py -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/`. On systems without the Windows launcher, use `python` in place of `py`.

Run the browser checks with `py -m pip install playwright` and `py qa/browser.py`. The script uses Microsoft Edge, starts a loopback server, and saves screenshots and print PDFs in the ignored `qa-output/` directory.

The regression run passed all six target sizes (1920×1080, 1440×900, 1280×720, 768×1024, 390×844 and 360×800) in English and Turkish. Chrome smoke tests also passed at 1440px and 360px. The English and Turkish print exports fit on one A4 page each. The PDF download was verified over the local server.

## Contact

The site has email and copy-address controls. The optional form stays hidden while `data-endpoint` on `#contact-form` is empty. After separate approval, create a Formspree Free form, verify the official recipient, and insert its public `https://formspree.io/f/FORM_ID` endpoint. Keep the provider's basic spam filtering enabled. Review the provider's handling of visitor names, email addresses and messages before activating. Verify inbox delivery with an authorized test first. [Formspree plans](https://formspree.io/plans)

## GitHub Pages

The intended owner is `saidsamedkarabulut` and the intended repository is `saidsamedkarabulut.github.io`. The account, organization, repository and Pages URL lookups returned HTTP 404 during local preparation. GitHub may reserve names that have no public profile. Confirm the name through the organization creation flow after approval. If GitHub declines the name, confirm a separate free URL with the owner, such as a Pages site on the existing SaSaKara account.

After publication approval:

1. Confirm the organization name and create the free organization with SaSaKara as owner. Create the matching public repository under it.
2. Run `py qa/prepare_pages.py` after the namespace is confirmed. Review the production metadata and commit. Publish the reviewed branch and choose **Settings → Pages → Deploy from a branch**, with the published branch and root folder selected. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Verify HTTPS, the homepage, résumé, PDF download, robots file, sitemap and social image at the live URL.
4. In Google Search Console add a URL-prefix property for `https://saidsamedkarabulut.github.io/`. Use the provided HTML file verification method by adding the exact verification file to the root and redeploying. Submit `sitemap.xml` in the Sitemaps report and inspect the homepage URL to request indexing. [Search Console ownership verification](https://support.google.com/webmasters/answer/9008080) · [Sitemaps report](https://support.google.com/webmasters/answer/7451001)

GitHub Free supports Pages for public repositories. Before publishing, review both the current files and the baseline commit for materials that should stay private. The résumé uses the supplied portfolio facts and public email. Third-party book covers, film art and game screenshots have no documented reuse permissions in V11. Confirm permission for public reuse or omit those images from the public repository and its history.
