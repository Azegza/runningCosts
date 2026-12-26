import type { QA } from '../lib/seo';

/**
 * Genuine per-appliance writing — the helpful-content moat (Phase 2/3).
 * Written PER APPLIANCE CATEGORY, never spun per page. The region and the
 * numbers vary per page; this human context does not. Honest and specific —
 * thin/spun copy here is what triggers the helpful-content filter.
 */
export interface ApplianceCopy {
  context: string;
  drivers: string[];
  reduce: string[];
  faqs: (vars: { name: string; watts: number; region: string }) => QA[];
}

/** Shared FAQ helpers so every appliance answers the sibling watts/amps queries. */
function wattsAmpsFaqs(name: string, watts: number, region: string, extra: QA[]): QA[] {
  const n = name.toLowerCase();
  return [
    {
      q: `How many watts does a ${n} use?`,
      a: `A typical ${n} draws around ${watts} watts, though the exact figure depends on the model and setting. Use the calculator above to enter your own wattage if you know it.`,
    },
    {
      q: `How many amps does a ${n} draw?`,
      a: `At about ${watts} watts, a ${n} pulls roughly ${(watts / 120).toFixed(1)} amps on a 120-volt supply or ${(watts / 230).toFixed(1)} amps on a 230-volt supply.`,
    },
    {
      q: `Is a ${n} expensive to run in ${region}?`,
      a: `It comes down to runtime and your local rate. Using the ${region} electricity rate and a typical ${watts}-watt unit, the daily, monthly and yearly costs are shown above — adjust the sliders to match how you actually use it.`,
    },
    ...extra,
  ];
}

export const applianceCopy: Record<string, ApplianceCopy> = {
  dehumidifier: {
    context:
      'A dehumidifier’s running cost is driven almost entirely by how many hours a day it runs and the size of its compressor. Most home units draw between 300 and 900 watts, and because they often run for long stretches in damp months, the hours add up faster than the wattage suggests.',
    drivers: [
      'Compressor size: a 30-pint unit may draw ~300 W, a 70-pint closer to 700–900 W.',
      'Runtime: a unit cycling 24/7 in a damp basement costs far more than one running a few hours a day.',
      'Humidity target: a lower target makes the compressor run longer and harder.',
      'Energy Star rating: rated models remove the same moisture for fewer watt-hours.',
    ],
    reduce: [
      'Choose an Energy Star model — typically 15–30% fewer watts for the same capacity.',
      'Set a sensible humidity target (around 50%) rather than the lowest setting.',
      'Put it on a smart plug so it only runs during humid hours.',
      'Clean the filter regularly so the unit doesn’t work harder than it needs to.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Is it cheaper to run a dehumidifier at night?',
          a: 'Only on a time-of-use tariff with cheaper overnight rates. On a flat rate the cost is the same regardless of the hour — what matters is the total hours it runs.',
        },
      ]),
  },

  'space-heater': {
    context:
      'Space heaters are simple but power-hungry: almost all of them draw close to 1,500 watts on the high setting, and unlike many appliances they convert nearly all of that straight into heat. That means the cost is basically a flat function of how many hours you run it.',
    drivers: [
      'Setting: most heaters run at 750 W (low) or 1,500 W (high) — the high setting doubles the cost.',
      'Runtime: heaters are often left on for hours, so cost climbs quickly.',
      'Room size and insulation: a poorly insulated room keeps the heater cycling on.',
      'Thermostat vs. constant-on: a built-in thermostat cuts runtime significantly.',
    ],
    reduce: [
      'Use the thermostat and a timer rather than running it constantly.',
      'Heat only the room you’re in, and close the door to keep heat in.',
      'Drop the setting to low (750 W) where it’s enough — it halves the cost.',
      'A smart plug lets you schedule it around when you’re actually home.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Is a 1500W space heater expensive to run?',
          a: 'A 1,500 W heater uses 1.5 kWh every hour, so the cost is simply 1.5 × your electricity rate per hour. Over a long evening that adds up — the calculator above shows the daily and monthly totals at your rate.',
        },
      ]),
  },

  'electric-fireplace': {
    context:
      'An electric fireplace’s cost splits in two: the flame effect uses only a few watts, but the heater element draws up to ~1,500 watts when it’s on. Run it for ambience alone and it’s cheap; run the heat all evening and it costs about the same as a space heater.',
    drivers: [
      'Heat on vs. off: the flame-only effect is cheap; the heating element is the real cost.',
      'Heat setting: high settings draw close to 1,500 W.',
      'Runtime: cost scales directly with how long the heater runs.',
    ],
    reduce: [
      'Run the flame effect without the heater when you only want the look.',
      'Use the lower heat setting and a thermostat.',
      'Heat the room you’re in rather than the whole home.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Does the flame effect use much electricity?',
          a: 'No — the LED flame effect typically uses only a few watts. Almost all the running cost comes from the heating element when it’s switched on.',
        },
      ]),
  },

  'air-conditioner': {
    context:
      'An air conditioner’s running cost depends on its cooling capacity and how hard it has to work. A small window unit might draw 500–900 watts, while a larger unit pushes past 1,200 watts, and hot, humid weather keeps the compressor running longer.',
    drivers: [
      'Unit size (BTU): bigger cooling capacity means more watts.',
      'Outdoor temperature: hotter days keep the compressor running.',
      'Thermostat setting: a lower target temperature means longer runtime.',
      'Efficiency (SEER/EER rating): higher-rated units cool for fewer watts.',
    ],
    reduce: [
      'Set the thermostat a couple of degrees higher — each degree cuts runtime.',
      'Use a fan alongside it so you feel cooler at a higher set point.',
      'Keep blinds closed in direct sun and seal drafts.',
      'Clean or replace the filter so airflow stays efficient.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Is it cheaper to leave the AC on all day or turn it off?',
          a: 'For most homes it’s cheaper to turn it up or off when you’re out and cool down on return. Letting the indoor temperature rise while you’re away always uses less energy than holding a cold set point all day.',
        },
      ]),
  },

  refrigerator: {
    context:
      'A refrigerator runs 24 hours a day, but its compressor only kicks in part of the time — so the effective draw is lower than the nameplate suggests. Most modern fridges average out to roughly 100–400 watts while cycling, which is why the yearly figure matters more than the hourly one.',
    drivers: [
      'Size and type: larger and side-by-side models with ice makers use more.',
      'Age: a fridge from 15 years ago can use two to three times a modern one.',
      'Door seals and placement: weak seals or a hot location make it cycle more.',
      'Energy Star rating: rated models are markedly more efficient.',
    ],
    reduce: [
      'Replace a very old fridge — the efficiency gain often pays for itself.',
      'Keep it away from the oven and out of direct sun.',
      'Check the door seal and keep the coils clean.',
      'Don’t set it colder than it needs to be (around 37°F / 3°C).',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'How much does it cost to run a fridge per year?',
          a: 'Because a fridge runs continuously, the yearly figure is the one that matters. Using a typical effective draw and your regional rate, the annual cost is shown above — modern Energy Star models sit at the low end.',
        },
      ]),
  },

  'mini-fridge': {
    context:
      'A mini fridge uses far less than a full-size one — typically 50–100 watts while cycling — but it still runs around the clock, so the small numbers accumulate over a year. It’s one of the cheapest appliances to run, which is why dorm and office costs are usually modest.',
    drivers: [
      'Capacity: larger mini fridges and those with a freezer compartment use more.',
      'Ambient temperature: a warm room makes it cycle more often.',
      'Age and efficiency: newer compact models are notably more efficient.',
    ],
    reduce: [
      'Pick an Energy Star compact model.',
      'Keep it out of warm spots and leave airflow around the back.',
      'Don’t set the thermostat colder than you need.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Is a mini fridge cheap to run?',
          a: 'Yes — at 50–100 watts cycling part-time, a mini fridge is one of the least expensive appliances to keep running. The exact yearly cost at your rate is shown above.',
        },
      ]),
  },

  freezer: {
    context:
      'A standalone freezer runs continuously like a fridge, with the compressor cycling on and off. Chest freezers tend to be more efficient than upright models because cold air doesn’t spill out when you open the lid, so the type matters as much as the size.',
    drivers: [
      'Type: chest freezers usually beat upright models on efficiency.',
      'Size: more volume means more to keep frozen.',
      'Location: a hot garage makes it work much harder.',
      'How full it is: a well-stocked freezer holds its cold better.',
    ],
    reduce: [
      'Keep it in a cool spot, not a hot garage if avoidable.',
      'Keep it reasonably full and defrost manual models periodically.',
      'Choose a chest freezer and an Energy Star model.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Are chest freezers cheaper to run than upright ones?',
          a: 'Generally yes. Chest freezers lose less cold air when opened and tend to be better insulated, so they usually cost less to run than an equivalent upright freezer.',
        },
      ]),
  },

  'tumble-dryer': {
    context:
      'A tumble dryer is one of the most power-hungry appliances in the home, drawing roughly 1,800–5,000 watts while running. The cost is best thought of per load rather than per hour, since a cycle typically runs around an hour to ninety minutes.',
    drivers: [
      'Type: heat-pump dryers use far less energy than conventional vented or condenser models.',
      'Load size and dampness: wetter, heavier loads run longer.',
      'Cycle and heat setting: high heat and long cycles cost more.',
    ],
    reduce: [
      'Spin laundry well in the washer first so it goes in drier.',
      'Choose a heat-pump dryer — it can roughly halve the running cost.',
      'Dry full loads and clean the lint filter every time.',
      'Air-dry when you can and use the dryer for finishing.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'How much does it cost to run a tumble dryer per load?',
          a: 'A typical load uses a few kWh depending on the dryer type. Set the hours slider above to your cycle length (around 1–1.5 hours) to see the per-load cost at your rate; heat-pump dryers cost noticeably less.',
        },
      ]),
  },

  'hot-tub': {
    context:
      'A hot tub’s cost is dominated by keeping the water hot, not by the time you spend in it. The heater can draw several kilowatts, but it only runs to top up heat lost through the cover and pipes — so insulation, cover quality and outdoor temperature drive the bill more than anything.',
    drivers: [
      'Heat loss: a worn or ill-fitting cover lets heat escape, so the heater runs more.',
      'Target temperature and outdoor cold: a higher set point in winter costs much more.',
      'Insulation: well-insulated cabinets hold heat far longer.',
      'Pump runtime and filtration cycles.',
    ],
    reduce: [
      'Use a well-fitting, well-insulated cover and replace it when it gets waterlogged.',
      'Lower the temperature a few degrees, especially when it’s not in use.',
      'Add a floating thermal blanket under the cover.',
      'Run filtration on an efficient schedule rather than constantly.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'Why is my hot tub so expensive to run?',
          a: 'Almost all the cost is heat replacement, not the heater’s raw wattage. A poor cover, a high set temperature and cold weather make the heater run far more often. The figures above estimate the average daily draw at your rate.',
        },
      ]),
  },

  'pool-pump': {
    context:
      'A pool pump’s cost comes from how many hours a day it circulates the water and the type of motor. Older single-speed pumps run flat-out the whole time, while variable-speed pumps can run slower for longer at a fraction of the energy — a difference that dominates the bill.',
    drivers: [
      'Motor type: variable-speed pumps use dramatically less than single-speed.',
      'Run hours: longer daily circulation means more energy.',
      'Pool size and plumbing resistance.',
    ],
    reduce: [
      'Switch to a variable-speed pump — often the single biggest saving.',
      'Run the pump fewer hours; most pools don’t need 24/7 circulation.',
      'Run during off-peak hours if you’re on a time-of-use tariff.',
      'Keep filters and skimmers clean so the pump isn’t straining.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'How many hours a day should a pool pump run?',
          a: 'Most residential pools only need roughly 6–8 hours of circulation a day, not 24. Cutting unnecessary run hours is one of the easiest ways to lower the cost shown above.',
        },
      ]),
  },

  'ev-charging': {
    context:
      'Charging an electric car at home is usually far cheaper per mile than petrol, but it’s a large electrical load: a Level 2 home charger draws around 7,000–11,000 watts. The cost depends on how much charge you add and, crucially, whether you charge on a cheap overnight rate.',
    drivers: [
      'Charge added: cost scales with the kWh you put into the battery.',
      'Electricity rate: an EV/overnight tariff can roughly halve the cost.',
      'Charger level: Level 2 charges faster but at higher power than a standard outlet.',
      'Charging losses: a little energy is lost as heat during charging.',
    ],
    reduce: [
      'Charge overnight on an EV or time-of-use tariff.',
      'Charge to ~80% for daily use rather than always to 100%.',
      'Use scheduled charging to hit the cheapest hours automatically.',
    ],
    faqs: ({ name, watts, region }) =>
      wattsAmpsFaqs(name, watts, region, [
        {
          q: 'How much does it cost to charge an EV at home?',
          a: 'It depends on the kWh you add and your rate. Set the wattage and hours above to match your charging session, or think in terms of kWh added × your price per kWh — an overnight rate makes a big difference.',
        },
      ]),
  },
};
