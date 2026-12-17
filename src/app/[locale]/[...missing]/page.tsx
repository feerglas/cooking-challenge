import { notFound } from "next/navigation";

// Keep unknown URLs in the localized layout, including its legal navigation.
export default function MissingPage() {
  notFound();
}
