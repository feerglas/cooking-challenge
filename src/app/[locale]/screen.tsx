import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IngredientArt } from "@/components/IngredientArt/IngredientArt";
import { Tooltip } from "@/components/Tooltip/Tooltip";
import "./create.css";

type ScreenProps = {
  mode?: "creator" | "share" | "viewer";
  heading: string;
  action?: ReactNode;
  help?: { label: string; text: string };
  intro?: string;
  children: ReactNode;
};

export function Screen({
  mode = "creator",
  heading,
  action,
  help,
  intro,
  children,
}: ScreenProps) {
  const ui = useTranslations("ui");
  return (
    <div className={`cc-screen cc-screen-${mode}`}>
      <div className="cc-poster">
        <div className="cc-wordmark">
          {ui("brandLead")}{" "}
          <span>
            {ui("brandTail")}
            <i>!</i>
          </span>
        </div>
        {mode === "creator" ? (
          <div className="cc-runners" />
        ) : (
          <div className="cc-pair" aria-hidden="true">
            {(mode === "share"
              ? ["strawberry", "bread"]
              : ["broccoli", "lemon"]
            ).map((slug) => (
              <IngredientArt slug={slug} name={slug} key={slug} />
            ))}
          </div>
        )}
        <p>{ui(`${mode}Tagline`)}</p>
      </div>
      <div className="cc-paper">
        <div className="cc-create-title">
          <h1 className="cc-create-heading">{heading}</h1>
          {help && <Tooltip {...help} />}
          {action}
        </div>
        {intro && <p className="cc-create-intro">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

type LoadErrorProps = { message: string; retry: string; href: string };

export function LoadError({ message, retry, href }: LoadErrorProps) {
  return (
    <div className="cc-create-load-error">
      <ErrorMessage role="alert">{message}</ErrorMessage>
      <a href={href} className="cc-create-retry">
        {retry}
      </a>
    </div>
  );
}
