import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { readCourses } from "@/challenges/read";
import { shareOrigin } from "@/challenges/sharing";
import { Icon } from "@/components/Icon/Icon";
import { MenuList } from "@/components/MenuList/MenuList";
import { ShareLinkPanel } from "@/components/ShareLinkPanel/ShareLinkPanel";
import { Link } from "@/i18n/navigation";
import "@/components/Button/Button.css";
import { activateLocale } from "../../page-locale";
import { LoadError, Screen } from "../../screen";
import "./challenge.css";

export const metadata = { robots: { follow: false, index: false } };

type ShareRoute = {
  params: Promise<{ token: string; locale: string }>;
  searchParams: Promise<{ created?: string | string[] }>;
};

export default async function ChallengePage({
  params,
  searchParams,
}: ShareRoute) {
  const route = await params;
  const { token } = route;
  const locale = activateLocale(route.locale);
  await connection();

  // A missing challenge is a 404. Only a failed read offers a retry.
  const cards = await readCourses(token, locale).catch(() => undefined);
  if (cards === null) return notFound();

  const t = await getTranslations({ namespace: "ui", locale });
  const showPanel = (await searchParams).created === "1";
  const origin = showPanel ? shareOrigin() : null;
  const mode = origin ? "share" : "viewer";
  const heading = t(origin ? "shareHeading" : "challengeHeading");
  if (!cards) {
    const retryPath = `/${locale}/c/${token}`;
    return (
      <Screen heading={heading} mode={mode}>
        <LoadError
          href={origin ? `${retryPath}?created=1` : retryPath}
          message={t("challengeLoadError")}
          retry={t("retry")}
        />
      </Screen>
    );
  }

  return (
    <Screen
      heading={heading}
      mode={mode}
      action={
        origin && (
          <span className="cc-ready">
            <Icon name="tick" />
          </span>
        )
      }
      intro={origin ? undefined : t("challengeIntro")}
    >
      {origin && <ShareLinkPanel link={`${origin}/c/${token}`} />}
      <MenuList courses={cards} compact={!!origin} />
      <details className="cc-safety">
        <summary>{t("safetyHelp")}</summary>
        <p>{t("safetyWarning")}</p>
      </details>
      {origin ? (
        <Link
          locale={locale}
          href={`/c/${token}`}
          className="cc-btn cc-btn--secondary cc-btn--block cc-recipient"
        >
          {t("viewRecipient")} <Icon name="arrow" />
        </Link>
      ) : (
        <Link
          locale={locale}
          href={`/?from=${encodeURIComponent(token)}`}
          className="cc-btn cc-btn--primary cc-btn--block cc-start-from"
        >
          {t("startFromChallenge")} <Icon name="arrow" />
        </Link>
      )}
    </Screen>
  );
}
