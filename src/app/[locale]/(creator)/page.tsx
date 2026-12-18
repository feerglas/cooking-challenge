import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { groupCatalogueForLocale } from "@/catalogue/display";
import { readPrefill } from "@/challenges/read";
import { Button } from "@/components/Button/Button";
import { Icon } from "@/components/Icon/Icon";
import { getCatalogue } from "@/db";
import type { Locale } from "@/i18n/routing";
import { CreateForm } from "../create-form";
import { activateLocale, type LocalizedRoute } from "../page-locale";
import { LoadError, Screen } from "../screen";

type CreatorRoute = LocalizedRoute & {
  searchParams?: Promise<{ from?: string | string[] }>;
};

async function catalogueFor(locale: Locale) {
  await connection();
  let rows;
  try {
    rows = await getCatalogue();
    if (!rows.categories.length || !rows.ingredients.length) return null;
  } catch {
    return null;
  }
  return groupCatalogueForLocale(rows, locale);
}

async function startingCourses(locale: Locale, source?: string | string[]) {
  const token = Array.isArray(source) ? source[0] : source;
  if (!token) return;

  // A missing or unavailable source must not prevent starting from scratch.
  try {
    return (await readPrefill(token, locale)) ?? undefined;
  } catch {
    return undefined;
  }
}

export default async function LocalePage({
  params,
  searchParams,
}: CreatorRoute) {
  const locale = activateLocale((await params).locale);
  const t = await getTranslations({ namespace: "ui", locale });
  const catalogue = await catalogueFor(locale);
  const initialCourses = catalogue
    ? await startingCourses(locale, (await searchParams)?.from)
    : undefined;

  const help = catalogue
    ? {
        label: t("creatorHelp"),
        text: [t("entryWarning"), t("safetyWarning")].join("\n\n"),
      }
    : undefined;

  return (
    <Screen
      heading={t("createHeading")}
      help={help}
      action={
        catalogue && (
          <Button type="submit" form="cc-create" variant="primary">
            {t("preview")} <Icon name="arrow" />
          </Button>
        )
      }
    >
      {catalogue ? (
        <CreateForm
          catalogue={catalogue.groups}
          slugByName={catalogue.slugByName}
          locale={locale}
          initialCourses={initialCourses}
        />
      ) : (
        <LoadError
          href={`/${locale}`}
          message={t("catalogueLoadError")}
          retry={t("retry")}
        />
      )}
    </Screen>
  );
}
