# protokol.vaerksted.ai

Separate Cloudflare Pages project (protokol), root directory sites/protokol, no build command, output directory is the root directory.
A push to main that changes this folder redeploys it. The main vaerksted.ai build excludes ./sites.
The page is noindex (meta tag, X-Robots-Tag header, robots.txt) until Sebastian decides otherwise.
The sign-up endpoint is on the maskin.io Pages project and allows https://protokol.vaerksted.ai only.
