import type { ComponentPropsWithoutRef } from "react";
import "./ErrorMessage.css";

export function ErrorMessage(props: ComponentPropsWithoutRef<"p">) {
  const { className, ...attributes } = props;
  return (
    <p
      {...attributes}
      className={className ? `cc-error ${className}` : "cc-error"}
    />
  );
}
