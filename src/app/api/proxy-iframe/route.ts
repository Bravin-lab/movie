import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Server-side proxy for streaming embed iframes.
 *
 * Usage: /api/proxy-iframe?url=<encoded embed url>
 *
 * StreamModal renders the result in a sandboxed iframe (sandbox without
 * `allow-same-origin`), so the proxied page is treated as cross-origin and
 * cannot access this site's cookies or login session.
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

  const html = await res.text();
  const contentType = res.headers.get("content-type") ?? "text/html; charset=utf-8";

  return new Response(html, {
    status: res.status,
    headers: {
      "content-type": contentType,
      "x-frame-options": "SAMEORIGIN",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET",
      "cache-control": "no-store",
    },
  });
}
