import type { ComponentPropsWithRef } from "react";
import "./TextField.css";

export function TextField(props: ComponentPropsWithRef<"input">) {
  const { className, type = "text", ...attributes } = props;
  return (
    <input
      {...attributes}
      type={type}
      className={className ? `cc-input ${className}` : "cc-input"}
    />
  );
}
