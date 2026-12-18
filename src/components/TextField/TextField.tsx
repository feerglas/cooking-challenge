import type { ComponentPropsWithoutRef } from "react";
import "./TextField.css";

export function TextField(props: ComponentPropsWithoutRef<"input">) {
  const { className, type = "text", ...attributes } = props;
  return (
    <input
      {...attributes}
      type={type}
      className={className ? `cc-input ${className}` : "cc-input"}
    />
  );
}
