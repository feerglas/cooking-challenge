import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LocalePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("HomePage");
  const otherLocales = routing.locales.filter((item) => item !== locale);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="max-w-md">{t("welcome")}</p>
      <nav
        aria-label={t("switchLocale")}
        className="flex flex-wrap justify-center gap-2"
      >
        {otherLocales.map((other) => (
          <Link
            href="/"
            key={other}
            locale={other}
            className="rounded-md border border-current px-4 py-3 text-base underline-offset-4 hover:underline"
          >
            {other}
          </Link>
        ))}
      </nav>
    </main>
  );
}
