import { useState } from 'react';
import type { CarState, DealId } from '../data/schema';
import { calculate, extrasFor, isGift, money, needsValue } from '../lib/calc';
import { DEALS } from '../lib/text';
import { MoneyInput, SelectField, SliderField } from './controls';

/** The calculator on a state page. Same calculation as the page around it. */
export default function Calculator({ state: s, price: startPrice }: { state: CarState; price: number }) {
  const [deal, setDeal] = useState<DealId>('private');
  const [price, setPrice] = useState(String(startPrice));
  const [value, setValue] = useState('');
  const [locality, setLocality] = useState(s.defaultLocality);
  const [registration, setRegistration] = useState(s.registration[0].id);
  const [extras, setExtras] = useState<string[]>([]);

  const gift = isGift(deal);
  const asksValue = needsValue(s, deal, registration);
  const usesStateValue = s.base !== 'price';
  // For a gift there is no price, so the worth of the car is the main figure.
  const main = gift && asksValue ? (value === '' ? price : value) : price;
  const setMain = gift && asksValue ? setValue : setPrice;
  const r = calculate(s, {
    deal,
    price: gift ? 0 : Number(price),
    value: value === '' ? Number(price) : Number(value),
    locality,
    registration,
    extras,
  });
  const options = extrasFor(s, deal, registration);
  const why = s.deals[deal].why;
  const toggle = (id: string, on: boolean) => {
    const group = s.extras.find((e) => e.id === id)?.group;
    const others = extras.filter((x) => x !== id && !(group && s.extras.find((e) => e.id === x)?.group === group));
    setExtras(on ? [...others, id] : others);
  };

  return (
    <section className="calc" aria-labelledby="calc-title">
      <h2 id="calc-title">Work out your own</h2>

      <SelectField id="deal" label="How you are getting it" value={deal} options={DEALS} onChange={(id) => setDeal(id as DealId)} />

      {(!gift || asksValue) && (
        <SliderField
          id="price"
          label={gift ? (usesStateValue ? s.bookLabel! : 'What the car is worth') : 'Price you pay'}
          value={<MoneyInput label={gift ? 'Value in dollars' : 'Price in dollars'} value={main} onChange={setMain} />}
          valueText={money(Number(main))}
          current={Number(main)}
          min={0}
          max={50000}
          step={500}
          onChange={(v) => setMain(String(v))}
        />
      )}

      {!gift && asksValue && (
        <div className="field">
          <div className="field-head">
            <label htmlFor="value">{s.bookLabel}</label>
            <MoneyInput id="value" value={value} placeholder={Number(price).toLocaleString('en-US')} onChange={setValue} />
          </div>
        </div>
      )}
      {asksValue && usesStateValue && (
        <p className="note field-hint">
          {s.bookHint} <a href={s.bookUrl} rel="noopener">Look it up</a>
        </p>
      )}

      {s.localities.length > 0 && s.deals[deal].kind !== 'exempt' && (
        <SelectField
          id="locality"
          label={s.localityLabel!}
          value={locality!}
          options={s.localities.map((l) => ({ id: l.id, label: l.name }))}
          onChange={setLocality}
        />
      )}

      {s.registration.length > 1 && (
        <SelectField id="registration" label={s.registrationLabel} value={registration} options={s.registration} onChange={setRegistration} />
      )}

      {options.length > 0 && (
        <fieldset className="options">
          <legend className="vh">About the car</legend>
          {options.map((e) => (
            <label key={e.id} className="option">
              <input type="checkbox" checked={extras.includes(e.id)} onChange={(ev) => toggle(e.id, ev.target.checked)} />
              {e.label}
            </label>
          ))}
        </fieldset>
      )}

      <div className="result">
        <p className="result-main" aria-live="polite">
          {money(r.total)}
          <small>to the state</small>
        </p>
        <ul className="receipt">
          {[...r.tax, ...r.title, ...r.registration].map((l) => (
            <li key={l.label}>
              <span>{l.label}</span>
              <span>{money(l.amount)}</span>
            </li>
          ))}
        </ul>
        {why && <p className="note why">{why}</p>}
      </div>
    </section>
  );
}
