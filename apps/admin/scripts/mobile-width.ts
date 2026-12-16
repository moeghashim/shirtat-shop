import { chromium } from "playwright";

import { cacheCaptureFonts } from "./screenshot-assets.ts";
import { captureRoutes } from "./screenshot-routes.ts";

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" });
  await cacheCaptureFonts(context);
  const queue = [...captureRoutes];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const page = await context.newPage();
      for (let route = queue.shift(); route; route = queue.shift()) {
        const response = await page.goto(new URL(route.path, process.argv[2] ?? "http://127.0.0.1:3000").href, {
          waitUntil: "networkidle",
        });
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        if (!response?.ok() || width > 360) {
          console.error(route.path, response?.status(), width);
          process.exitCode = 1;
        } else console.log("PASS", route.path, width);
      }
    }),
  );
} finally {
  await browser.close();
}
