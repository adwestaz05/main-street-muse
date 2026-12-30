import Link from 'next/link';

// Owner access explainer — "Your page, your key. No password to forget."
// Adapted from the approved magic-link explainer preview. Honest by design:
// the edit code is the key today; the magic link arrives with the owner dashboard.

const NAVY = '#1B2A4A';
const NAVY_DEEP = '#101A2E';
const COPPER = '#9A4E20'; // copper, dark enough for text on light backgrounds
const BRASS = '#C9973F';
const SILVER_BLUE = '#F2F5F8';
const MIST = '#E4EBF2';
const BORDER = '#D5DEE8';
const BODY = '#43536A';
const serif = "Georgia, 'Times New Roman', serif";

const iconProps = {
  width: 44,
  height: 44,
  viewBox: '0 0 24 24',
  fill: 'none',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const KeyIcon = ({ stroke }: { stroke: string }) => (
  <svg {...iconProps} stroke={stroke}>
    <circle cx="8" cy="15" r="4" />
    <path d="M11 12l9-9M17 6l3 3M14 9l2 2" />
  </svg>
);

const LockIcon = ({ stroke }: { stroke: string }) => (
  <svg {...iconProps} stroke={stroke}>
    <rect x="5" y="10" width="14" height="10" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
  </svg>
);

const RefreshIcon = ({ stroke }: { stroke: string }) => (
  <svg {...iconProps} stroke={stroke}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5" />
  </svg>
);

const TILES = [
  {
    Icon: KeyIcon,
    accent: NAVY,
    title: 'Scoped to your shop',
    body: 'Your code edits your page only. It cannot open another shop, your payment details, or anyone else’s information.',
  },
  {
    Icon: LockIcon,
    accent: COPPER,
    title: 'Stored scrambled',
    body: 'We never store your code in readable form — only a scrambled (hashed) fingerprint of it. Even our team cannot read your code back to you.',
  },
  {
    Icon: RefreshIcon,
    accent: BRASS,
    title: 'Replaceable anytime',
    body: 'Shared it with a former employee, or just want a fresh one? Ask us and we issue a new code — the old one stops working.',
  },
];

const STEPS = [
  {
    title: 'We verify it’s you',
    body: 'Claim your listing and we confirm ownership before any key is issued.',
  },
  {
    title: 'Your key arrives by email',
    body: 'Your edit link and private code, sent only to the owner email on file.',
  },
  {
    title: 'Edit in about 30 seconds',
    body: 'Specials, hours, photos, menu — from your phone, between customers.',
  },
];

function HonestLimits({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{
        background: 'white',
        border: `2px solid ${COPPER}`,
        borderRadius: 6,
        padding: compact ? '20px 18px' : '28px 24px',
        textAlign: 'left',
      }}
    >
      <h3
        style={{
          fontFamily: serif,
          color: NAVY_DEEP,
          fontSize: compact ? 21 : 26,
          textAlign: 'center',
          margin: '0 0 14px',
        }}
      >
        The honest part
      </h3>
      <ul
        style={{
          maxWidth: 760,
          margin: '0 auto',
          lineHeight: 1.65,
          color: BODY,
          paddingLeft: 22,
          fontSize: compact ? 15 : 16,
        }}
      >
        <li>
          <strong style={{ color: NAVY_DEEP }}>Your code is a key.</strong> Anyone holding it can
          edit your page, so treat it like the shop key — don’t post it, and don’t forward the
          email.
        </li>
        <li>
          <strong style={{ color: NAVY_DEEP }}>We will never ask for it.</strong> No one from Main
          &amp; Muse needs your code to help you. If someone asks, it isn’t us.
        </li>
        <li>
          <strong style={{ color: NAVY_DEEP }}>Lost it?</strong> We can’t recover the old code
          (that’s by design) — we verify you and issue a new one, and the old one dies.{' '}
          <Link href="/contact" style={{ color: COPPER, fontWeight: 700 }}>
            Ask for a new code
          </Link>
          .
        </li>
        <li>
          <strong style={{ color: NAVY_DEEP }}>Coming with your owner dashboard:</strong> a private
          magic link sent to your email when you want in — no code to type, and the link expires
          instead of living forever in your inbox. Until it launches, your edit code is the key,
          and we’ll say so plainly.
        </li>
      </ul>
    </div>
  );
}

/** Full owner-access section — for pricing / welcome / trust surfaces. */
export function OwnerKeySection() {
  return (
    <section
      aria-labelledby="owner-key-heading"
      style={{
        background: SILVER_BLUE,
        color: '#2E3440',
        textAlign: 'center',
        padding: '44px 20px 48px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ maxWidth: 1060, margin: '0 auto' }}>
        <p
          style={{
            letterSpacing: 3,
            fontSize: 12,
            fontWeight: 800,
            color: COPPER,
            margin: '0 0 10px',
          }}
        >
          OWNER ACCESS · PLAIN AND SIMPLE
        </p>
        <h2
          id="owner-key-heading"
          style={{
            fontFamily: serif,
            color: NAVY_DEEP,
            fontSize: 'clamp(32px, 6vw, 52px)',
            lineHeight: 1.08,
            margin: '0 auto 16px',
            maxWidth: 780,
          }}
        >
          Your page, your key.
          <br />
          No password to forget.
        </h2>
        <p
          style={{
            fontSize: 19,
            lineHeight: 1.55,
            color: BODY,
            maxWidth: 720,
            margin: '0 auto',
          }}
        >
          Between customers, change today’s special from your phone. One private key opens your
          shop’s page — and only your shop’s page.
        </p>

        <div
          style={{
            background: NAVY_DEEP,
            color: MIST,
            borderRadius: 6,
            padding: '34px 24px',
            margin: '34px 0 22px',
          }}
        >
          <p
            style={{
              fontSize: 12,
              letterSpacing: 2,
              color: '#FFD9A8',
              fontWeight: 700,
              margin: 0,
            }}
          >
            SAMPLE KEY — NOT A REAL CODE
          </p>
          <div
            style={{
              display: 'inline-block',
              background: 'white',
              color: NAVY_DEEP,
              border: `2px solid ${BRASS}`,
              borderRadius: 6,
              padding: '14px 22px',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 20,
              letterSpacing: 1,
              margin: '18px 0 14px',
              maxWidth: '100%',
              boxSizing: 'border-box',
              overflowWrap: 'anywhere',
            }}
          >
            maple-river-4821
          </div>
          <h3 style={{ fontFamily: serif, fontSize: 30, margin: '0 0 8px' }}>One key, one shop</h3>
          <p style={{ color: '#B9C7D8', lineHeight: 1.55, maxWidth: 640, margin: '0 auto' }}>
            When your Premium page is set up, we send your private owner edit code to your email.
            Type it on your edit page, make your change, save. That’s the whole sign-in.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
            margin: '0 0 30px',
          }}
        >
          {TILES.map(({ Icon, accent, title, body }) => (
            <article
              key={title}
              style={{
                background: 'white',
                border: `1px solid ${BORDER}`,
                borderTop: `5px solid ${accent}`,
                borderRadius: 6,
                padding: '26px 20px',
                boxSizing: 'border-box',
              }}
            >
              <Icon stroke={accent} />
              <h3
                style={{
                  fontFamily: serif,
                  color: NAVY,
                  fontSize: 21,
                  margin: '12px 0 8px',
                }}
              >
                {title}
              </h3>
              <p style={{ lineHeight: 1.55, color: BODY, margin: 0 }}>{body}</p>
            </article>
          ))}
        </div>

        <h3
          style={{
            fontFamily: serif,
            color: NAVY_DEEP,
            fontSize: 32,
            margin: '0 0 18px',
          }}
        >
          How it works
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
            margin: '0 0 26px',
          }}
        >
          {STEPS.map((step, i) => (
            <article
              key={step.title}
              style={{
                background: MIST,
                borderRadius: 6,
                padding: '24px 18px',
                boxSizing: 'border-box',
              }}
            >
              <div
                aria-hidden
                style={{
                  width: 40,
                  height: 40,
                  margin: '0 auto',
                  background: NAVY,
                  color: '#FFD9A8',
                  fontFamily: serif,
                  fontSize: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 4,
                }}
              >
                {i + 1}
              </div>
              <h4
                style={{
                  fontFamily: serif,
                  color: NAVY,
                  fontSize: 19,
                  margin: '12px 0 6px',
                }}
              >
                {step.title}
              </h4>
              <p style={{ color: BODY, lineHeight: 1.5, margin: 0 }}>{step.body}</p>
            </article>
          ))}
        </div>

        <HonestLimits />
      </div>
    </section>
  );
}

/** Compact version — for narrow columns like claim and edit. */
export function OwnerKeyCompact() {
  return (
    <section
      aria-labelledby="owner-key-compact-heading"
      style={{
        background: SILVER_BLUE,
        border: `1px solid ${BORDER}`,
        borderTop: `5px solid ${NAVY}`,
        borderRadius: 6,
        color: '#2E3440',
        textAlign: 'center',
        padding: '26px 18px 22px',
        margin: '28px 0',
        boxSizing: 'border-box',
      }}
    >
      <p
        style={{
          letterSpacing: 3,
          fontSize: 11,
          fontWeight: 800,
          color: COPPER,
          margin: '0 0 8px',
        }}
      >
        OWNER ACCESS · PLAIN AND SIMPLE
      </p>
      <h2
        id="owner-key-compact-heading"
        style={{
          fontFamily: serif,
          color: NAVY_DEEP,
          fontSize: 'clamp(24px, 6vw, 32px)',
          lineHeight: 1.15,
          margin: '0 auto 10px',
          maxWidth: 520,
        }}
      >
        Your page, your key. No password to forget.
      </h2>
      <p
        style={{
          fontSize: 16,
          lineHeight: 1.55,
          color: BODY,
          maxWidth: 520,
          margin: '0 auto 20px',
        }}
      >
        One private edit code opens your shop’s page — and only your shop’s page. Type it, make
        your change, save. That’s the whole sign-in.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
          margin: '0 0 18px',
        }}
      >
        {TILES.map(({ Icon, accent, title, body }) => (
          <article
            key={title}
            style={{
              background: 'white',
              border: `1px solid ${BORDER}`,
              borderTop: `5px solid ${accent}`,
              borderRadius: 6,
              padding: '20px 14px',
              boxSizing: 'border-box',
            }}
          >
            <Icon stroke={accent} />
            <h3
              style={{
                fontFamily: serif,
                color: NAVY,
                fontSize: 18,
                margin: '10px 0 6px',
              }}
            >
              {title}
            </h3>
            <p style={{ lineHeight: 1.5, color: BODY, margin: 0, fontSize: 14 }}>{body}</p>
          </article>
        ))}
      </div>

      <ol
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
          listStyle: 'none',
          margin: '0 0 18px',
          padding: 0,
        }}
      >
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            style={{
              background: MIST,
              borderRadius: 6,
              padding: '18px 14px',
              boxSizing: 'border-box',
            }}
          >
            <div
              aria-hidden
              style={{
                width: 34,
                height: 34,
                margin: '0 auto',
                background: NAVY,
                color: '#FFD9A8',
                fontFamily: serif,
                fontSize: 17,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 4,
              }}
            >
              {i + 1}
            </div>
            <h3
              style={{
                fontFamily: serif,
                color: NAVY,
                fontSize: 17,
                margin: '10px 0 5px',
              }}
            >
              {step.title}
            </h3>
            <p style={{ color: BODY, lineHeight: 1.5, margin: 0, fontSize: 14 }}>{step.body}</p>
          </li>
        ))}
      </ol>

      <HonestLimits compact />
    </section>
  );
}

export default OwnerKeySection;
