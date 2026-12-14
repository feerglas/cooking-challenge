"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "../Button/Button";
import { Check } from "../Check/Check";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";

import "./ShareLinkPanel.css";

/** The panel's announced state after the creator taps Copy link. */
export type ShareCopyState = "ready" | "copied" | "failed";

export interface ShareLinkPanelProps {
  /**
   * The finished link, exactly as the creation write returned it; the
   * panel never builds it. The URL is the challenge's only secret, so
   * the block selects all on touch for the manual way out of a failed
   * copy (doc-5).
   */
  link: string;
}

/**
 * The share panel of the challenge view, just created (TASK-15):
 * presentational, the link arrives as a prop. Copying uses the
 * browser's clipboard and announces the outcome - Copied with its
 * check, or the failed message - through an aria-live polite region,
 * so a screen-reader user hears it without hunting for the change.
 */
export function ShareLinkPanel({ link }: ShareLinkPanelProps) {
  const t = useTranslations("ui");
  const [copyState, setCopyState] = useState<ShareCopyState>("ready");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <aside className="cc-panel">
      <h2 className="cc-panel-heading">{t("shareHeading")}</h2>
      <p className="cc-panel-text">{t("shareBody")}</p>
      <div className="cc-panel-url">{link}</div>
      {/* The feedback line is announced, not only shown (doc-5). */}
      <div aria-live="polite" className="flex flex-col gap-2">
        <Button variant="share" fullWidth onClick={copy}>
          {copyState === "copied" ? (
            <>
              <span className="cc-anim-copy-confirm">
                <Check />
              </span>{" "}
              {t("copied")}
            </>
          ) : (
            t("copyLink")
          )}
        </Button>
        {copyState === "failed" && (
          <ErrorMessage>{t("copyFailed")}</ErrorMessage>
        )}
      </div>
      <p className="cc-panel-text">{t("shareKeep")}</p>
    </aside>
  );
}
