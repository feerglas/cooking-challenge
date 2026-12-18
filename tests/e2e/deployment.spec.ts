import { expect, test } from "@playwright/test";
import { createSample, protectedGet } from "./shared-challenge";

test.use({ reducedMotion: "reduce" });

test("the share panel uses the public origin for this deployment", async ({
  page,
  request,
  baseURL,
}, info) => {
  const target =
    info.project.name === "preview"
      ? "https://deployment.example"
      : "https://site.example";
  const destinations = new Set<string>();
  page.on("request", (request) =>
    destinations.add(new URL(request.url()).origin),
  );
  try {
    const challenge = await createSample(page, target);
    await protectedGet(request, `/en/c/${challenge.shareToken}`, 200);
    expect([...destinations]).toEqual([baseURL]);
  } finally {
    const { closeDatabase } = await import("@/db");
    await closeDatabase();
  }
});
