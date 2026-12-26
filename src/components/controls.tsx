import type { CSSProperties, ReactNode } from 'react';

/** Chevron used by the pop-up buttons. */
export function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 5 7 9.5 11.5 5" />
    </svg>
  );
}

export interface RegionLike {
  id: string;
  label: string;
  country: string;
}

/** Region options, countries first and US states grouped. */
export function RegionOptions({ regions }: { regions: RegionLike[] }) {
  const isState = (r: RegionLike) => r.country === 'us' && r.id !== 'united-states';
  return (
    <>
      <optgroup label="Countries">
        {regions.filter((r) => !isState(r)).map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </optgroup>
      <optgroup label="US states">
        {regions.filter(isState).map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </optgroup>
    </>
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
