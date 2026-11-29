import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    projects: [
      { extends: true, test: { name: "node", include: ["src/**/*.test.ts"], environment: "node" } },
      {
        extends: true,
        test: { name: "dom", include: ["src/**/*.test.tsx"], environment: "happy-dom" },
      },
    ],
  },
});
