# prospekting.vaerksted.ai

Separate Cloudflare Pages project (prospekting), root directory sites/prospekting, no build command, output directory is the root directory.
A push to main that changes this folder redeploys it. The main vaerksted.ai build excludes ./sites.
Noindex three ways (page tag, response header, robots.txt). Keep noindex until Sebastian says otherwise.
The page brands as Prospekt; the product name and a possible subdomain rename are not decided (Sebastian, 14 Dec 2026). The canonical and host links stay on prospekting.vaerksted.ai until that is decided, because the sign-up endpoint allows only that origin.
The sign-up endpoint is on the maskin.io Pages project and must allow https://prospekting.vaerksted.ai (Developer).
