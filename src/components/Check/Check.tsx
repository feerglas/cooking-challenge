import "./Check.css";

/**
 * The CSS-drawn check mark of doc-6: decorative, always aria-hidden,
 * and coloured by the text it sits beside (currentColor). It never
 * carries meaning on its own - the pressed, checked or copied state
 * does. Shared by the selected chip today; the language switcher and
 * the share panel (TASK-15) import it later.
 */
export function Check() {
  return <span className="cc-check" aria-hidden="true" />;
}
