import { notFound } from "next/navigation";

// Match here so an unknown path still inherits its language and navigation.
export default function MissingPage(): never {
  return notFound();
}
