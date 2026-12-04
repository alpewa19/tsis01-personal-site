# 08. Deployment to InfinityFree

| Item | Value |
|---|---|
| Hosting | InfinityFree free plan (sponsored by iFastNet) |
| Subdomain | **`alpenov.freedev.app`** (second account, used for the release); first account `ruslanalpenov.freedev.app` never got a working FTP login. No student ID in either name |
| Account | created on 3 Dec 2026 in the InfinityFree client area by the owner's session; the hosting password was left for InfinityFree to generate and was never typed or stored by the AI agent |
| Upload method | Online File Manager → `htdocs` (ZIP of `dist/`, then extract) |
| HTTPS | free SSL certificate from the SSL Certificates section + `.htaccess` redirect |

## Log

1. Owner registered the InfinityFree client-area account and passed the human checks (Cloudflare Turnstile and "confirm that you are human"). The AI agent cannot do these steps.
2. First "Create Account" attempt failed: *"A DNS error occurred while trying to create your account. Please try again later."* The status page showed an open incident at the time: *Control Panel on cpanel.infinityfree.com unreachable* (3 Dec, 09:51 UTC, re-opened 12:34 UTC). Second attempt a minute later succeeded; the account showed *Pending Creation*.
3. The free subdomain cannot get a custom certificate: the SSL Certificates page says *"Free subdomains no longer support custom SSL certificates and are automatically protected by a system-wide certificate."* So HTTPS comes from the host, and our `.htaccess` only adds the redirect from `http://`.
4. DNS for `ruslanalpenov.freedev.app` first pointed to a parking address (199.59.243.225) and switched to the hosting server 185.27.134.118 about a minute after the account became *Active*.
5. For a while after activation the online File Manager showed an empty home folder (no `htdocs` yet), and the server accepted TCP connections on ports 80 and 443 but returned no HTTP response. This was during the open control-panel incident on the status page.
6. Debugging (exchange 6, `docs/ai-log/10-debug-prompt.md` and `11-debug-output.md`): the account was in fact serving. The local network's DNS resolver still had the parking address cached for 24 hours, so Chrome on the owner's network could not open the site; public resolvers (1.1.1.1, 8.8.8.8) and the authoritative servers already returned 185.27.134.118. Plain `curl` gets an empty reply because of the host's JavaScript anti-bot check; a browser user agent gets the challenge page with an `aes.js` script and a `__test` cookie. HTTPS works with the host's certificate for `freedev.app` (ZeroSSL), so no certificate had to be ordered.
7. The online File Manager answered every listing request with `{"success":false,"error":"FTP login failed"}` for some time after account creation, so the upload waited until FTP accepted the new account.
8. A direct FTPS upload with the account's FTP password (`tools/deploy-ftp.sh`, password typed by the owner) was refused with `530 Access denied`, the same failure the File Manager reported. Both point to the FTP login of the new account not being active yet while the control-panel incident was open, not to a wrong password in one tool only.
9. Workaround: a second hosting account (`alpenov.freedev.app`) was created on 4 Dec. Its FTP and File Manager worked at once, so the first account's FTP login had most likely not been created during the 3 Dec control-panel outage.
10. The File Manager's "Upload & Extract" answered "Invalid response from server" and extracted nothing. The site was uploaded with `tools/deploy-ftp.sh` instead (FTPS, owner typed the FTP password). The first run stopped after 8 files with FTP error `451`; with a one-second pause per file and retries, the second run uploaded all 28 files and removed the host's default `index2.html`.
11. Live checks (`BASE_URL=https://alpenov.freedev.app npm run test:browser`, `evidence/logs/browser-live.json`): 15 of 16 pass. `http://` redirects to `https://`; CSP, X-Content-Type-Options, Referrer-Policy, X-Frame-Options and Permissions-Policy headers are served; the host sets the anti-bot cookie `__test`, as the privacy statement says. The one failure is TC-07: the Tillab demo (tillab.app) answers 503 because its Vercel deployment is paused. HSTS (review R7) is not set yet.
12. Final deploy (4 Dec): the Tillab card no longer has a link (owner decision), and `.htaccess` now sends `Cache-Control: no-cache, must-revalidate` for HTML, because the host's default 30-day cache kept old pages in browsers after a deploy. Checked on the live site: none of the three Projects pages links to tillab.app, and the new header is served.
