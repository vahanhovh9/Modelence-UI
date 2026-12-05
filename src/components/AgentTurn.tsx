import { useState } from 'react';
import { assets } from '../assets';
import { formatDuration } from '../agent/useFakeAgent';
import type { Step, Turn } from '../agent/script';
import { Icon, maskStyle } from './Icon';

function Caret() {
  return (
    <span className="ml-[2px] inline-block h-[11px] w-[6px] translate-y-[1px] animate-pulse bg-text-main align-baseline" />
  );
}

/**
 * A tool call is one line: what ran and on what. Its input and output are
 * folded away behind a chevron, so a working turn reads as a short checklist
 * rather than a wall of logs.
 */
function ToolRow({ step, running }: { step: Extract<Step, { kind: 'tool' }>; running: boolean }) {
  const [open, setOpen] = useState(false);
  const hasDetail = !running && Boolean(step.input || step.output);

  return (
    <div className="min-w-0">
      <button
        type="button"
        disabled={!hasDetail}
        aria-expanded={hasDetail ? open : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full min-w-0 items-center gap-[6px] rounded-small px-[4px] py-[1px] text-left transition-colors enabled:hover:bg-hover"
      >
        <span className="flex size-[12px] shrink-0 items-center justify-center">
          {running ? (
            <span className="size-[10px] animate-spin rounded-full border-[1.5px] border-grey-400 border-t-transparent" />
          ) : (
            <span className="text-green-300">
              <Icon src={assets.check} size={12} />
            </span>
          )}
        </span>
        <span className="text-body shrink-0 font-semibold text-text-selected">{step.tool}</span>
        <span className="text-body min-w-0 flex-1 truncate text-text-main">{step.label}</span>
        {hasDetail && (
          <Icon
            src={assets.chevron12}
            size={12}
            className={`shrink-0 text-grey-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        )}
      </button>
      {open && hasDetail && (
        <pre className="mt-[4px] max-h-[160px] overflow-y-auto rounded-small border border-border-main bg-bg-element-2 px-[8px] py-[6px] font-mono text-[11px] leading-[16px] break-words whitespace-pre-wrap text-text-main">
          {step.input}
          {step.input && step.output ? '\n\n' : ''}
          {step.output && <span className="text-grey-400">{step.output}</span>}
        </pre>
      )}
    </div>
  );
}

function StepView({ step, caret }: { step: Step; caret: boolean }) {
  if (step.kind === 'text') {
    return (
      <p className="text-body whitespace-pre-wrap text-text-main">
        {step.text}
        {caret && <Caret />}
      </p>
    );
  }

  // Output is filled in once the tool finishes, so an empty one means it is still running.
  return <ToolRow step={step} running={caret && !step.output} />;
}

function Steps({
  steps,
  working,
  className,
  bullets = false,
}: {
  steps: Step[];
  working: boolean;
  className: string;
  /** V2 marks each step with a 5px dot instead of a continuous gutter rail. */
  bullets?: boolean;
}) {
  return (
    <div className={`break-words ${className}`}>
      {steps.map((step, index) => {
        const body = <StepView step={step} caret={working && index === steps.length - 1} />;
        return (
          <div
            key={index}
            className={`${index === 0 ? '' : step.kind === 'tool' && steps[index - 1].kind === 'tool' ? 'mt-[2px]' : 'mt-[8px]'} ${bullets ? 'flex gap-[8px]' : ''}`.trim() || undefined}
          >
            {bullets && <span className="mt-[7px] size-[5px] shrink-0 rounded-full bg-grey-400" />}
            {bullets ? <div className="min-w-0 flex-1">{body}</div> : body}
          </div>
        );
      })}
    </div>
  );
}

export function TurnView({ turn, elapsed, bullets = false }: { turn: Turn; elapsed: number; bullets?: boolean }) {
  if (turn.role === 'user') {
    // Figma component "Chat Bubble" (528:3146).
    return (
      <div className="flex w-full shrink-0 items-center justify-center rounded-main border border-border-chat bg-bg-chat px-[12px] py-[8px]">
        <p className="text-body min-w-px flex-1 break-words text-text-primary">{turn.text}</p>
      </div>
    );
  }

  const footer = turn.working ? (
    <div className="flex shrink-0 items-center gap-[4px]">
      <span className="flex size-[16px] items-center justify-center">
        <span className="size-[6px] animate-pulse rounded-full bg-button-main-bg" />
      </span>
      <span className="text-body whitespace-nowrap text-text-main">working… {formatDuration(elapsed)}</span>
    </div>
  ) : turn.durationMs !== null ? (
    <div className="flex shrink-0 items-center gap-[4px]">
      <span className="text-green-300">
        <Icon src={assets.check} />
      </span>
      <span className="text-body whitespace-nowrap text-text-primary">
        worked for {formatDuration(turn.durationMs)}
      </span>
    </div>
  ) : null;

  if (bullets || !turn.rail) {
    return (
      <div className="flex w-full shrink-0 flex-col items-start gap-[4px]">
        <Steps steps={turn.steps} working={turn.working} className="w-full" bullets={bullets} />
        {footer}
      </div>
    );
  }

  return (
    <div className="flex w-full shrink-0 flex-col items-start gap-[4px]">
      <div className="flex w-full items-stretch gap-[8px]">
        {/* The exported rail is a fixed 5x105 tile, repeated so it spans any number of steps. */}
        <div className="flex shrink-0 py-[7px] text-grey-400">
          <div
            aria-hidden
            className="w-[5px] shrink-0 bg-current"
            style={maskStyle(assets.thinkingRail, {
              maskRepeat: 'repeat-y',
              WebkitMaskRepeat: 'repeat-y',
              maskSize: '5px 105px',
              WebkitMaskSize: '5px 105px',
              maskPosition: 'top',
              WebkitMaskPosition: 'top',
            })}
          />
        </div>
        <Steps steps={turn.steps} working={turn.working} className="min-w-0 flex-1" />
      </div>
      {footer}
    </div>
  );
}
