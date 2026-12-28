import type { CSSProperties, ReactNode } from 'react';

/** Chevron used by the pop-up buttons. */
export function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 5 7 9.5 11.5 5" />
    </svg>
  );
}

/** Label above a native pop-up menu. */
export function SelectField(props: {
  id: string;
  label: string;
  value: string;
  options: { id: string; label: string }[];
  hint?: ReactNode;
  onChange: (id: string) => void;
}) {
  return (
    <div className="field">
      <label className="field-head" htmlFor={props.id}>{props.label}</label>
      <span className="popup">
        <select id={props.id} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
          {props.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
        <Chevron />
      </span>
      {props.hint && <p className="note field-hint">{props.hint}</p>}
    </div>
  );
}

/** A dollar amount typed by hand. Keeps the raw text so it can be cleared. */
export function MoneyInput(props: { id?: string; label?: string; value: string; placeholder?: string; onChange: (v: string) => void }) {
  return (
    <span className="money">
      <span aria-hidden="true">$</span>
      <input
        id={props.id}
        className="number"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={props.label}
        placeholder={props.placeholder}
        value={props.value === '' ? '' : Number(props.value).toLocaleString('en-US')}
        onChange={(e) => props.onChange(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
      />
    </span>
  );
}

/** Label and value above a slider. `value` can be an editable field. */
export function SliderField(props: {
  id: string;
  label: string;
  value: ReactNode;
  valueText: string;
  current: number;
  min: number;
  max: number;
  step: number;
  hint?: string;
  onChange: (v: number) => void;
}) {
  const pos = Math.min(Math.max(props.current, props.min), props.max);
  const pct = ((pos - props.min) / (props.max - props.min)) * 100;
  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={props.id}>{props.label}</label>
        <span className="field-value">{props.value}</span>
      </div>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={pos}
        aria-valuetext={props.valueText}
        onChange={(e) => props.onChange(Number(e.target.value))}
        style={{ '--fill-pct': `${pct}%` } as CSSProperties}
      />
      {props.hint && <p className="note field-hint">{props.hint}</p>}
    </div>
  );
}
