import { useState } from 'react';
import { computeCost, costFromDailyKwh, formatMoney } from '../lib/calc';
import { canonicalPath } from '../lib/urls';
import { rateText } from '../lib/text';
import { Chevron, RegionOptions, SliderField } from './controls';

/**
 * Home hero. The headline sentence is the calculator: the underlined words are
 * native pop-up menus. Same calculation engine as every other page (A1).
 */
export interface HeroAppliance {
  slug: string;
  subject: string;
  watts: number;
  hours: number;
  kwhPerDay: number | null;
}
export interface HeroRegion {
  id: string;
  label: string;
  /** Name as it reads mid-sentence: "the US". */
  place: string;
  country: 'us' | 'uk' | 'ca' | 'au';
  kwhRate: number;
  currency: 'USD' | 'GBP' | 'CAD' | 'AUD';
}
export interface HomeCalculatorProps {
  appliances: HeroAppliance[];
  regions: HeroRegion[];
  defaultAppliance: string;
  defaultRegion: string;
}

export default function HomeCalculator(props: HomeCalculatorProps) {
  const [appliance, setAppliance] = useState(
    props.appliances.find((a) => a.slug === props.defaultAppliance) ?? props.appliances[0],
  );
  const [region, setRegion] = useState(props.regions.find((r) => r.id === props.defaultRegion) ?? props.regions[0]);
  const [usage, setUsage] = useState(appliance.kwhPerDay ?? appliance.hours);

  const kwhMode = appliance.kwhPerDay != null;
  const c = kwhMode
    ? costFromDailyKwh(usage, region.kwhRate)
    : computeCost({ watts: appliance.watts, hoursPerDay: usage, kwhRate: region.kwhRate });
  const readout = kwhMode ? `${usage.toFixed(1)} kWh` : `${usage} ${usage === 1 ? 'hour' : 'hours'}`;

  return (
    <div>
      <p className="statement" aria-live="polite">
        <span className="inline-pick">
          <span>{appliance.subject}</span>
          <Chevron />
          <select
            aria-label="Appliance"
            value={appliance.slug}
            onChange={(e) => {
              const a = props.appliances.find((x) => x.slug === e.target.value);
              if (!a) return;
              setAppliance(a);
              setUsage(a.kwhPerDay ?? a.hours);
            }}
          >
            {props.appliances.map((a) => <option key={a.slug} value={a.slug}>{a.subject}</option>)}
          </select>
        </span>{' '}
        in{' '}
        <span className="inline-pick">
          <span>{region.place}</span>
          <Chevron />
          <select
            aria-label="Region"
            value={region.id}
            onChange={(e) => {
              const r = props.regions.find((x) => x.id === e.target.value);
              if (r) setRegion(r);
            }}
          >
            <RegionOptions regions={props.regions} />
          </select>
        </span>{' '}
        costs <span className="amount">{formatMoney(c.costPerMonth, region.currency)}</span> a&nbsp;month.
      </p>

      <div className="hero-controls">
        <SliderField
          id="usage"
          label={kwhMode ? 'Energy a day' : 'Use a day'}
          value={readout}
          valueText={readout}
          current={usage}
          min={kwhMode ? 0.1 : 0.5}
          max={kwhMode ? Math.max(2, Math.round((appliance.kwhPerDay ?? 1) * 3)) : 24}
          step={kwhMode ? 0.1 : 0.5}
          onChange={setUsage}
        />
        <a className="btn" href={canonicalPath(appliance.slug, { country: region.country, region: region.id })}>
          See the full breakdown
        </a>
      </div>
      <p className="note hero-source">
        {kwhMode ? '' : `A typical ${appliance.watts.toLocaleString('en-US')} W unit. `}
        Electricity at {rateText(region)} per kWh, the published average for {region.place}.
      </p>
    </div>
  );
}
