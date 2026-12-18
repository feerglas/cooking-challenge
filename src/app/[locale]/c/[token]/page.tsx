import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { readCourses } from "@/challenges/read";
import { shareOrigin } from "@/challenges/sharing";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import { ShareLinkPanel } from "@/components/ShareLinkPanel/ShareLinkPanel";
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
  const heading = t("challengeHeading");
  const showPanel = (await searchParams).created === "1";
  const origin = showPanel ? shareOrigin() : null;
  if (!cards) {
    const retryPath = `/${locale}/c/${token}`;
    return (
      <Screen heading={heading}>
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
      help={{ label: t("safetyHelp"), text: t("safetyWarning") }}
      intro={t("challengeIntro")}
    >
      {origin && <ShareLinkPanel link={`${origin}/c/${token}`} />}
      <div className="cc-create-grid cc-challenge-grid">
        {cards.map((card) => (
          <CourseCard
            key={card.index}
            readOnly
            compactIllustration={Boolean(origin)}
            {...card}
          />
        ))}
      </div>
      {!origin && (
        <a
          href={`/${locale}?from=${encodeURIComponent(token)}`}
          className="cc-btn cc-btn--primary cc-btn--block-phones cc-start-from"
        >
          {t("startFromChallenge")}
        </a>
      )}
    </Screen>
  );
}
