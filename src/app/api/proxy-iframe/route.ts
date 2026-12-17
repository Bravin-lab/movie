export const runtime = "nodejs";

/**
 * Patterns that indicate a script performs a redirect or opens a popup.
 * Any <script> block containing one of these is stripped server-side.
 */
const REDIRECT_PATTERNS = [
  "window.open",
  "window.location",
  "location.replace",
  "location.assign",
  "location.href",
  "top.location",
  "self.location",
  "document.location",
  "location =",
];

/**
 * Inline event-handler attributes that typically trigger popups / redirects.
 */
const HANDLER_PATTERNS = [/\bonclick\s*=\s*"[^"]*"/gi, /\bonclick\s*=\s*'[^']*'/gi];

/**
 * Defensive CSS injected into every proxied page to hide common ad containers.
 */
const AD_STYLE = `
  [class*="ad"], [id*="ad"], [class*="banner"], [id*="banner"],
  [class*="popup"], [id*="popup"], [class*="overlay"], [id*="overlay"],
  .ads, .ad, #ads, #ad, .banner, .popup, .overlay, .popad,
  .popup-ad, .redirect-ad, #popad, .interstitial {
    display: none !important;
    visibility: hidden !important;
    height: 0 !important;
    width: 0 !important;
    overflow: hidden !important;
  }
`;

/**
 * Defensive JS injected into every proxied page to neutralize popup/redirect
 * attempts that survive server-side stripping.
 */
const AD_SCRIPT = `
  (function () {
    try { window.open = function () { return null; }; } catch (_) {}
    try {
      const proto = window.Location.prototype;
      const origReplace = proto.replace;
      proto.replace = function () { return; };
      const origAssign = proto.assign;
      proto.assign = function () { return; };
      const desc = Object.getOwnPropertyDescriptor(proto, "href");
      if (desc && desc.set) {
        Object.defineProperty(proto, "href", {
          set: function () {},
          configurable: true,
        });
      }
    } catch (_) {}
  })();
`;

/**
 * Server-side proxy for streaming embed iframes with ad/popup/redirect filtering.
 *
 * Usage: /api/proxy-iframe?url=<encoded embed url>
 *
 * StreamModal renders the result in a sandboxed iframe (sandbox without
 * `allow-same-origin` and without `allow-popups`), so the proxied page is
 * treated as cross-origin and cannot read this site's cookies or session.
 * We additionally strip redirect/popup scripts and inject defensive CSS/JS
 * to suppress ad overlays and navigation hijacks while leaving the movie
 * player intact.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return new Response("Missing ?url= query parameter", { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
    });
  } catch {
    return new Response("Failed to fetch the requested url", { status: 502 });
  }

  let html = await res.text();

  // 1. Strip <script> blocks that perform redirects or open popups.
  html = html.replace(
    /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
    (_match, body) => {
      if (REDIRECT_PATTERNS.some((p) => body.includes(p))) return "";
      return `<script>${body}</script>`;
    }
  );

  // 2. Strip inline onclick/onmouseover handlers that trigger popups/redirects.
  for (const pattern of HANDLER_PATTERNS) {
    html = html.replace(pattern, "");
  }

  // 3. Inject defensive stylesheet + neutralisation script before </head>,
  //    falling back to the start of the body if no head exists.
  const injection = `<style>${AD_STYLE}</style><script>${AD_SCRIPT}</script>`;
  if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, injection + "</head>");
  } else if (/<body[^>]*>/i.test(html)) {
    html = html.replace(/<body[^>]*>/i, (m) => m + injection);
  } else {
    html = injection + html;
  }

  const contentType = res.headers.get("content-type") ?? "text/html; charset=utf-8";

  return new Response(html, {
    status: res.status,
    headers: {
      "content-type": contentType,
      // Allow our injected script/style to run; we sandbox the iframe anyway.
      "content-security-policy":
        "default-src 'self' 'unsafe-inline' 'unsafe-eval' *; frame-src *; child-src *;",
      "x-frame-options": "SAMEORIGIN",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET",
      "cache-control": "no-store",
    },
  });
}

