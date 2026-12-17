import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    optimizeDeps: {
        // Dev server only: Monaco is too large to pre-bundle into one file (Vite's import
        // scanner runs out of memory on it and reports "invalid JS syntax"). Serving its
        // native ES modules directly avoids that. Production builds are not affected.
        exclude: ["monaco-editor"],
    },
    worker: { format: "es" },
    build: {
        // Monaco is large by nature; it is split into its own lazily loaded chunk.
        chunkSizeWarningLimit: 4000,
    },
});












// import { defineConfig } from "vite";
// import react, { reactCompilerPreset } from "@vitejs/plugin-react";
// import babel from "@rolldown/plugin-babel";

// // https://vite.dev/config/
// export default defineConfig({
//     plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
//     worker: { format: "es" },
//     build: {
//         // Monaco is large by nature; it is split into its own lazily loaded chunk.
//         chunkSizeWarningLimit: 4000,
//     },
// });
