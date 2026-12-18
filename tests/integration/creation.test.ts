import { createHash } from "node:crypto";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { seedCatalogueFromFile } from "@/catalogue/seed";
import { createChallenge } from "@/challenges/create";
import {
  hashClientIp,
  RATE_LIMIT_MAX_CREATIONS,
} from "@/challenges/rate-limit";
import { getChallengeByShareToken, recordRateLimitHit } from "@/db";
import { CHARACTER_IDS } from "@/illustrations/roster";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import fr from "../../messages/fr.json";
import it from "../../messages/it.json";
import { setupDatabase } from "./database";

const sql = setupDatabase();
const messages = { en, de, fr, it };
const locales = ["en", "de", "fr", "it"] as const;
const salt = "integration-only";
const client = "203.0.113.10";
const tomato = { kind: "catalogue", slug: "tomato" };
const starter = { name: "First", illustration: "auto", ingredients: [tomato] };
const now = new Date("2030-06-03T12:30:00Z");

beforeAll(async () => {
  await seedCatalogueFromFile();
});
beforeEach(() => {
  vi.stubEnv("RATE_LIMIT_SALT", salt);
  vi.stubEnv("SITE_URL", "http://localhost:3000");
  vi.stubEnv("VERCEL", undefined);
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("VERCEL_URL", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

function request() {
  return new Headers({
    origin: "http://localhost:3000",
    host: "localhost:3000",
    "x-forwarded-for": client,
  });
}

function submit({
  locale = "en",
  headers = request(),
  at = now,
  courses = [starter],
}: {
  locale?: string;
  headers?: Headers;
  at?: Date;
  courses?: unknown[] | string;
} = {}) {
  const form = new FormData();
  form.set("locale", locale);
  form.set(
    "payload",
    typeof courses === "string" ? courses : JSON.stringify({ courses }),
  );
  return createChallenge({ status: "idle" }, form, headers, at);
}

async function expectNoWrites() {
  expect(await sql`select * from challenges`).toHaveLength(0);
  expect(await sql`select * from rate_limit_windows`).toHaveLength(0);
}

test("one submitted menu has one token and immutable, concrete illustration choices", async () => {
  const result = await submit({
    courses: [
      {
        ...starter,
        illustration: "toast",
        ingredients: [tomato, { kind: "custom", name: "  smoked salt  " }],
      },
      {
        ...starter,
        name: "Main",
        ingredients: [tomato, { kind: "custom", name: "barley" }],
      },
    ],
  });
  const rows = await sql`select share_token from challenges`;
  expect(rows).toHaveLength(1);
  const token = rows[0].share_token;
  expect(token).toMatch(/^[A-Z2-7]{26}$/);
  expect(result).toEqual({
    status: "success",
    locale: "en",
    shareToken: token,
  });
  const saved = await getChallengeByShareToken(token);
  const auto = saved?.courses[1].illustrationId;
  expect(CHARACTER_IDS).toContain(auto);
  expect(auto).not.toBe("auto");
  const linked = { position: 1, catalogueSlug: "tomato", name: null };
  expect(saved?.courses).toEqual([
    {
      position: 1,
      name: "First",
      illustrationId: "toast",
      ingredients: [
        linked,
        { position: 2, catalogueSlug: null, name: "smoked salt" },
      ],
    },
    {
      position: 2,
      name: "Main",
      illustrationId: auto,
      ingredients: [
        linked,
        { position: 2, catalogueSlug: null, name: "barley" },
      ],
    },
  ]);
  expect(await getChallengeByShareToken(token)).toEqual(saved);
});

test("identical requests receive independent addresses and both resolve Auto", async () => {
  const first = await submit();
  const next = await submit();
  if (first.status !== "success" || next.status !== "success")
    throw new Error("Creation failed");
  expect(next.shareToken).not.toBe(first.shareToken);
  for (const { shareToken } of [first, next]) {
    const saved = await getChallengeByShareToken(shareToken);
    expect(CHARACTER_IDS).toContain(saved?.courses[0].illustrationId);
  }
});

test.each(locales)(
  "reports course, illustration and ingredient errors in %s without spending a slot",
  async (locale) => {
    const { ui } = messages[locale];
    const reject = async (courses: unknown[], error: object) => {
      expect(await submit({ courses, locale })).toEqual({
        status: "error",
        ...error,
      });
      await expectNoWrites();
    };
    await reject([], { formError: ui.addAtLeastOneCourse });
    await reject(Array(11).fill(starter), { formError: ui.courseLimitNote });
    for (const name of ["", "   ", "\t\n "]) {
      await reject([{ ...starter, name }], {
        courseErrors: [{ nameError: ui.courseNameError }],
      });
    }
    for (const illustration of ["banana", "", "TOMATO"]) {
      await reject([{ ...starter, illustration }], {
        formError: ui.illustrationError,
      });
    }
    const six = Array.from({ length: 6 }, (_, i) => ({
      kind: "custom",
      name: `item ${i}`,
    }));
    await reject([{ ...starter, ingredients: [] }], {
      courseErrors: [{ ingredientError: ui.courseIngredientError }],
    });
    await reject([{ ...starter, ingredients: six }], {
      courseErrors: [{ ingredientError: ui.ingredientLimitNote }],
    });
  },
);

test("rejects duplicate labels across sources, unknown slugs and malformed JSON", async () => {
  const duplicate = [tomato, { kind: "custom", name: "Tomato" }];
  expect(
    await submit({ courses: [{ ...starter, ingredients: duplicate }] }),
  ).toEqual({
    status: "error",
    courseErrors: [{ ingredientError: en.ui.duplicateIngredient }],
  });
  const unknown = [
    { ...starter, ingredients: [{ kind: "catalogue", slug: "absent" }] },
  ];
  for (const courses of [unknown, "not json"]) {
    expect(await submit({ courses })).toEqual({
      status: "error",
      formError: en.ui.createFailed,
    });
  }
  await expectNoWrites();
});

test.each(locales)(
  "refuses absent, null, malformed and cross-site origins in %s",
  async (locale) => {
    for (const origin of [
      null,
      "null",
      "http://localhost:3000/path",
      "https://other.example",
    ]) {
      const headers = request();
      if (origin === null) headers.delete("origin");
      else headers.set("origin", origin);
      expect(await submit({ headers, locale })).toEqual({
        status: "error",
        formError: messages[locale].ui.createFailed,
      });
      await expectNoWrites();
    }
  },
);

test.each(locales)(
  "ten creations per hour; refusal in %s leaves rows unchanged",
  async (locale) => {
    expect(RATE_LIMIT_MAX_CREATIONS).toBe(10);
    for (let count = 1; count <= RATE_LIMIT_MAX_CREATIONS; count++) {
      expect((await submit({ locale })).status).toBe("success");
      expect(await sql`select id from challenges`).toHaveLength(count);
    }
    const snapshot = async () => ({
      challenges: await sql`select id from challenges order by id`,
      counters: await sql`select * from rate_limit_windows`,
    });
    const before = await snapshot();
    expect(await submit({ locale })).toEqual({
      status: "error",
      formError: messages[locale].ui.rateLimitError,
    });
    expect(await snapshot()).toEqual(before);
    expect(
      (await submit({ locale, at: new Date("2030-06-03T13:00:00Z") })).status,
    ).toBe("success");
  },
);

test("stores only the salted SHA-256 client digest and expires old windows on success", async () => {
  const recent = new Date("2030-06-03T11:00:00Z");
  await recordRateLimitHit({
    ipHash: "a".repeat(64),
    windowStart: new Date("2030-06-03T09:00:00Z"),
  });
  await recordRateLimitHit({ ipHash: "b".repeat(64), windowStart: recent });
  expect((await submit()).status).toBe("success");
  const rows =
    await sql`select * from rate_limit_windows order by window_start`;
  const digest = createHash("sha256")
    .update(salt + client)
    .digest("hex");
  expect(rows).toHaveLength(2);
  expect(rows[0]).toEqual({
    ip_hash: "b".repeat(64),
    window_start: recent,
    hits: 1,
  });
  expect(rows[1]).toEqual({
    ip_hash: digest,
    window_start: new Date("2030-06-03T12:00:00Z"),
    hits: 1,
  });
  expect(JSON.stringify(rows)).not.toContain(client);
});

test("preview requires a configured deployment URL; standalone production uses its site URL", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("VERCEL_ENV", "preview");
  const host = "cooking-preview.vercel.app";
  const headers = new Headers({
    host,
    origin: `https://${host}`,
    "x-forwarded-host": host,
    "x-forwarded-proto": "https",
    "x-forwarded-for": client,
  });
  expect((await submit({ headers })).status).toBe("error");
  await expectNoWrites();
  vi.stubEnv("VERCEL_URL", host);
  expect((await submit({ headers })).status).toBe("success");
  vi.stubEnv("VERCEL", undefined);
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("VERCEL_URL", undefined);
  vi.stubEnv("SITE_URL", "https://cooking.example");
  headers.delete("x-forwarded-host");
  headers.set("host", "cooking.example");
  headers.set("origin", "https://cooking.example");
  expect((await submit({ headers })).status).toBe("success");
  expect(await sql`select id from challenges`).toHaveLength(2);
});

test("direct development requests use the salted loopback key", async () => {
  vi.stubEnv("NODE_ENV", "development");
  const headers = request();
  headers.delete("x-forwarded-for");
  const result = await submit({ headers });
  const saved = await sql`select share_token from challenges`;
  expect(saved).toHaveLength(1);
  expect(result).toEqual({
    status: "success",
    locale: "en",
    shareToken: saved[0].share_token,
  });
  const counters = await sql`select ip_hash from rate_limit_windows`;
  expect(counters.map((row) => row.ip_hash)).toEqual([
    hashClientIp("127.0.0.1", salt),
  ]);
});

test("production fails closed on a missing client address or salt", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const headers = request();
  headers.delete("x-forwarded-for");
  const failure = { status: "error", formError: en.ui.createFailed };
  expect(await submit({ headers })).toEqual(failure);
  vi.stubEnv("RATE_LIMIT_SALT", undefined);
  expect(await submit()).toEqual(failure);
  await expectNoWrites();
});
