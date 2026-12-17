import type en from "../../../messages/legal/en.json";
import "./LegalDocument.css";

// Stable fragment IDs across languages: the switcher preserves the hash.
const sections = ["privacy", "notice", "liability", "safety"] as const;

export function LegalDocument({ copy }: { copy: typeof en }) {
  const { privacy, notice, liability, safety } = copy;
  return (
    <article className="cc-legal">
      <header>
        <p className="cc-legal-draft">{copy.draft}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <nav id="contents" aria-label={copy.contents}>
        {sections.map((id) => (
          <a key={id} href={`#${id}`}>
            {copy[id].title}
          </a>
        ))}
      </nav>
      <section aria-labelledby="privacy">
        <h2 id="privacy" tabIndex={-1}>
          {privacy.title}
        </h2>
        <h3>{privacy.visit}</h3>
        <p>{privacy.network}</p>
        <p>{privacy.language}</p>
        <h3>{privacy.create}</h3>
        <p>{privacy.input}</p>
        <p>{privacy.saved}</p>
        <p>{privacy.sharing}</p>
        <p>{privacy.abuse}</p>
        <h3>{privacy.retention}</h3>
        <p>{privacy.copies}</p>
        <p className="cc-legal-pending">{privacy.review}</p>
        <p className="cc-legal-pending">{privacy.transfers}</p>
        <h3>{privacy.rights}</h3>
        <p>{privacy.contact}</p>
        <p>{privacy.access}</p>
        <h3>{privacy.object}</h3>
        <p>{privacy.objection}</p>
        <p className="cc-legal-pending">{privacy.scope}</p>
        <a
          href="https://www.edoeb.admin.ch/en/submitting-a-complaint"
          referrerPolicy="no-referrer"
        >
          {privacy.authority}
        </a>
      </section>
      <section aria-labelledby="notice">
        <h2 id="notice" tabIndex={-1}>
          {notice.title}
        </h2>
        <p>{notice.operator}</p>
        <h3>{notice.report}</h3>
        <p>{notice.instructions}</p>
        <address className="cc-legal-pending">
          <p>{notice.name}</p>
          <p>{notice.email}</p>
          <p>{notice.address}</p>
        </address>
      </section>
      <section aria-labelledby="liability">
        <h2 id="liability" tabIndex={-1}>
          {liability.title}
        </h2>
        <p>{liability.limits}</p>
        <p>{liability.law}</p>
      </section>
      <section aria-labelledby="safety">
        <h2 id="safety" tabIndex={-1}>
          {safety.title}
        </h2>
        <p>
          <strong>{safety.priority}</strong>
        </p>
        <p>{safety.allergy}</p>
        <p>{safety.hygiene}</p>
      </section>
    </article>
  );
}
