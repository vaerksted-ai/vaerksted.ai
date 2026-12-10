# protokol.vaerksted.ai

Separate Cloudflare Pages project (protokol), root directory sites/protokol, no build command, output directory is the root directory.
A push to main that changes this folder redeploys it. The main vaerksted.ai build excludes ./sites.
The page is open to search engines (Sebastian, 9 Dec 2026): no noindex tag or header, robots.txt allows everything and names sitemap.xml, canonical link on the page.
The sign-up endpoint is on the maskin.io Pages project and allows https://protokol.vaerksted.ai only.
There is a Danish version at /da/ (sites/protokol/da/index.html), open to search engines like the English page. The two pages link to each other with a language switch in the header and hreflang links, and both are in sitemap.xml. A change to the English text needs the same change in the Danish page.
The Danish form posts its own consent wording version, decision-log-da-v1. The sign-up endpoint must accept it (see the maskin.io PR that adds it).
