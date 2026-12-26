import { useState } from 'react';
import { computeCost, costFromDailyKwh, formatMoney, clamp } from '../lib/calc';
import { Chevron, RegionOptions, SliderField } from './controls';

/**
 * Calculator island on cost pages (THREAT-MODEL A1/B5). Uses the same engine as
 * the static page, so the two can never disagree. Inputs are clamped.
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
  const initial = props.regions.find((r) => r.id === props.defaultRegionId) ?? props.regions[0];
  const kwhMode = typeof props.kwhPerDayDefault === 'number';

  const [watts, setWatts] = useState(String(props.wattsDefault));
  const [hours, setHours] = useState(props.hoursDefault);
  const [kwhPerDay, setKwhPerDay] = useState(props.kwhPerDayDefault ?? 1);
  const [region, setRegion] = useState(initial);
  const [rate, setRate] = useState(initial.kwhRate);

  const wattsNumber = clamp(Number(watts), 0, ABS_MAX_WATTS);
  const c = kwhMode
    ? costFromDailyKwh(kwhPerDay, rate)
    : computeCost({ watts: wattsNumber, hoursPerDay: hours, kwhRate: rate });
  const money = (n: number) => formatMoney(n, region.currency);
  const rateReadout = `${(rate * 100).toFixed(2)}${region.unit}`;

  return (
    <section className="calc" aria-labelledby="calc-title">
      <h2 id="calc-title">Work out your own cost</h2>

      <div className="field">
        <label className="field-head" htmlFor="region">Where you live</label>
        <span className="popup">
          <select
            id="region"
            value={region.id}
            onChange={(e) => {
              const r = props.regions.find((x) => x.id === e.target.value);
              if (r) {
                setRegion(r);
                setRate(r.kwhRate);
              }
            }}
          >
            <RegionOptions regions={props.regions} />
          </select>
          <Chevron />
        </span>
      </div>

      {kwhMode ? (
        <SliderField
          id="energy"
          label="Energy a day"
          value={`${kwhPerDay.toFixed(1)} kWh`}
          valueText={`${kwhPerDay.toFixed(1)} kilowatt-hours`}
          current={kwhPerDay}
          min={0.1}
          max={Math.max(2, Math.round((props.kwhPerDayDefault ?? 1) * 3))}
          step={0.1}
          hint="It switches on and off by itself, so daily energy is more accurate than wattage."
          onChange={setKwhPerDay}
        />
      ) : (
        <>
          <SliderField
            id="watts"
            label="Power"
            value={
              <>
                <input
                  className="number"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={ABS_MAX_WATTS}
                  value={watts}
                  aria-label="Power in watts"
                  onChange={(e) => setWatts(e.target.value)}
                  onBlur={() => setWatts(String(wattsNumber))}
                />
                W
              </>
            }
            valueText={`${wattsNumber} watts`}
            current={wattsNumber}
            min={Math.min(props.wattsMin, 50)}
            max={props.wattsMax}
            step={10}
            hint="The rating label on yours has the exact figure."
            onChange={(v) => setWatts(String(v))}
          />
          <SliderField
            id="hours"
            label="Use a day"
            value={`${hours} ${hours === 1 ? 'hour' : 'hours'}`}
            valueText={`${hours} hours`}
            current={hours}
            min={0.5}
            max={24}
            step={0.5}
            onChange={setHours}
          />
        </>
      )}

      <SliderField
        id="rate"
        label="Price per kWh"
        value={rateReadout}
        valueText={rateReadout}
        current={rate * 100}
        min={5}
        max={60}
        step={0.01}
        hint={rate === region.kwhRate ? 'The published average. Your bill shows your own price.' : undefined}
        onChange={(v) => setRate(v / 100)}
      />

      <div className="result" aria-live="polite">
        <p className="result-main">
          {money(c.costPerMonth)}
          <small>a month</small>
        </p>
        <p className="result-sub muted">
          {money(c.costPerDay)} a day, {money(c.costPerYear)} a year
        </p>
      </div>
    </section>
  );
}
