import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { type Connect, configDefaults, defineConfig, type Plugin } from "vite-plus";

const page = (path: string) => new URL(path, import.meta.url).pathname;

const vercel: { headers: { source: string; headers: { key: string; value: string }[] }[] } =
  JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"));
const siteHeaders = Object.fromEntries(
  vercel.headers.find((h) => h.source === "/(.*)")!.headers.map((h) => [h.key, h.value]),
);

const PAGES = ["privacy"];
const rewritePages: Connect.NextHandleFunction = (req, _res, next) => {
  const [path, query = ""] = (req.url ?? "").split("?");
  const name = path?.replace(/^\/|\/$/g, "");
  if (name && PAGES.includes(name)) req.url = `/${name}/index.html${query && `?${query}`}`;
  next();
};
const cleanUrls: Plugin = {
  name: "tsepi:clean-urls",
  configureServer: (server) => void server.middlewares.use(rewritePages),
  configurePreviewServer: (server) => void server.middlewares.use(rewritePages),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), cleanUrls],
  build: {
    rolldownOptions: {
      input: {
        main: page("./index.html"),
        ...Object.fromEntries(PAGES.map((p) => [p, page(`./${p}/index.html`)])),
      },
    },
  },
  preview: { headers: siteHeaders },
  test: {
    environment: "happy-dom",
    setupFiles: ["./src/test/setup.ts"],
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
