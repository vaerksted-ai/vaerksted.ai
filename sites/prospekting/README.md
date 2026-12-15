# prospekt.vaerksted.ai

Separate Cloudflare Pages project (prospekting), root directory sites/prospekting, no build command, output directory is the root directory.
A push to main that changes this folder redeploys it. The main vaerksted.ai build excludes ./sites.
Noindex three ways (page tag, response header, robots.txt). Keep noindex until Sebastian says otherwise.
The page and its canonical, hreflang and og:url use https://prospekt.vaerksted.ai (host and brand settled by Sebastian, 14 Dec 2026). The header tag and footer link back to vaerksted.ai. The folder and Pages project keep the name prospekting.
The sign-up endpoint is on the maskin.io Pages project and must allow https://prospekt.vaerksted.ai (Developer).
