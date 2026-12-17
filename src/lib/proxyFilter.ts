/**
 * Helpers for /api/proxy-iframe: safety checks for the target URL and
 * ad filtering for the embed page's HTML.
 */

// Well-known ad / popup networks. Scripts and frames from these hosts are removed.
const AD_HOSTS = [
  "doubleclick.net",
  "googlesyndication.com",
  "googleadservices.com",
  "adservice.google.com",
  "popads.net",
  "popcash.net",
  "propellerads.com",
  "propellerclick.com",
  "exoclick.com",
  "exosrv.com",
  "juicyads.com",
  "adsterra.com",
  "highperformanceformat.com",
  "profitablecpmrate.com",
  "profitablegatecpm.com",
  "effectivegatecpm.com",
  "clickadu.com",
  "hilltopads.net",
  "trafficjunky.com",
  "onclickads.net",
  "adcash.com",
  "a-ads.com",
  "yllix.com",
  "bidvertiser.com",
  "mgid.com",
  "taboola.com",
  "outbrain.com",
];

const AD_TOKENS = /(adsbygoogle|popunder|pop-under|propeller|onclickads|popads|exoclick|adsterra|clickadu|hilltopads|juicyads)/i;

export function isAdHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return AD_HOSTS.some((ad) => host === ad || host.endsWith("." + ad));
}

/** Only public http(s) addresses may be fetched, so the proxy can't be used to reach private services. */
export function isSafeTarget(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  if (!host.includes(".") || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return null;
  if (/^\[/.test(host)) return null; // IPv6 literals
  const ip = host.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ip) {
    const [a, b] = [Number(ip[1]), Number(ip[2])];
    if (a === 10 || a === 127 || a === 0 || a >= 224) return null;
    if (a === 169 && b === 254) return null;
    if (a === 172 && b >= 16 && b <= 31) return null;
    if (a === 192 && b === 168) return null;
  }
  return url;
}

function resolve(value: string, base: URL): URL | null {
  try {
    return new URL(value, base);
  } catch {
    return null;
  }
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4] ?? "") : null;
}

function proxied(target: URL, referer: URL, proxyOrigin: string): string {
  // Absolute on purpose: the page gets a <base> tag, which would otherwise redirect "/api/..." to the provider.
  return `${proxyOrigin}/api/proxy-iframe?url=${encodeURIComponent(target.toString())}&ref=${encodeURIComponent(referer.toString())}`;
}

const INJECTED = `<script>
(function () {
  // Popups: players never need new windows, so refuse all of them.
  window.open = function () { return null; };

  // Links that try to open a new tab.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (a && (a.target === "_blank" || a.target === "_new")) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Invisible full-screen click traps. Anything that contains the player or its controls is left alone.
  function clean() {
    var nodes = document.body ? document.body.querySelectorAll("a, div, span") : [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var cs = getComputedStyle(el);
      if (cs.position !== "fixed") continue;
      if (parseInt(cs.zIndex, 10) < 1000) continue;
      var r = el.getBoundingClientRect();
      if (r.width < innerWidth * 0.6 || r.height < innerHeight * 0.6) continue;
      if (el.querySelector("video, iframe, canvas, button, input, select")) continue;
      if ((el.textContent || "").trim().length > 0) continue;
      el.remove();
    }
  }
  setInterval(clean, 1000);
})();
</script>`;

/** Removes ad scripts/frames from an embed page and routes its inner frames back through the proxy. */
export function filterHtml(html: string, pageUrl: URL, proxyOrigin: string): string {
  let out = html;

  // Scripts: drop those from ad hosts, or small inline ones that are plainly ad loaders.
  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, (tag) => {
    const openTag = tag.slice(0, tag.indexOf(">") + 1);
    const src = attr(openTag, "src");
    if (src) {
      const target = resolve(src, pageUrl);
      return target && (isAdHost(target.hostname) || AD_TOKENS.test(target.toString())) ? "" : tag;
    }
    return tag.length < 15000 && AD_TOKENS.test(tag) ? "" : tag;
  });

  // Frames: drop ad frames, send the rest through this proxy so their ads get filtered too.
  out = out.replace(/<iframe\b[^>]*>(?:[\s\S]*?<\/iframe\s*>)?/gi, (element) => {
    const openTag = element.slice(0, element.indexOf(">") + 1);
    const src = attr(openTag, "src");
    if (!src || /^(about:|javascript:|data:)/i.test(src)) return element;
    const target = resolve(src, pageUrl);
    if (!target || !isSafeTarget(target.toString())) return element;
    if (isAdHost(target.hostname)) return "";
    const rewritten = openTag.replace(/(\ssrc\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/i, `$1"${proxied(target, pageUrl, proxyOrigin)}"`);
    return rewritten + element.slice(openTag.length);
  });

  // Relative links (/js/app.js, images, ...) must load from the provider, not from your site.
  const base = `<base href="${pageUrl.origin}${pageUrl.pathname.replace(/[^/]*$/, "")}">`;
  if (/<head[^>]*>/i.test(out)) {
    out = out.replace(/<head[^>]*>/i, (m) => `${m}${base}${INJECTED}`);
  } else {
    out = base + INJECTED + out;
  }
  return out;
}

/** Removes ad markers from an HLS playlist. Only explicit ad tags are touched, so normal segments are never dropped. */
export function filterHls(manifest: string): string {
  return manifest
    .split("\n")
    .filter((line) => !/^#EXT-X-(CUE|SCTE35)/i.test(line) && !/^#EXT-X-DATERANGE:.*(CLASS="(ad|com\.apple\.ads)"|ID="(ad|preroll|midroll|postroll)")/i.test(line))
    .join("\n");
}

export const unavailablePage = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Server unavailable</title><style>html,body{height:100%;margin:0;background:#0a0a0b;color:#e4e4e7;font-family:system-ui,sans-serif}body{display:flex;align-items:center;justify-content:center;text-align:center;padding:24px}p{color:#a1a1aa}</style></head><body><div><h2>This server isn&rsquo;t responding</h2><p>Please try another server.</p></div></body></html>`;