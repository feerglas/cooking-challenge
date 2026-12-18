"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Check } from "@/components/Check/Check";
import { Icon } from "@/components/Icon/Icon";
import "./ShareLinkPanel.css";

export interface ShareLinkPanelProps {
  link: string;
}

export type ShareCopyState = "ready" | "failed" | "copied";

// Keep this panel mounted, but make a reload show the recipient's view.
function consumeCreationFlag() {
  const address = new URL(window.location.href);
  const query = address.searchParams;
  if (query.get("created") === "1") {
    query.delete("created");
    window.history.replaceState(null, "", address);
  }
}

function CopyControl({ link }: ShareLinkPanelProps) {
  const ui = useTranslations("ui");
  const [result, setResult] = useState<ShareCopyState>("ready");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <div className="cc-copy" aria-live="polite">
      <div className="cc-panel-url">
        <Icon name="link" size={18} />
        <span>{link}</span>
      </div>
      <Button variant="share" onClick={copyLink}>
        {result === "copied" && (
          <>
            <span className="cc-anim-copy-confirm">
              <Check />
            </span>{" "}
          </>
        )}
        {result === "copied" ? ui("copied") : ui("copyLink")}
      </Button>
      {result === "failed" && <ErrorMessage>{ui("copyFailed")}</ErrorMessage>}
    </div>
  );
}

export function ShareLinkPanel({ link }: ShareLinkPanelProps) {
  useEffect(consumeCreationFlag, []);
  const ui = useTranslations("ui");
  return (
    <aside className="cc-panel">
      <p>
        {ui("shareBody")} {ui("sharingNotice")}
      </p>
      <CopyControl link={link} />
      <p className="cc-panel-text">{ui("shareKeep")}</p>
    </aside>
  );
}
