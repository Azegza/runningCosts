import { useState, type CSSProperties } from 'react';
import { computeCost, costFromDailyKwh, formatMoney, clamp } from '../lib/calc';

/**
 * Home hero calculator (the engagement hook on the landing page).
 * Pick an appliance + region → instant cost, adjust usage, then a CTA into the
 * full appliance page. Uses the SAME calc engine as every other page (A1).
 */
export interface HeroAppliance {
  slug: string;
  name: string;
  wattsTypical: number;
  hoursPerDayDefault: number;
  kwhPerDayTypical: number | null;
}
export interface HeroRegion {
  id: string;
  label: string;
  country: string;
  kwhRate: number;
  currency: string;
  unit: string;
}
export interface HomeCalculatorProps {
  appliances: HeroAppliance[];
  regions: HeroRegion[];
  defaultApplianceSlug: string;
  defaultRegionId: string;
}

const selectStyle: CSSProperties = {
  padding: '8px 10px',
  borderRadius: 'var(--radius-clay-sm)',
  border: '1px solid var(--color-hairline)',
  background: 'var(--color-paper)',
  color: 'var(--color-ink)',
  fontSize: 15,
  fontWeight: 500,
};

const COUNTRY_NAMES: Record<string, string> = {
  us: 'United States', uk: 'United Kingdom', ca: 'Canada', au: 'Australia',
};
const COUNTRY_ORDER = ['us', 'uk', 'ca', 'au'];
const NATIONAL_IDS = new Set(['united-states', 'united-kingdom', 'canada', 'australia']);
const isNational = (id: string) => NATIONAL_IDS.has(id);

function buildPath(slug: string, country: string, regionId: string): string {
  if (country === 'us') {
    return regionId === 'united-states'
      ? `/cost-to-run/${slug}/`
      : `/cost-to-run/${slug}/${regionId}/`;
  }
  return `/${country}/cost-to-run/${slug}/`;
}

export default function HomeCalculator(props: HomeCalculatorProps) {
  const firstAppliance =
    props.appliances.find((a) => a.slug === props.defaultApplianceSlug) ?? props.appliances[0];
  const firstRegion =
    props.regions.find((r) => r.id === props.defaultRegionId) ?? props.regions[0];

  const [appliance, setAppliance] = useState(firstAppliance);
  const [countryId, setCountryId] = useState(firstRegion.country);
  const [regionId, setRegionId] = useState(firstRegion.id);
  const [rate, setRate] = useState(firstRegion.kwhRate);
  const [currency, setCurrency] = useState(firstRegion.currency);
  const kwhMode = appliance.kwhPerDayTypical != null;
  const [usage, setUsage] = useState(
    appliance.kwhPerDayTypical ?? appliance.hoursPerDayDefault,
  );

  function onApplianceChange(slug: string) {
    const a = props.appliances.find((x) => x.slug === slug);
    if (!a) return;
    setAppliance(a);
    setUsage(a.kwhPerDayTypical ?? a.hoursPerDayDefault);
  }
  function applyRegion(r: HeroRegion) {
    setRegionId(r.id);
    setRate(r.kwhRate);
    setCurrency(r.currency);
  }
  function onCountryChange(country: string) {
    setCountryId(country);
    const regions = props.regions.filter((r) => r.country === country);
    applyRegion(regions.find((r) => isNational(r.id)) ?? regions[0]);
  }

  const c = kwhMode
    ? costFromDailyKwh(usage, rate)
    : computeCost({ watts: appliance.wattsTypical, hoursPerDay: usage, kwhRate: rate });

  const countries = COUNTRY_ORDER.filter((cc) => props.regions.some((r) => r.country === cc));
  const regionsForCountry = props.regions.filter((r) => r.country === countryId);
  const usageMax = kwhMode ? Math.max(1, Math.round((appliance.kwhPerDayTypical ?? 1) * 3)) : 24;
  const href = buildPath(appliance.slug, countryId, regionId);

  return (
    <div className="clay-card" style={{ padding: '1.4rem 1.5rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', fontSize: 18, fontWeight: 500, marginBottom: 16 }}>
        <span>What does it cost to run a</span>
        <select aria-label="Appliance" value={appliance.slug} onChange={(e) => onApplianceChange(e.target.value)} style={selectStyle}>
          {props.appliances.map((a) => (
            <option key={a.slug} value={a.slug}>{a.name.toLowerCase()}</option>
          ))}
        </select>
        <span>in</span>
        <select aria-label="Country" value={countryId} onChange={(e) => onCountryChange(e.target.value)} style={selectStyle}>
          {countries.map((cc) => <option key={cc} value={cc}>{COUNTRY_NAMES[cc]}</option>)}
        </select>
        {regionsForCountry.length > 1 && (
          <select aria-label="State" value={regionId} onChange={(e) => applyRegion(props.regions.find((r) => r.id === e.target.value)!)} style={selectStyle}>
            {regionsForCountry.map((r) => (
              <option key={r.id} value={r.id}>{isNational(r.id) ? 'National average' : r.label}</option>
            ))}
          </select>
        )}
        <span>?</span>
      </div>

      {/* The live answer */}
      <div className="clay-inset" style={{ padding: '1rem 1.25rem', marginBottom: 16, display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <span className="tnum" style={{ fontSize: 38, fontWeight: 600, color: 'var(--color-emerald-strong)', lineHeight: 1 }}>
          {formatMoney(c.costPerMonth, currency)}
        </span>
        <span style={{ fontSize: 15, color: 'var(--color-ink-soft)' }}>per month</span>
        <span className="tnum" style={{ fontSize: 13, color: 'var(--color-ink-faint)', marginLeft: 'auto' }}>
          {formatMoney(c.costPerDay, currency)}/day · {formatMoney(c.costPerYear, currency)}/yr
        </span>
      </div>

      {/* One adjustable input — the hook */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <label style={{ fontSize: 13, color: 'var(--color-ink-soft)', width: 96 }}>
          {kwhMode ? 'Energy / day' : 'Hours / day'}
        </label>
        <input
          type="range"
          min={kwhMode ? 0.1 : 1}
          max={usageMax}
          step={kwhMode ? 0.1 : 1}
          value={usage}
          onChange={(e) => setUsage(clamp(Number(e.target.value), 0, 300))}
          style={{ flex: 1 }}
          aria-label={kwhMode ? 'Energy per day' : 'Hours per day'}
        />
        <span className="tnum" style={{ fontSize: 13, fontWeight: 500, width: 72, textAlign: 'right' }}>
          {kwhMode ? `${usage.toFixed(1)} kWh` : `${usage} h`}
        </span>
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-ink-faint)', marginBottom: 16 }}>
        That's the average — drag to match how you use it.
      </div>

      <a
        href={href}
        style={{ display: 'inline-block', background: 'var(--color-emerald)', color: '#fff', fontWeight: 500, padding: '11px 22px', borderRadius: 'var(--radius-clay-sm)', textDecoration: 'none' }}
      >
        Full breakdown &amp; ways to save →
      </a>
    </div>
  );
}
