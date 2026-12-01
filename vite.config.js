import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Three separate builds into dist/:
//   --mode background -> background.js (ES module service worker) + public/ copy; cleans dist/
//   --mode content    -> content.js (self-contained IIFE; content scripts can't be ES modules)
//   --mode popup      -> popup.html + assets/ (regular app build, HTML entry)
export default defineConfig(({ mode }) => {
  const common = { outDir: "dist", minify: true };

  if (mode === "popup") {
    return {
      base: "./",
      publicDir: false,
      plugins: [react()],
      build: {
        ...common,
        emptyOutDir: false,
        rollupOptions: { input: "popup.html" },
      },
    };
  }

  if (mode === "content") {
    return {
      publicDir: false,
      plugins: [react()],
      define: { "process.env.NODE_ENV": JSON.stringify("production") },
      build: {
        ...common,
        emptyOutDir: false,
        lib: {
          entry: "src/content/index.jsx",
          formats: ["iife"],
          name: "MruSwitcherContent",
          fileName: () => "content.js",
        },
      },
    };
  }

  return {
    publicDir: "public",
    build: {
      ...common,
      emptyOutDir: true,
      lib: {
        entry: "src/background/index.js",
        formats: ["es"],
        fileName: () => "background.js",
      },
    },
  };
});
