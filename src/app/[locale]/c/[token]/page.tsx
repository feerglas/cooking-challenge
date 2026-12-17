import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { readCourses } from "@/challenges/read";
import { shareOrigin } from "@/challenges/sharing";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import "@/components/Button/Button.css";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { ShareLinkPanel } from "@/components/ShareLinkPanel/ShareLinkPanel";
import { Tooltip } from "@/components/Tooltip/Tooltip";
import { routing } from "@/i18n/routing";
import "../../create.css";
import "./challenge.css";

type Props = {
  params: Promise<{ locale: string; token: string }>;
  searchParams: Promise<{ created?: string | string[] }>;
};

export const metadata = { robots: { index: false, follow: false } };

export default async function ChallengePage({ params, searchParams }: Props) {
  const { locale, token } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  await connection();

  // Do not stream a loading fallback before we know the real HTTP status.
  const courses = await readCourses(token, locale).catch(() => undefined);
  if (courses === null) notFound();
  const t = await getTranslations({ locale, namespace: "ui" });
  // A presentation hint only. It grants no access and is never copied.
  const origin = (await searchParams).created === "1" ? shareOrigin() : null;
  return (
    <>
      <div className="cc-create-title">
        <h1 className="cc-create-heading">{t("challengeHeading")}</h1>
        {courses && (
          <Tooltip label={t("safetyHelp")} text={t("safetyWarning")} />
        )}
      </div>
      {courses ? (
        <>
          <p className="cc-create-intro">{t("challengeIntro")}</p>
          {origin && <ShareLinkPanel link={`${origin}/c/${token}`} />}
          <div className="cc-create-grid cc-challenge-grid">
            {courses.map((course) => (
              <CourseCard
                key={course.index}
                {...course}
                readOnly
                compactIllustration={Boolean(origin)}
              />
            ))}
          </div>
          {origin ? null : (
            <a
              className="cc-btn cc-btn--primary cc-btn--block-phones cc-start-from"
              href={`/${locale}?from=${encodeURIComponent(token)}`}
            >
              {t("startFromChallenge")}
            </a>
          )}
        </>
      ) : (
        <div className="cc-create-load-error">
          <ErrorMessage role="alert">{t("challengeLoadError")}</ErrorMessage>
          <a
            className="cc-create-retry"
            href={`/${locale}/c/${token}${origin ? "?created=1" : ""}`}
          >
            {t("retry")}
          </a>
        </div>
      )}
    </>
  );
}
