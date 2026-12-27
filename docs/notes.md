# Indexing notes

Public HTML and printable sheets are listed in `sitemap.xml`. The private desk tracker `downloads/local-flyer-progress-tracker.html` is intentionally omitted.

After a deploy:

1. Google Search Console: add the property for `https://checkmyhomepower.co.uk/`, submit `https://checkmyhomepower.co.uk/sitemap.xml`, and request indexing for any new URL.
2. Bing Webmaster Tools: add the same site, submit the sitemap, and use IndexNow if a key file is later placed at the site root. Do not add analytics or tracking scripts to do this.
3. Recheck that every live `.html` page and public `/downloads/` sheet appears in the sitemap before submitting.
