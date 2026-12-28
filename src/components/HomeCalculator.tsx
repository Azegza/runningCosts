import { useState } from 'react';
import type { CarState, DealId } from '../data/schema';
import { calculate, dollars, isGift, money } from '../lib/calc';
import { DEALS } from '../lib/text';
import { Chevron, MoneyInput, SliderField } from './controls';

/** Home page: the headline sentence is the calculator. Underlined words are native menus. */
export default function HomeCalculator({ states, price: startPrice, start }: { states: CarState[]; price: number; start: string }) {
  const [deal, setDeal] = useState<DealId>('private');
  const [slug, setSlug] = useState(start);
  const [price, setPrice] = useState(String(startPrice));
  const s = states.find((x) => x.slug === slug)!;
  const n = Number(price);
  const r = calculate(s, { deal, price: isGift(deal) ? 0 : n, value: n });
  const place = s.localities.find((l) => l.id === s.defaultLocality);
  const taxed = s.deals[deal].kind === 'full';

  return (
    <div>
      <p className="statement">
        <span className="inline-pick">
          <span>{DEALS.find((d) => d.id === deal)!.sentence}</span>
          <Chevron />
          <select aria-label="How you are getting the car" value={deal} onChange={(e) => setDeal(e.target.value as DealId)}>
            {DEALS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </span>{' '}
        a <span className="amount">{dollars(n)}</span> car in{' '}
        <span className="inline-pick">
          <span>{s.name}</span>
          <Chevron />
          <select aria-label="State" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {states.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          </select>
        </span>{' '}
        costs <span className="amount" aria-live="polite">{dollars(r.total)}</span> in tax and&nbsp;fees.
      </p>

      <div className="hero-controls">
        <SliderField
          id="price"
          label={isGift(deal) ? 'What the car is worth' : 'Price of the car'}
          value={<MoneyInput label="Amount in dollars" value={price} onChange={setPrice} />}
          valueText={money(n)}
          current={n}
          min={0}
          max={50000}
          step={500}
          onChange={(v) => setPrice(String(v))}
        />
        <a className="btn" href={`/${s.slug}/`}>See every fee in {s.name}</a>
      </div>
      <p className="note hero-source">
        {money(r.taxTotal)} in tax and {money(r.feeTotal)} in title and registration fees.
        {taxed && place ? ` Uses the rate in ${place.name}.` : ''}
        {taxed && s.base !== 'price' ? ' Assumes the state values the car at the same amount.' : ''}
      </p>
    </div>
  );
}
