/**
 * The generated calendar app, drawn rather than screenshotted, so the agent can
 * restyle it. It mirrors builder-preview-calendar.png at its 1123px design
 * width and scales with the pane exactly as that image did.
 *
 * An accent recolours only what the user acts on — buttons, event links and
 * the today marker. Headings, dates and surfaces keep their neutral ink.
 */

export type Accent = 'red';

type Palette = {
  /** Filled buttons and the today marker. */
  solid: string;
  solidText: string;
  /** Outline buttons: their edge and their label. */
  outlineBorder: string;
  outlineText: string;
  /** Event chips are links into the event, so they take a soft accent. */
  linkBg: string;
  linkText: string;
};

const NEUTRAL: Palette = {
  solid: '#111318',
  solidText: '#ffffff',
  outlineBorder: '#e4e6ea',
  outlineText: '#1f2329',
  linkBg: '#eef0f3',
  linkText: '#2b2f36',
};

export const ACCENTS: Record<Accent, Palette> = {
  red: {
    solid: '#e5383b',
    solidText: '#ffffff',
    outlineBorder: '#f5c2c3',
    outlineText: '#c8262a',
    linkBg: '#fdeced',
    linkText: '#b3202a',
  },
};

/** The design width the screenshot was exported at, in CSS pixels. */
const DESIGN_WIDTH = 1123;
/** Converts a design pixel into a width that scales with the pane. */
const u = (px: number) => `calc(${px} * 100cqw / ${DESIGN_WIDTH})`;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** July 2026 starts on a Wednesday. */
const LEAD = 3;
const TODAY = 20;
const EVENTS: Record<number, string[]> = {
  3: ['Team sync'],
  8: ['Design review', '1:1 with Ana'],
  14: ['Sprint planning'],
  20: ['Product demo', 'Lunch w/ Sam'],
  24: ['Release 2.0'],
  29: ['Retro'],
};

const INK = '#111318';
const MUTED = '#6b7280';
const FAINT = '#9ca3af';
const RULE = '#eceef1';

function Chevron({ flip, color }: { flip?: boolean; color: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      style={{ width: u(14), height: u(14), transform: flip ? 'scaleX(-1)' : undefined }}
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3.5 5.5 8l4.5 4.5" />
    </svg>
  );
}

export function CalendarApp({ accent }: { accent?: Accent }) {
  const c = accent ? ACCENTS[accent] : NEUTRAL;
  const eventCount = Object.values(EVENTS).flat().length;

  return (
    <div style={{ containerType: 'inline-size' }} className="w-full">
      <div className="relative w-full bg-white text-left" style={{ color: INK, fontSize: u(14) }}>
        {/* Header. */}
        <div className="flex items-start justify-between" style={{ height: u(78), padding: `${u(18)} ${u(20)} 0` }}>
          <div className="flex flex-col" style={{ gap: u(4) }}>
            <span style={{ fontSize: u(22), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.01em' }}>
              July 2026
            </span>
            <span style={{ fontSize: u(14), color: MUTED }}>{eventCount} events this month</span>
          </div>

          <div className="flex items-center" style={{ gap: u(9), marginTop: u(3) }}>
            <span
              className="flex items-center justify-center"
              style={{
                height: u(33),
                padding: `0 ${u(12)}`,
                borderRadius: u(8),
                border: `1px solid ${c.outlineBorder}`,
                color: c.outlineText,
                fontSize: u(15),
              }}
            >
              Today
            </span>
            <span
              className="flex items-center"
              style={{ height: u(33), borderRadius: u(8), border: `1px solid ${c.outlineBorder}` }}
            >
              <span className="flex items-center justify-center" style={{ width: u(32) }}>
                <Chevron color={c.outlineText} />
              </span>
              <span style={{ width: 1, height: u(16), background: c.outlineBorder }} />
              <span className="flex items-center justify-center" style={{ width: u(32) }}>
                <Chevron flip color={c.outlineText} />
              </span>
            </span>
            <span
              className="flex items-center"
              style={{
                height: u(32),
                padding: `0 ${u(12)}`,
                gap: u(8),
                borderRadius: u(8),
                background: c.solid,
                color: c.solidText,
                fontSize: u(15),
                fontWeight: 500,
              }}
            >
              <span style={{ fontSize: u(18), lineHeight: 1, fontWeight: 400 }}>+</span>
              New event
            </span>
          </div>
        </div>

        {/* Weekday header. */}
        <div
          className="grid grid-cols-7"
          style={{ height: u(33), background: '#f7f8fa', borderTop: `1px solid ${RULE}`, borderBottom: `1px solid ${RULE}` }}
        >
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="flex items-center justify-center uppercase"
              style={{ fontSize: u(12), color: FAINT, letterSpacing: '0.04em' }}
            >
              {day}
            </span>
          ))}
        </div>

        {/* Month grid. */}
        <div className="grid grid-cols-7">
          {Array.from({ length: 35 }, (_, cell) => {
            const day = cell - LEAD + 1;
            const inMonth = day >= 1 && day <= 31;
            const today = day === TODAY;
            return (
              <div
                key={cell}
                className="flex flex-col"
                style={{
                  height: u(92),
                  padding: `${u(8)} ${u(7)}`,
                  gap: u(4),
                  background: inMonth ? '#ffffff' : '#fafbfc',
                  borderRight: cell % 7 === 6 ? undefined : `1px solid ${RULE}`,
                  borderBottom: `1px solid ${RULE}`,
                }}
              >
                {inMonth && (
                  <>
                    <span className="flex justify-end" style={{ height: u(24), marginBottom: u(2) }}>
                      <span
                        className="flex items-center justify-center rounded-full"
                        style={{
                          width: u(24),
                          height: u(24),
                          marginRight: today ? 0 : u(-3),
                          fontSize: u(13),
                          background: today ? c.solid : 'transparent',
                          color: today ? c.solidText : MUTED,
                          fontWeight: today ? 600 : 400,
                        }}
                      >
                        {day}
                      </span>
                    </span>
                    {EVENTS[day]?.map((title) => (
                      <span
                        key={title}
                        className="truncate"
                        style={{
                          height: u(20),
                          lineHeight: u(20),
                          padding: `0 ${u(6)}`,
                          borderRadius: u(6),
                          background: c.linkBg,
                          color: c.linkText,
                          fontSize: u(12),
                        }}
                      >
                        {title}
                      </span>
                    ))}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
