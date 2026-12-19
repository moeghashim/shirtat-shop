import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

import { authConfiguration } from "./src/lib/auth/config.ts";
import path from "node:path";

const config = defineConfig(({ command }) => {
  // Builds contain no deployment credentials; validate Node development only.
  if (command !== "build") authConfiguration(process.env);
  return {
    resolve: {
      alias: { "zod/v4": path.resolve("node_modules/zod/v4/index.js") },
      tsconfigPaths: true,
    },
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              codeSplitting: {
                groups: [
                  { name: "vendor-icons", test: /node_modules\/lucide-react\// },
                  { name: "vendor-date", test: /node_modules\/date-fns\// },
                  { name: "vendor-ui-sdk", test: /node_modules\/@ui-sdk\// },
                  {
                    name: "vendor-router",
                    test: /node_modules\/@tanstack\/(react-router|router-core|react-start|start-client-core|history|react-store|store)\//,
                  },
                  { name: "vendor-zod", test: /node_modules\/zod\// },
                ],
              },
            },
          },
        },
      },
    },
    plugins: [
      {
        name: "tenboards-blocks-barrel-treeshake",
        transform(_code, id) {
          if (id.endsWith("/src/components/blocks/index.ts") || id.endsWith("/src/components/blocks/record-table.ts")) {
            return { moduleSideEffects: false };
          }
        },
      },
      devtools({
        injectSource: {
          enabled: true,
          ignore: {
            components: ["FullCalendar"],
          },
        },
      }),
      tailwindcss(),
      tanstackStart(),
      nitro({
        preset: command === "build" ? "vercel" : undefined,
      }),
      viteReact(),
    ],
  };
});

export default config;
