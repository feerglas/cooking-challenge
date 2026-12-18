import { useTranslations } from "next-intl";
import { useId, useRef, useLayoutEffect, type ReactNode } from "react";
import { Icon } from "@/components/Icon/Icon";
export function Dialog({
  title,
  children,
  close,
  pending,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  pending?: boolean;
}) {
  const ui = useTranslations("ui");
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="cc-paper cc-dialog"
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) close();
      }}
    >
      <div className="cc-dialog-header">
        <h2 id={heading}>{title}</h2>
        <button
          type="button"
          aria-label={ui("close")}
          onClick={close}
          disabled={pending}
        >
          <Icon name="x" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
