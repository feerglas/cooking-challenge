import { useTranslations } from "next-intl";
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
      selector: problem.nameError
        ? 'input[type="text"]'
        : 'input[type="search"]',
    };
  });
  return feedback;
}

export function useCreation(
  courses: DraftCourse[],
  activate: (index: number) => void,
) {
  const ui = useTranslations("ui");
  const [review, setReview] = useState(false);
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

  function report(feedback: Feedback) {
    if (feedback.focus) activate(feedback.focus.index);
    setFeedback(feedback);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!review) {
      const feedback = validation(
        courses,
        courses.map(({ name, ingredients }) => ({
          nameError: !name.trim() ? ui("courseNameError") : undefined,
          ingredientError: !ingredients.length
            ? ui("courseIngredientError")
            : undefined,
        })),
      );
      report(feedback);
      if (!feedback.focus) setReview(true);
      return;
    }
    const data = new FormData(event.currentTarget);
    run(async () => {
      const response = await createChallengeAction({ status: "idle" }, data);
      setReview(false);
      if (response.status === "error") {
        report({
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

  return { form, submit, pending, message, problems, clear, review, setReview };
}
