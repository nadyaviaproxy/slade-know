import { useState } from 'react';

export default function GuidelinesGate({ onConfirm }) {
  const [hasConfirmedGuidelines, setHasConfirmedGuidelines] = useState(false);

  return (
    <section className="guidelines-page" aria-labelledby="guidelines-title">
      <div className="guidelines-board">
        <header className="guidelines-header">
          <h1 id="guidelines-title">Guidelines</h1>
        </header>

        <div className="guidelines-content" role="document">
          <p>
            <strong>SLADE / KNOW</strong> is a site for the Slade community produced by the Slade
            community to document processes, techniques, experiments, machinery, failures, and more
            detail around studio practice.
          </p>

          <p>Entries are to be written by current students or staff.</p>

          <p>
            All posts and interactions should remain respectful, and must not include harassment,
            discrimination, intimidation, or hate speech.
          </p>

          <p>
            <strong>WHAT TO SUBMIT?:</strong> Any process relevant to studio practice at the Slade.
            This includes but is not limited to: print, painting, sculpture, film, video, audio,
            coding, digital tools, material handling, and equipment use.
          </p>

          <p>
            Entries do not need to be perfectly written. A methodology with notes about what
            didn&apos;t work is accepted.
          </p>

          <p>
            Examples on how to structure an entry: What is the process? What do you need?
            (materials and software.) Steps in order. What went wrong, or what should people watch
            out for? Where did you learn this, or who taught you this? (Sources and credits)
          </p>
        </div>
      </div>

      <label className="guidelines-confirm">
        <input
          type="checkbox"
          checked={hasConfirmedGuidelines}
          onChange={(event) => setHasConfirmedGuidelines(event.target.checked)}
        />
        <span>
          I have read and understood the SLADE / KNOW guidelines and agree to the conditions. I
          acknowledge that if not followed, my account may be suspended.
        </span>
      </label>

      <button
        className="guidelines-enter"
        type="button"
        disabled={!hasConfirmedGuidelines}
        onClick={onConfirm}
      >
        Enter site
      </button>
    </section>
  );
}
