# Security headers and CSP

Added 2026-12-13. `docs/` is excluded from the published site by `_config.yml`.

## What ships now (meta tag, all 5 pages)

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
font-src 'self'; connect-src 'self' https://formsubmit.co;
form-action 'self' https://formsubmit.co; base-uri 'self'; object-src 'none';
upgrade-insecure-requests
```

Rules that keep it working:
- No inline `<script>` (JSON-LD `application/ld+json` is fine, it is not executed).
- No `style="..."` attributes and no `<style>` blocks. Setting `el.style.x` from citadel.js is fine.
- No new third-party hosts. A new font CDN, analytics script or embed needs a CSP edit on all 5 pages.
- The CSP meta must stay right after `<meta charset>`, before any stylesheet or script.

No `referrer` meta on purpose: browsers already default to `strict-origin-when-cross-origin`, and FormSubmit may read the Referer to identify the form's site. Tightening it could break submissions.

## What a meta tag cannot do

GitHub Pages cannot set response headers, and browsers ignore these in a meta CSP:
`frame-ancestors` (clickjacking), `report-uri` / `report-to`, `sandbox`.
Also missing: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
`Permissions-Policy`, `Cross-Origin-Opener-Policy`.

## Full headers via Cloudflare in front of Pages

1. Add sovereignai.llc to Cloudflare (free plan is enough), move nameservers to Cloudflare.
2. DNS: keep the GitHub Pages A/AAAA (or CNAME) records, set them to Proxied (orange cloud).
3. SSL/TLS mode: Full (strict). Keep "Enforce HTTPS" on in GitHub Pages settings.
4. Rules > Transform Rules > Modify Response Header, match all requests, set:
   - `Content-Security-Policy`: the policy above plus `; frame-ancestors 'none'`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
   - `Cross-Origin-Opener-Policy: same-origin`
   - `X-Frame-Options: DENY` (legacy fallback for frame-ancestors)
5. SSL/TLS > Edge Certificates > HSTS: max-age 6 months to start, includeSubDomains only once every subdomain is HTTPS. Add `preload` only when you are sure: it is hard to undo.
6. Verify with `curl -sI https://sovereignai.llc/` and securityheaders.com.

When the header CSP is live, the meta tag can stay (both apply; the stricter wins) or be removed so there is one source of truth.

Refs: https://developers.cloudflare.com/rules/transform/response-header-modification
