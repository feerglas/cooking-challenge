import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { createChallengeAction } from "@/challenges/actions";
import type { CourseErrorMessages } from "@/challenges/create";
import type { DraftCourse } from "./course-draft";

type Problems = Record<number, CourseErrorMessages>;
type Feedback = {
  message?: string;
  problems: Problems;
  focus?: { index: number; selector: string };
};

// Bind positional errors to the submitted cards, so removing one card
// never moves its messages onto the next.
function validation(
  courses: DraftCourse[],
  errors: CourseErrorMessages[] = [],
): Feedback {
  const feedback: Feedback = { problems: {} };
  courses.forEach(({ id }, index) => {
    const problem = errors[index];
    if (!problem?.ingredientError && !problem?.nameError) return;
    feedback.problems[id] = problem;
    feedback.focus ??= {
      index,
      selector: problem.nameError ? "input" : "button.cc-card-toggle",
    };
  });
  return feedback;
}

export function useCreation(courses: DraftCourse[]) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, run] = useTransition();
  const [{ problems, message, focus }, setFeedback] = useState<Feedback>({
    problems: {},
  });

  // Wait until aria-describedby and the message are both in the document.
  useEffect(() => {
    if (!focus) return;
    const selector = `[data-course-index="${focus.index}"] ${focus.selector}`;
    form.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [focus]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(async () => {
      const response = await createChallengeAction({ status: "idle" }, data);
      if (response.status === "error") {
        setFeedback({
          ...validation(courses, response.courseErrors),
          message: response.formError,
        });
      } else {
        setFeedback({ problems: {} });
      }
    });
  }

  function clear(id: number, field: keyof CourseErrorMessages) {
    setFeedback((current) => {
      const card = current.problems[id];
      if (!card?.[field]) return current;
      return {
        ...current,
        problems: {
          ...current.problems,
          [id]: { ...card, [field]: undefined },
        },
      };
    });
  }

  return { form, submit, pending, message, problems, clear };
}
