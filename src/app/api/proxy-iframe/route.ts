export const runtime = "nodejs";

/**
 * Patterns that indicate a <script> block performs navigation, popups,
 * or click-based redirect ads. Any matching script is stripped server-side.
 */
const NAV_SCRIPT_PATTERNS = [
  "window.open",
  "open(",
  "window.location",
  "location.replace",
  "location.assign",
  "location.href",
  "top.location",
  "self.location",
  "document.location",
  "location =",
  "top.",
  "parent.",
  "addEventListener",
  "attachEvent",
  "navigate",
  "setTimeout",
  "setInterval",
];

/**
 * Inline event-handler attributes on HTML elements that typically trigger
 * redirect ads (e.g. <button onclick="location.href='...'">Play</button>).
 * Stripped server-side as an additional defense-in-depth layer.
 */
const INLINE_HANDLER_PATTERNS = [
  /\bonclick\s*=\s*(["'])[\s\S]*?\1/gi,
  /\bonmousedown\s*=\s*(["'])[\s\S]*?\1/gi,
  /\bonmouseup\s*=\s*(["'])[\s\S]*?\1/gi,
  /\boncontextmenu\s*=\s*(["'])[\s\S]*?\1/gi,
  /\bontouchstart\s*=\s*(["'])[\s\S]*?\1/gi,
  /\bontouchend\s*=\s*(["'])[\s\S]*?\1/gi,
];

/**
 * Defensive JS injected at the very top of every proxied page. It runs before
 * the streaming site's own scripts and neutralises redirect-based ads:
 *   * location.href / replace / assign are made no-ops (clicking the player
     can no longer navigate the iframe away)
   * all clicks and mousedowns are cancelled in capture phase so ad overlays
     and hijacked play buttons cannot trigger a redirect
 */
const GUARD_SCRIPT = `
  (function(){
    try {
      // 1. Disable window.open entirely
      window.open = function(){ return null; };

      // 2. Neutralise location-based redirects
      const proto = window.Location.prototype;
      const def = Object.defineProperty;
      def(proto, "href", { set: function(){}, configurable: true });
      def(proto, "replace", { value: function(){}, configurable: true });
      def(proto, "assign", { value: function(){}, configurable: true });

      // 3. Block click-driven redirect ads at the document level (capture phase)
      const block = (e) => {
        try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {}
      };
      document.addEventListener("click", block, true);
      document.addEventListener("mousedown", block, true);
      document.addEventListener("mouseup", block, true);

      // 4. MutationObserver: remove popup / ad / overlay elements as they appear
      const POPUP_SELECTORS =
        "[class*='ad'], [id*='ad'], [class*='popup'], [id*='popup']," +
        "[class*='overlay'], [id*='overlay'], [class*='banner']," +
        "[class*='bonus'], [id*='bonus'], [class*='claim'], [id*='claim']," +
        "[class*='timer'], [id*='timer'], [class*='countdown'], [id*='countdown']," +
        "[class*='prize'], [id*='prize'], [class*='reward'], [id*='reward']," +
        "[class*='modal'], [id*='modal'], [class*='dialog'], [id*='dialog']," +
        ".ads, .ad, #ads, #ad, .banner, .popup, .overlay, .popad," +
        ".popup-ad, .redirect-ad, #popad, .interstitial";

      // Remove existing popup elements already in the DOM
      function removePopups() {
        const els = document.querySelectorAll(POPUP_SELECTORS);
        for (const el of els) el.remove();
      }
      removePopups();

      const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          for (const node of m.addedNodes) {
            if (node.nodeType !== 1) continue;
            const el = node;
            if (el.matches && el.matches(POPUP_SELECTORS)) {
              el.remove();
              continue;
            }
            // Remove child elements matching popup selectors
            const matches = el.querySelectorAll ? el.querySelectorAll(POPUP_SELECTORS) : [];
            for (const match of matches) match.remove();
          }
        }
      });

      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      } else {
        const mo = new MutationObserver(() => {
          if (document.body) {
            mo.disconnect();
            observer.observe(document.body, { childList: true, subtree: true });
          }
        });
        mo.observe(document.documentElement, { childList: true });
      }
      // 7. Periodic scanner: remove ad-like elements every 1.5s (catches
      //    randomized class names that CSS selectors miss).
      setInterval(() => {
        try {
          removePopups();
          // Also remove elements that look like full-screen ad overlays
          const all = document.querySelectorAll("div");
          for (const el of all) {
            const style = el.getAttribute("style") || "";
            const cls = el.getAttribute("class") || "";
            const id = el.getAttribute("id") || "";
            const combo = (style + " " + cls + " " + id).toLowerCase();
            if (
              (combo.includes("position:fixed") || combo.includes("position:fixed")) &&
              (combo.includes("z-index") || combo.includes("zindex")) &&
              (combo.includes("bonus") || combo.includes("claim") ||
               combo.includes("ad") || combo.includes("popup") ||
               combo.includes("overlay") || combo.includes("timer") ||
               combo.includes("countdown") || combo.includes("reward") ||
               combo.includes("prize") || combo.includes("modal") ||
               combo.includes("dialog") || combo.includes("interstitial"))
            ) {
              el.remove();
            }
          }
        } catch (_) {}
      }, 1500);
    } catch (_) {}
  })();
`;

/**
 * Defensive CSS to hide ad / overlay / bonus-popup containers.
 *
 * Targets both class-name patterns AND behavioral patterns (fixed-position
 * full-screen overlays with high z-index, which is how most popup ads work).
 */
const AD_STYLE = `
  [class*="ad"], [id*="ad"], [class*="banner"], [id*="banner"],
  [class*="popup"], [id*="popup"], [class*="overlay"], [id*="overlay"],
  [class*="bonus"], [id*="bonus"], [class*="claim"], [id*="claim"],
  [class*="timer"], [id*="timer"], [class*="countdown"], [id*="countdown"],
  [class*="prize"], [id*="prize"], [class*="reward"], [id*="reward"],
  [class*="modal"], [id*="modal"], [class*="dialog"], [id*="dialog"],
  .ads, .ad, #ads, #ad, .banner, .popup, .overlay, .popad,
  .popup-ad, .redirect-ad, #popad, .interstitial,
  [class*="close-ad"], [id*="close-ad"] {
    display: none !important;
    visibility: hidden !important;
    height: 0 !important;
    width: 0 !important;
    overflow: hidden !important;
    pointer-events: none !important;
    z-index: -1 !important;
  }

  /* Hide full-screen fixed overlays (typical popup ad behavior) */
  [style*="position:fixed"][style*="z-index"],
  div[style*="position: fixed"][style*="z-index: 9"],
  div[style*="position: fixed"][style*="z-index: 1"],
  div[style*="position:fixed"][style*="top: 0"][style*="left: 0"] {
    display: none !important;
    visibility: hidden !important;
    pointer-events: none !important;
    z-index: -1 !important;
  }
`;

/**
 * Server-side proxy for streaming embed iframes with ad/popup/redirect filtering.
 *
 * Usage: /api/proxy-iframe?url=<encoded embed url>
 *
 * StreamModal renders the result in a sandboxed iframe (sandbox without
 * `allow-same-origin` and without `allow-popups`), so the proxied page is
 * treated as cross-origin and cannot read this site's cookies or session.
 * We additionally strip navigation scripts, neutralise location changes,
 * cancel click-driven redirects, and strip anchor/form tags so the player
 * cannot be hijacked into an ad redirect.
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

  // 1. Strip <script> blocks that perform navigation / popups / click hijack.
  html = html.replace(
    /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
    (_match, body) => {
      if (NAV_SCRIPT_PATTERNS.some((p) => body.includes(p))) return "";
      return `<script>${body}</script>`;
    }
  );

  // 2. Strip inline event-handler attributes that trigger redirect ads.
  for (const pattern of INLINE_HANDLER_PATTERNS) {
    html = html.replace(pattern, "");
  }

  // 2b. Strip target="_blank" / target attributes that open new tabs/popups.
  html = html.replace(/\btarget\s*=\s*(["'])_blank\1/gi, "");
  html = html.replace(/\btarget\s*=\s*(["'])[\s\S]*?\1/gi, "");

  // 3. Strip <meta http-equiv="refresh"> redirect tags.
  html = html.replace(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*>/gi, "");

  // 4. Convert <a> tags to <span> so anchor clicks cannot navigate away.
  html = html.replace(/<a\b[^>]*>/gi, "<span>");
  html = html.replace(/<\/a>/gi, "</span>");

  // 5. Convert <form> tags to <div> so form submissions cannot redirect.
  html = html.replace(/<form\b[^>]*>/gi, "<div>");
  html = html.replace(/<\/form>/gi, "</div>");

  // 6. Strip nested <iframe> tags (often carry their own ad redirects).
  html = html.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");

  // 7. Inject the click/location guard + ad-hiding CSS as early as possible.
  const injection = `<style>${AD_STYLE}</style><script>${GUARD_SCRIPT}</script>`;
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

