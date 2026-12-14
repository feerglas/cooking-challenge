"use client";

import { useTranslations } from "next-intl";
import { usePathname, useParams } from "next/navigation";

/**
 * Storybook setup fixture (TASK-5), not a product component. It renders
 * translated text and the mocked next/navigation values, so it proves the
 * provider, the catalogues and the router mocks work at every viewport.
 */
export function Example() {
  const t = useTranslations("Example");
  const pathname = usePathname();
  const params = useParams<{ locale: string }>();

  return (
    <section
      aria-labelledby="example-heading"
      className="mx-auto flex w-full max-w-prose flex-col gap-4 p-6"
    >
      <h1 id="example-heading" className="text-2xl font-bold">
        {t("heading")}
      </h1>
      <p className="text-base">{t("body")}</p>
      <dl className="flex flex-col gap-2 text-base">
        <div className="flex gap-2">
          <dt className="font-semibold">{t("pathnameLabel")}</dt>
          <dd data-testid="example-pathname">{pathname}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold">{t("localeLabel")}</dt>
          <dd data-testid="example-locale">{params.locale}</dd>
        </div>
      </dl>
    </section>
  );
}
