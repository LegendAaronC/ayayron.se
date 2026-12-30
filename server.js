/* skapade denna fil för att kunna hosta sidan på min server // created this file to host the site on my server */
import { join } from "node:path";
const root = join(process.cwd(), "dist");
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Max-Age": "86400",
};

const PAGES = {
  sv: "index.html",
  en: "index_en.html",
};

function detectLanguage(req) {
  const header = req.headers.get("accept-language") || "";
  const languages = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number(qParam.trim().slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((lang) => lang.tag && lang.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  for (const { tag } of languages) {
    const primary = tag.split("-")[0];
    if (primary === "sv") return "sv";
    if (primary === "en") return "en";
  }
  return "en";
}

async function servePage(lang, headers) {
  let file = Bun.file(join(root, PAGES[lang]));
  if (!(await file.exists())) {
    file = Bun.file(join(root, "index.html"));
  }
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Vary", "Accept-Language");
  return new Response(file, { headers });
}

Bun.serve({
  port: 3000,
  async fetch(req) {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }
    const url = new URL(req.url);
    const pathname = decodeURIComponent(url.pathname);
    const headers = new Headers();
    for (const [key, value] of Object.entries(corsHeaders)) {
      headers.set(key, value);
    }

    if (pathname === "/" || pathname === "/index.html" || pathname === "/index_en.html") {
      return servePage(detectLanguage(req), headers);
    }

    const filePath = join(root, pathname);
    const file = Bun.file(filePath);
    if (!(await file.exists())) {
      return servePage(detectLanguage(req), headers);
    }
    if (file.type) headers.set("Content-Type", file.type);
    return new Response(file, { headers });
  },
});
console.log("hostar aaron webbsida på port 3000");
