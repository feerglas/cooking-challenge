import type { ReactNode } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Tooltip } from "@/components/Tooltip/Tooltip";
import "./create.css";

type ScreenProps = {
  heading: string;
  help?: { label: string; text: string };
  intro?: string;
  children: ReactNode;
};

export function Screen({ heading, help, intro, children }: ScreenProps) {
  return (
    <>
      <div className="cc-create-title">
        <h1 className="cc-create-heading">{heading}</h1>
        {help && <Tooltip {...help} />}
      </div>
      {intro && <p className="cc-create-intro">{intro}</p>}
      {children}
    </>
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
