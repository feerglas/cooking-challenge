import { Fragment } from "react";
import type english from "../../../messages/legal/en.json";
import "./LegalDocument.css";

type Copy = typeof english;

const topics = [
  { heading: "visit", body: ["network", "language"] },
  { heading: "create", body: ["input", "saved", "sharing", "abuse"] },
  { heading: "retention", body: ["copies"], pending: ["review", "transfers"] },
  { heading: "rights", body: ["contact", "access"] },
  { heading: "object", body: ["objection"], pending: ["scope"] },
] as const;

function Privacy({ text }: { text: Copy["privacy"] }) {
  return (
    <>
      {topics.map((topic) => (
        <Fragment key={topic.heading}>
          <h3>{text[topic.heading]}</h3>
          {topic.body.map((key) => (
            <p key={key}>{text[key]}</p>
          ))}
          {"pending" in topic &&
            topic.pending.map((key) => (
              <p key={key} className="cc-legal-pending">
                {text[key]}
              </p>
            ))}
        </Fragment>
      ))}
      <a
        referrerPolicy="no-referrer"
        href="https://www.edoeb.admin.ch/en/submitting-a-complaint"
      >
        {text.authority}
      </a>
    </>
  );
}

export function LegalDocument({ copy }: { copy: Copy }) {
  const { notice, safety, liability } = copy;
  // The table of contents and the headings share locale-independent anchors.
  const sections = [
    { id: "privacy", content: <Privacy text={copy.privacy} /> },
    {
      id: "notice",
      content: (
        <>
          <p>{notice.operator}</p>
          <h3>{notice.report}</h3>
          <p>{notice.instructions}</p>
          <address className="cc-legal-pending">
            <p>{notice.name}</p>
            <p>{notice.email}</p>
            <p>{notice.address}</p>
          </address>
        </>
      ),
    },
    {
      id: "liability",
      content: (
        <>
          <p>{liability.limits}</p>
          <p>{liability.law}</p>
        </>
      ),
    },
    {
      id: "safety",
      content: (
        <>
          <p>
            <strong>{safety.priority}</strong>
          </p>
          <p>{safety.allergy}</p>
          <p>{safety.hygiene}</p>
        </>
      ),
    },
  ] as const;

  return (
    <article className="cc-legal">
      <header>
        <p className="cc-legal-draft">{copy.draft}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <nav aria-label={copy.contents} id="contents">
        {sections.map(({ id }) => (
          <a href={`#${id}`} key={id}>
            {copy[id].title}
          </a>
        ))}
      </nav>
      {sections.map(({ id, content }) => (
        <section key={id} aria-labelledby={id}>
          <h2 tabIndex={-1} id={id}>
            {copy[id].title}
          </h2>
          {content}
        </section>
      ))}
    </article>
  );
}
