import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef } from "react";
import { Icon } from "@/components/Icon/Icon";
import "./CourseTabs.css";

interface CourseTabsProps {
  courses: { id: number; label: string; invalid: boolean }[];
  active: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  full: boolean;
}

export function CourseTabs({
  courses,
  active,
  onSelect,
  onAdd,
  full,
}: CourseTabsProps) {
  const ui = useTranslations("ui");
  const tabs = useRef<HTMLDivElement>(null);
  const activeId = courses[active].id;

  // A long name or a narrower window can push the selected tab out of view.
  useLayoutEffect(() => {
    const rail = tabs.current!;
    const tab = rail.children[active] as HTMLElement;
    function revealActive() {
      if (
        tab.offsetLeft < rail.scrollLeft ||
        tab.offsetLeft + tab.offsetWidth > rail.scrollLeft + rail.clientWidth
      ) {
        rail.scrollLeft =
          tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
      }
    }
    revealActive();
    const observer = new ResizeObserver(revealActive);
    observer.observe(rail);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [active, activeId]);

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (active + 1) % courses.length;
        break;
      case "ArrowLeft":
        next = (active + courses.length - 1) % courses.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = courses.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    onSelect(next);
    (tabs.current!.children[next] as HTMLElement).focus();
  }

  return (
    <div className="cc-course-controls">
      <div
        ref={tabs}
        className="cc-tabs"
        role="tablist"
        aria-label={ui("createHeading")}
        onKeyDown={navigate}
      >
        {courses.map(({ id, label, invalid }, i) => (
          <button
            type="button"
            role="tab"
            key={id}
            id={`tab-${id}`}
            title={label}
            aria-selected={active === i}
            aria-controls="active-course"
            tabIndex={active === i ? 0 : -1}
            className={invalid ? "cc-tab-invalid" : undefined}
            onClick={() => onSelect(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="cc-add-course"
        disabled={full}
        onClick={onAdd}
      >
        <Icon name="add" size={18} />
        {ui("addCourse")}
      </button>
    </div>
  );
}
