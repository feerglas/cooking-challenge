export const origin = "http://127.0.0.1:3000";

export const screens = {
  "small-phone": { width: 360, height: 800 },
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1280, height: 800 },
  desktop: { width: 1536, height: 960 },
};

export function databaseURL() {
  const url = process.env.DATABASE_URL;
  if (
    !url ||
    !/^postgres(?:ql)?:\/\/postgres(?::[^@/?#\s]*)?@e2e-db:5432\/cooking_challenge$/.test(
      url,
    )
  ) {
    throw new Error("Browser tests require the disposable e2e-db database");
  }
  return url;
}

export default function checkEnvironment() {
  databaseURL();
  if (process.env.SITE_URL !== origin) {
    throw new Error(`Browser tests require SITE_URL=${origin}`);
  }
}
