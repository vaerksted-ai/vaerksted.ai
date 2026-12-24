# mandat.vaerksted.ai

Separate Cloudflare Pages project (mandat), root directory sites/mandat, no build command, output directory is the root directory.
A push to main that changes this folder redeploys it. The main vaerksted.ai build excludes ./sites.
Noindex three ways (page tag, response header, robots.txt). Keep noindex until Sebastian says go.
The page carries only the day-one block of the Mandat page text. Held lines stay off until their gate is live.
The page, its canonical, hreflang and og:url use https://mandat.vaerksted.ai. The header tag and footer link back to vaerksted.ai.
Theme "Segl" (app landing page template, theme block). Mark: mandat-mark-currentcolor.svg, favicon inline.
The sign-up endpoint (/capture/mandat-signup, consent version mandat-v1) is on the maskin.io Pages project and must allow https://mandat.vaerksted.ai (Developer, separate change in the app repo).
