import { describe, expect, it } from "vitest";
import { shareOrigin } from "./sharing";

const preview = {
  VERCEL_ENV: "preview",
  VERCEL_URL: "deployment.example",
  SITE_URL: "https://production.example",
};

describe("share origins", () => {
  it("uses only the deployment hostname in Preview", () => {
    expect(shareOrigin(preview)).toBe("https://deployment.example");
    expect(shareOrigin({ ...preview, VERCEL_URL: undefined })).toBeNull();
  });

  it("uses SITE_URL for Production regardless of deployment hostname", () => {
    const production = {
      ...preview,
      VERCEL_ENV: "production",
    };
    expect(shareOrigin(production)).toBe(production.SITE_URL);
    expect(
      shareOrigin({ ...production, SITE_URL: "http://production.example" }),
    ).toBeNull();
    expect(shareOrigin({ ...production, SITE_URL: undefined })).toBeNull();
  });

  it.each([
    "",
    "https://other.example",
    "demo.example/path",
    "user@demo.example",
    "demo.example?q=1",
  ])(
    "does not fall back to Production for an invalid Preview host: %s",
    (VERCEL_URL) => {
      expect(shareOrigin({ ...preview, VERCEL_URL })).toBeNull();
    },
  );

  it("accepts configured origins in development and CI, with HTTP only on loopback", () => {
    const SITE_URL = "http://localhost:3000";
    expect(shareOrigin({ SITE_URL })).toBe(SITE_URL);
    expect(shareOrigin({ SITE_URL, CI: "1" })).toBe(SITE_URL);
    expect(shareOrigin({ SITE_URL, VERCEL_ENV: "development" })).toBe(SITE_URL);
    expect(shareOrigin({ SITE_URL: "http://other.example" })).toBeNull();
    expect(shareOrigin({ SITE_URL: `${SITE_URL}/c/other` })).toBeNull();
  });
});
