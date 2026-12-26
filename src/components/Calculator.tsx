import { useState, type CSSProperties } from 'react';
import { computeCost, costFromDailyKwh, formatMoney, clamp } from '../lib/calc';

/**
 * Interactive calculator island (the zero-click moat, THREAT-MODEL A1/B5).
 * Imports the SAME computeCost/formatMoney as the static page, so the rendered
 * answer and the calculator can never diverge. Inputs are clamped; output is
 * never NaN/Infinity.
 *
 * Lets the user: pick their region (auto-fills the rate + currency), edit the
 * wattage (slider for the common range OR type any value), set hours, and
 * override the rate. Region defaults to the page's pinned region.
 */
export interface RegionOption {
  id: string;
  label: string;
  country: string;
  kwhRate: number;
  currency: string;
  unit: string; // ¢ or p
}

export interface CalculatorProps {
  wattsDefault: number;
  wattsMin: number;
  wattsMax: number;
  hoursDefault: number;
  regions: RegionOption[];
  defaultRegionId: string;
  /** When set, the calculator runs in kWh/day mode (cyclic appliances). */
  kwhPerDayDefault?: number;
}

const ABS_MAX_WATTS = 15000;

export default function Calculator(props: CalculatorProps) {
  const initial =
    props.regions.find((r) => r.id === props.defaultRegionId) ?? props.regions[0];

  const kwhMode = typeof props.kwhPerDayDefault === 'number';
  const [watts, setWatts] = useState(props.wattsDefault);
  const [hours, setHours] = useState(props.hoursDefault);
  const [kwhPerDay, setKwhPerDay] = useState(props.kwhPerDayDefault ?? 1);
  const [countryId, setCountryId] = useState(initial.country);
  const [regionId, setRegionId] = useState(initial.id);
  const [rate, setRate] = useState(initial.kwhRate);
  const [currency, setCurrency] = useState(initial.currency);
  const [unit, setUnit] = useState(initial.unit);

  function applyRegion(r: RegionOption) {
    setRegionId(r.id);
    setRate(r.kwhRate); // auto-fill the rate (answers "where do I find my rate")
    setCurrency(r.currency);
    setUnit(r.unit);
  }

  function onCountryChange(country: string) {
    setCountryId(country);
    const regions = props.regions.filter((r) => r.country === country);
    // Prefer the national option for that country, else the first region.
    const next = regions.find((r) => isNational(r.id)) ?? regions[0];
    if (next) applyRegion(next);
  }

  function onRegionChange(id: string) {
    const r = props.regions.find((x) => x.id === id);
    if (r) applyRegion(r);
  }

  const c = kwhMode
    ? costFromDailyKwh(kwhPerDay, rate)
    : computeCost({ watts, hoursPerDay: hours, kwhRate: rate });
  const rateReadout = (rate * 100).toFixed(2);
  const kwhMax = Math.max(1, Math.round((props.kwhPerDayDefault ?? 1) * 3));

  const countries = countryList(props.regions);
  const regionsForCountry = props.regions.filter((r) => r.country === countryId);
  const hasMultipleRegions = regionsForCountry.length > 1;

  return (
    <div className="clay-card" style={{ padding: '1.25rem 1.4rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, marginBottom: 16 }}>
        <span aria-hidden="true">⚙️</span> Calculate for your situation
      </div>

      {/* Region selector — pick country, then state/region; auto-fills the rate */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <label htmlFor="country" style={{ fontSize: 13, color: 'var(--color-ink-soft)', width: 96 }}>
          Country
        </label>
        <select
          id="country"
          value={countryId}
          onChange={(e) => onCountryChange(e.target.value)}
          style={selectStyle}
        >
          {countries.map((c2) => (
            <option key={c2.id} value={c2.id}>
              {c2.label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <label htmlFor="region" style={{ fontSize: 13, color: 'var(--color-ink-soft)', width: 96 }}>
          {countryId === 'us' ? 'State' : 'Region'}
        </label>
        <select
          id="region"
          value={regionId}
          onChange={(e) => onRegionChange(e.target.value)}
          disabled={!hasMultipleRegions}
          style={{ ...selectStyle, opacity: hasMultipleRegions ? 1 : 0.65 }}
        >
          {regionsForCountry.map((o) => (
            <option key={o.id} value={o.id}>
              {regionDisplayLabel(o)}
            </option>
          ))}
        </select>
      </div>

      {kwhMode ? (
        <>
          <Slider
            label="Energy / day"
            value={kwhPerDay}
            min={0.1}
            max={kwhMax}
            step={0.1}
            readout={`${kwhPerDay.toFixed(1)} kWh`}
            onChange={(v) => setKwhPerDay(clamp(v, 0, 300))}
          />
          <div style={{ fontSize: 11, color: 'var(--color-ink-faint)', margin: '0 0 12px 108px' }}>
            This appliance cycles on and off, so cost is based on energy used per day
            (from ENERGY STAR / DOE figures), not a single wattage.
          </div>
        </>
      ) : (
        <>
          {/* Wattage: editable number input + slider for the common range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            <label htmlFor="watts" style={{ fontSize: 13, color: 'var(--color-ink-soft)', width: 96 }}>
              Wattage
            </label>
            <input
              type="range"
              min={Math.min(props.wattsMin, 50)}
              max={props.wattsMax}
              step={10}
              value={Math.min(watts, props.wattsMax)}
              onChange={(e) => setWatts(clamp(Number(e.target.value), 0, ABS_MAX_WATTS))}
              style={{ flex: 1 }}
              aria-label="Wattage slider"
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: 92 }}>
              <input
                id="watts"
                type="number"
                min={0}
                max={ABS_MAX_WATTS}
                value={watts}
                onChange={(e) => setWatts(clamp(Number(e.target.value), 0, ABS_MAX_WATTS))}
                className="tnum"
                style={{
                  width: 62,
                  padding: '6px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--color-hairline)',
                  background: 'var(--color-paper)',
                  color: 'var(--color-ink)',
                  fontSize: 13,
                  textAlign: 'right',
                }}
                aria-label="Wattage value"
              />
              <span style={{ fontSize: 13, color: 'var(--color-ink-soft)' }}>W</span>
            </div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-ink-faint)', margin: '0 0 12px 108px' }}>
            Typical {props.wattsMin}–{props.wattsMax} W. Type your model’s exact wattage if you know it.
          </div>

          <Slider
            label="Hours / day"
            value={hours}
            min={1}
            max={24}
            step={1}
            readout={`${hours} h`}
            onChange={(v) => setHours(clamp(v, 0, 24))}
          />
        </>
      )}
      <Slider
        label={`Rate ${unit}/kWh`}
        value={rate * 100}
        min={5}
        max={50}
        step={0.5}
        readout={`${rateReadout}${unit}`}
        onChange={(v) => setRate(clamp(v / 100, 0, 5))}
      />
      <div style={{ fontSize: 11, color: 'var(--color-ink-faint)', margin: '0 0 4px 108px' }}>
        Pre-filled with {initialLabel(props, regionId)}’s average. Your exact rate is the “price per kWh” on your electricity bill.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12, marginTop: 18 }}>
        <Stat label="Per day" value={formatMoney(c.costPerDay, currency)} />
        <Stat label="Per month" value={formatMoney(c.costPerMonth, currency)} />
        <Stat label="Per year" value={formatMoney(c.costPerYear, currency)} />
      </div>
    </div>
  );
}

const COUNTRY_NAMES: Record<string, string> = {
  us: 'United States',
  uk: 'United Kingdom',
  ca: 'Canada',
  au: 'Australia',
};
const COUNTRY_ORDER = ['us', 'uk', 'ca', 'au'];
const NATIONAL_IDS = new Set(['united-states', 'united-kingdom', 'canada', 'australia']);

const selectStyle: CSSProperties = {
  flex: 1,
  padding: '8px 10px',
  borderRadius: 'var(--radius-clay-sm)',
  border: '1px solid var(--color-hairline)',
  background: 'var(--color-paper)',
  color: 'var(--color-ink)',
  fontSize: 14,
};

function isNational(regionId: string): boolean {
  return NATIONAL_IDS.has(regionId);
}

/** National rows read as "National average" inside their country's dropdown. */
function regionDisplayLabel(r: RegionOption): string {
  return isNational(r.id) ? 'National average' : r.label;
}

function countryList(regions: RegionOption[]) {
  return COUNTRY_ORDER.filter((c) => regions.some((r) => r.country === c)).map((id) => ({
    id,
    label: COUNTRY_NAMES[id] ?? id,
  }));
}

function initialLabel(props: CalculatorProps, regionId: string): string {
  return props.regions.find((r) => r.id === regionId)?.label ?? 'your region';
}

function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  readout: string;
  onChange: (v: number) => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
      <label style={{ fontSize: 13, color: 'var(--color-ink-soft)', width: 96 }}>{props.label}</label>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        style={{ flex: 1 }}
        aria-label={props.label}
      />
      <span className="tnum" style={{ fontSize: 13, fontWeight: 500, width: 70, textAlign: 'right' }}>
        {props.readout}
      </span>
    </div>
  );
}

function Stat(props: { label: string; value: string }) {
  return (
    <div className="clay-inset" style={{ padding: '0.85rem 1rem' }}>
      <div style={{ fontSize: 13, color: 'var(--color-ink-soft)' }}>{props.label}</div>
      <div className="tnum" style={{ fontSize: 22, fontWeight: 500 }}>{props.value}</div>
    </div>
  );
}
