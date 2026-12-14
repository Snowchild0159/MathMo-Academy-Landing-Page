# MathMo Academy

A bilingual landing page for live maths classes. Both languages, the course fees, WhatsApp booking links, images and fonts are included.

## Publish

1. Extract the ZIP and put its contents at the top level of your GitHub repository. Keep index.html alongside app.js, styles.css, assets and ar.
2. Push the files to your branch.
3. For GitHub Pages, open Settings → Pages. Select Deploy from a branch, choose your branch and /(root), then save.

The site runs as static files. There is no installation or build step.

## Campaign links

Use the published site address with its trailing slash. Append one of these paths to preselect a region.

| Region | English | Arabic |
| --- | --- | --- |
| Egypt | ?region=eg | ar/?region=eg |
| UAE | ?region=ae | ar/?region=ae |
| Saudi Arabia | ?region=sa | ar/?region=sa |
| International | ?region=usd | ar/?region=usd |

The region selector updates all fees and the message for each course. Students review the message in WhatsApp before sending.

## Editing the site

- Change fees in the regions object at the top of app.js. Update the Egyptian fallback amounts in index.html as well.
- Edit English text and Arabic translations in index.html. Run `node scripts/arabic-page.cjs` to refresh ar/index.html after changes. The generated Arabic page is already included.
- Edit styles.css for appearance. Font licences are in assets/fonts.
- To change the phone number, update the WhatsApp and telephone links in index.html and app.js, then regenerate the Arabic page.

## Social previews

The two preview images are included in assets. The HTML initially points social platforms to copies on the current public MathMo site so links have an absolute preview address. To use your own hosted copies, replace the example address with your published URL, run the command below and commit both updated HTML files.

```sh
node scripts/arabic-page.cjs https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
```

Only the optional editing commands use Node.js.
