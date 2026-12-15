import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { LocaleSwitcher } from "@/components/LocaleSwitcher/LocaleSwitcher";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { CHARACTER_IDS } from "@/illustrations/roster";
import { groupCatalogueForLocale } from "@/catalogue/display";
import { getCatalogue, type StoredCatalogue } from "@/db";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

import { CreateForm } from "./create-form";

import "./create.css";

type Props = {
  params: Promise<{ locale: string }>;
};

/**
 * The create screen (TASK-25, doc-5 screen 1): the first real page. The
 * Server Component reads the seeded catalogue through the data-access
 * module and hands localized groups to the client form, which composes
 * the Storybook components. A catalogue read failure keeps the header
 * and shows the localized retry link instead of an empty form.
 */
export default async function LocalePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const activeLocale: Locale = locale;
  const t = await getTranslations({ locale: activeLocale, namespace: "ui" });

  // The catalogue is live data, not a build-time constant: wait for a
  // request before reading it so the page is never prerendered against
  // a build's database.
  await connection();

  let catalogueRows: StoredCatalogue | null = null;
  try {
    const rows = await getCatalogue();
    if (rows.categories.length > 0 && rows.ingredients.length > 0) {
      catalogueRows = rows;
    }
  } catch (error) {
    console.error("catalogue load failed", error);
    catalogueRows = null;
  }

  const display = catalogueRows
    ? groupCatalogueForLocale(catalogueRows, activeLocale)
    : null;

  return (
    <main className="cc-create">
      <div className="cc-create-frame">
        <header className="cc-create-header">
          <Link href="/" locale={activeLocale} className="cc-create-brand">
            {t("brandLead")} <em>{t("brandTail")}</em>
          </Link>
          <LocaleSwitcher />
        </header>

        <h1 className="cc-create-heading">{t("createHeading")}</h1>
        <p className="cc-create-intro">{t("createIntro")}</p>

        {display ? (
          <CreateForm
            locale={activeLocale}
            catalogue={display.groups}
            slugByName={display.slugByName}
            roster={CHARACTER_IDS}
          />
        ) : (
          <div className="cc-create-load-error">
            <ErrorMessage role="alert">{t("catalogueLoadError")}</ErrorMessage>
            <a className="cc-create-retry" href={`/${activeLocale}`}>
              {t("retry")}
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
