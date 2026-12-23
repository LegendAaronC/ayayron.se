/* skapade denna fil för att kunna hosta sidan på min server */
import { join } from "node:path";
const root = join(process.cwd(), "dist");
Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    let filePath = join(root, url.pathname === "/" ? "index.html" : url.pathname);
    let file = Bun.file(filePath);
    if (!(await file.exists())) {
      file = Bun.file(join(root, "index.html"));
    }
    return new Response(file);
  },
});
console.log("hosting aaron website on port 3000")