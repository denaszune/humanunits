import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { convert, evaluate, formatDecimals, formatFraction, formatNumber, formatResult, formatValue, fractionDenominatorFor, pairQuery, parseQuery, significantDigitsFor, supportedPairs, supportedUnits, unitRegionFor } from './conversion.js';
import { movePin, prependPin, quickReusePins, reusePinnedPair } from './pins.js';

function close(actual, expected, precision = 8) {
  assert.ok(Math.abs(actual - expected) < 10 ** -precision * Math.max(1, Math.abs(expected)), `${actual} is not close to ${expected}`);
}

describe('pinned-pair ordering', () => {
  const pins = [
    { from: 'km', to: 'mi', query: '1 km in mi' },
    { from: 'kg', to: 'lb', query: '1 kg in lb' },
    { from: 'C', to: 'F', query: '1 C in F' },
    { from: 'L', to: 'gal (US)', query: '1 L in gal (US)' },
  ];

  it('leaves array and persisted order unchanged when a pin is reused', () => {
    const persisted = JSON.stringify(pins);
    let selectedQuery;
    const result = reusePinnedPair(pins, pins[2], query => { selectedQuery = query; });

    assert.equal(result, pins);
    assert.equal(JSON.stringify(pins), persisted);
    assert.equal(selectedQuery, pins[2].query);
  });

  it('prepends a newly added pin', () => {
    const added = { from: 'm', to: 'ft', query: '1 m in ft' };
    assert.deepEqual(prependPin(pins, added), [added, ...pins]);
  });

  it('keeps Quick Reuse stable after selecting a pin', () => {
    const before = quickReusePins(pins);
    reusePinnedPair(pins, pins[1], () => {});
    assert.deepEqual(quickReusePins(pins), before);
  });

  it('shows only the first three pins in Quick Reuse', () => {
    assert.deepEqual(quickReusePins(pins), pins.slice(0, 3));
  });

  it('moves pins up and down without mutating the persisted order', () => {
    const persisted = JSON.stringify(pins);
    const movedUp = movePin(pins, 2, -1);
    const movedDown = movePin(movedUp, 1, 1);

    assert.deepEqual(movedUp, [pins[0], pins[2], pins[1], pins[3]]);
    assert.deepEqual(movedDown, pins);
    assert.equal(JSON.stringify(pins), persisted);
  });

  it('ignores moves beyond either end of the list', () => {
    assert.equal(movePin(pins, 0, -1), pins);
    assert.equal(movePin(pins, pins.length - 1, 1), pins);
  });
});

describe('natural-language parser', () => {
  for (const [query, category] of [
    ['10 km in miles', 'length'], ['72 f to c', 'temperature'], ['1 square mile into acres', 'area'],
    ['2 HOURS as minutes?', 'time'], ['1,024 bytes to kib', 'digital storage'], ['.5 gallons in ml', 'volume'],
  ]) it(`parses ${query}`, () => assert.equal(parseQuery(query)?.from.category, category));

  it('accepts plurals, degree labels, and unicode minus', () => {
    close(evaluate('−40 degrees Fahrenheit to celsius')?.result, -40);
  });

  it('accepts units attached to values and resolves shorthand from the destination', () => {
    close(evaluate('10km to mi')?.result, 6.2137119224);
    close(evaluate('10k to mi')?.result, 6.2137119224);
    close(evaluate('500ml to L')?.result, .5);
    close(evaluate('72°F to c')?.result, 22.2222222222);
    close(evaluate('10k to m')?.result, 10000);
    close(evaluate('10k to c')?.result, -263.15);
  });

  it('accepts clock-style and arbitrary-distance pace expressions', () => {
    assert.equal(parseQuery('7:00 min/mi to min/km')?.from.category, 'pace');
    assert.equal(parseQuery('4:04.5 min/mi to min/km')?.from.category, 'pace');
    assert.equal(parseQuery('4:45 minute per mile in minute per kilometer')?.from.category, 'pace');
    assert.equal(parseQuery('1:20 /100 yd to /100 m')?.to.category, 'pace');
    assert.equal(parseQuery('72 sec/400 m to min/mi')?.from.category, 'pace');
  });

  it('accepts scientific notation, signed values, unicode symbols, and the arrow connector', () => {
    close(evaluate('-2.5e3 µm → mm')?.result, -2.5);
    close(evaluate('1 m² to cm2')?.result, 10000);
    close(evaluate('1 m³ as liters')?.result, 1000);
  });

  it('accepts simple, mixed, hyphenated, and vulgar-glyph fractions', () => {
    close(parseQuery('3/4 cup in ml')?.value, 0.75);
    close(parseQuery('1 3/4 cups to ml')?.value, 1.75);
    close(parseQuery('1-3/4 in to cm')?.value, 1.75);
    close(parseQuery('-1 1/2 in to cm')?.value, -1.5);
    close(parseQuery('2½ cups in ml')?.value, 2.5);
    close(parseQuery('½ cup in ml')?.value, 0.5);
    close(parseQuery('⅔ cup in ml')?.value, 2 / 3);
    close(parseQuery('12⅒ cups in ml')?.value, 12.1);
    close(evaluate('1 m² to cm2')?.result, 10000);
    close(evaluate('1 µm to nm')?.result, 1000);
    close(parseQuery('1/2mi to km')?.value, 0.5);
    close(evaluate('1/2 mi to km')?.result, 0.804672);
    assert.equal(parseQuery('1/2 mi to km')?.from.symbol, 'mi');
    assert.equal(parseQuery('5 ft 3 1/2 in to cm')?.from.symbol, 'ft + in');
    close(parseQuery('5 ft 3 1/2 in to cm')?.value, 5 + 3.5 / 12);
    close(parseQuery('5\' 3½" to cm')?.value, 5 + 3.5 / 12);
    assert.equal(parseQuery('1/0 cup in ml'), null);
    assert.equal(parseQuery('8/km to /mi')?.from.category, 'pace');
    assert.equal(parseQuery('5 min/mi to min/km')?.from.category, 'pace');
  });

  for (const query of ['hello', '10 km', '1 kg to miles', 'NaN m to ft', '']) it(`rejects invalid query ${query}`, () => {
    assert.equal(parseQuery(query), null);
  });

  it('validates grouped numbers and clock components before conversion', () => {
    close(evaluate('1,000 m to km')?.result, 1);
    assert.equal(evaluate('1,5 m to cm'), null);
    assert.equal(evaluate('1,2,3 m to cm'), null);
    assert.equal(evaluate('4:4 min/mi to min/km'), null);
    assert.equal(evaluate('1:2:03 min/mi to min/km'), null);
    assert.equal(evaluate('7:99 min/mi to min/km'), null);
    assert.equal(evaluate('1:30 min to sec'), null);
    const negativeClock = parseQuery('-1:30 min/mi to min/km');
    assert.equal(formatValue(negativeClock?.value, negativeClock?.from, true), '-1:30');
  });
});

describe('conversion engine', () => {
  for (const [query, expected] of [
    ['10 km in miles', 6.2137119224], ['1 lb to grams', 453.59237], ['32 f to c', 0],
    ['100 c to f', 212], ['1 gallon to liters', 3.785411784], ['1 acre to sq ft', 43560],
    ['60 mph to m/s', 26.8224], ['2 days to hours', 48], ['1 GiB to MB', 1073.741824],
    ['1 gal (Imp) to gal (US)', 1.2009499255], ['1 oz t to oz', 1.0971428571],
    ['5 L/100km to mpg (US)', 47.0429166], ['1 dBm to dBW', -29],
    ['1 degree Fahrenheit to kelvin', 255.9277777778], ['1 Fahrenheit difference to kelvin difference', 5 / 9],
    ['12 calendar months to calendar years', 1], ['2 decades to calendar years', 20],
    ['2 years in months', 24], ['6 months in quarters', 2], ['3 quarters in years', .75],
    ['1 month in days', 365 / 12], ['12 months in days', 365], ['1 year in days', 365], ['1 year in weeks', 365 / 7],
    ['3 average months in days', 91.25], ['12 mo in common years', 1], ['1 year in months', 12],
    ['1 decade in days', 3650], ['1 century in weeks', 36500 / 7], ['1 millennium in hours', 365000 * 24], ['1 decade in years', 10],
    ['1 qt in L', .946352946], ['4 qt in gal', 1], ['1 gal in qts', 4], ['2 qt to pints', 4],
    ['1 dry qt in L', 1.101220942715], ['2 dry quarts in L', 2.20244188543], ['1 dry qt in qt', 1.101220942715 / .946352946],
    ['1 dry pint in L', .5506104713575], ['2 dry pts in dry qt', 1], ['1 dry gallon in L', 4.40488377086], ['1 dry gal in dry quarts', 4],
    ['1 peck in L', 8.80976754172], ['1 peck in dry gal', 2], ['1 bushel in L', 35.23907016688], ['2 bushels in pecks', 8],
  ]) it(`converts ${query} accurately`, () => close(evaluate(query)?.result, expected));

  it('accepts the plural abbreviations people type', () => {
    for (const [query, expected, symbol] of [
      ['10 lbs in kg', 4.5359237, 'lb'], ['150lbs in kg', 68.0388555, 'lb'], ['10 kgs in lbs', 22.0462262185, 'kg'], ['8 ozs in g', 226.796185, 'oz'],
      ['10 yds in m', 9.144, 'yd'], ['100 m in yds', 109.3613298338, 'm'], ['10 sq yds in m2', 8.3612736, 'yd²'], ['2 cu yds in m3', 1.529109715968, 'yd³'],
      ['10 cms in in', 3.937007874, 'cm'], ['5 mms in in', .1968503937, 'mm'], ['1:30 min/100 yds in min/100 m', 1.6404199475, 'min/100 yd'],
      ['90 secs in mins', 1.5, 's'], ['90 sec in min', 1.5, 's'], ['2 hrs in mins', 120, 'h'],
    ]) {
      const conversion = evaluate(query);
      assert.equal(conversion?.from.symbol, symbol, query);
      close(conversion.result, expected, 8);
    }
    // A plural is listed per symbol, never guessed: "ms" is milliseconds.
    assert.equal(evaluate('1 ms in s')?.from.symbol, 'ms');
    assert.equal(evaluate('1 ms to ft'), null);
  });

  it('reads yr, wk, and mo as durations unless the amount is money', () => {
    for (const [query, expected, category] of [
      ['10 yrs in days', 3650, 'time'], ['10 yr in days', 3650, 'time'], ['10 wks in days', 70, 'time'],
      ['6 mos in wks', 365 / 14, 'time'], ['3 yr in mo', 36, 'time'], ['25 hr in yr', 25 / 8760, 'time'],
      ['3 yrs in mos', 36, 'calendar duration'], ['2 yrs in months', 24, 'calendar duration'],
      ['$25 hr in yr', 52000, 'pay rate'], ['$25 hour in year', 52000, 'pay rate'], ['25 dollars hr in yr', 52000, 'pay rate'],
      ['50k yr in hr', 50000 / 2080, 'pay rate'], ['$50k yr hourly', 50000 / 2080, 'pay rate'], ['25 hr yearly', 52000, 'pay rate'],
      ['60k yr', 60000, 'pay rate'], ['$4,000 mo in yr', 48000, 'pay rate'],
      ['60000 a yr in hr', 60000 / 2080, 'pay rate'], ['60000 per yr in hr', 60000 / 2080, 'pay rate'], ['$60000 a yr hourly', 60000 / 2080, 'pay rate'], ['25 an hour in a yr', 52000, 'pay rate'],
    ]) {
      const conversion = evaluate(query);
      assert.equal(conversion?.from.category, category, query);
      close(conversion.result, expected, 8);
    }
    // A currency sign on something that is not pay changes nothing.
    close(evaluate('$5 lbs in kg')?.result, 2.26796185);
    assert.equal(evaluate('$5 lbs in kg')?.currency, undefined);
  });

  it('answers salary questions with a 2,080-hour year', () => {
    for (const [query, expected] of [
      ['25 an hour in a year', 52000], ['$25 an hour is how much a year', 52000], ['25/hr to yearly', 52000],
      ['$25/hour annual salary', 52000], ['25 per hour per year', 52000], ['20 dollars an hour yearly', 41600],
      ['$18.50/hr salary', 38480], ['32.75 an hour to yr', 68120], ['25 hourly to annual', 52000],
      ['50000 a year in hourly', 50000 / 2080], ['$50,000 a year is what hourly', 50000 / 2080], ['50k a year hourly', 50000 / 2080],
      ['60k salary to hourly', 60000 / 2080], ['100k annual in per hour', 100000 / 2080], ['$65,000 annually hourly rate', 65000 / 2080],
      ['50000 a year biweekly', 50000 / 26], ['60k salary per paycheck', 60000 / 26], ['$52,000 a year every two weeks', 2000],
      ['80000 a year monthly', 80000 / 12], ['$4,000 a month yearly', 48000], ['4500 per month in annual', 54000],
      ['200 a day in a year', 52000], ['$200/day annual', 52000], ['1000 a week yearly', 52000], ['25 an hour per day', 200], ['25 an hour per week', 1000],
      ['60000 a year semi monthly', 2500], ['60k twice a month', 2500], ['2500 semimonthly yearly', 60000], ['2000 biweekly in yearly', 52000], ['2000 every 2 weeks annual', 52000],
      ['£12.50/hr yearly', 26000], ['€40,000 a year hourly', 40000 / 2080], ['$25 ph to pa', 52000], ['25 p/h to p/a', 52000], ['45k pa in hourly', 45000 / 2080],
      ['25 an hour to salary', 52000], ['30 an hour what salary', 62400], ['200 a day as a salary', 52000], ['salary 80k hourly', 80000 / 2080],
      ['60k income hourly', 60000 / 2080], ['minimum wage 15 to salary', 31200], ['450 day rate yearly', 117000], ['I make 25 an hour, salary?', 52000],
      ['4000 monthly salary to hourly', 48000 / 2080], ['1500 weekly salary yearly', 78000], ['60k to hourly', 60000 / 2080], ['25 hourly in yearly', 52000],
    ]) {
      const conversion = evaluate(query);
      assert.equal(conversion?.from.category, 'pay rate', query);
      close(conversion.result, expected, 10);
    }
  });

  it('echoes the currency only on pay-rate results', () => {
    assert.equal(evaluate('$25 an hour in a year')?.currency, '$');
    assert.equal(evaluate('€40,000 a year hourly')?.currency, '€');
    assert.equal(evaluate('20 dollars an hour yearly')?.currency, '$');
    assert.equal(evaluate('$25/hour in $/year')?.currency, '$');
    assert.equal(evaluate('25 an hour in a year')?.currency, undefined);
    assert.equal(evaluate('$10 km in mi')?.currency, undefined);
  });

  it('keeps plain time questions in the time category and rejects fragments', () => {
    assert.equal(parseQuery('1 year in hours')?.from.category, 'time');
    assert.equal(parseQuery('1 day in hours')?.from.category, 'time');
    assert.equal(parseQuery('1 pa to psi')?.from.category, 'pressure');
    close(evaluate('10k to mi')?.result, 6.2137119224);
    close(evaluate('what is 10 km in miles')?.result, 6.2137119224);
    assert.equal(evaluate('25 an hour'), null);
    assert.equal(evaluate('10 km miles'), null);
    assert.equal(evaluate('25 an hour 30 hours a week yearly'), null);
    assert.equal(pairQuery('hourly', 'yearly'), '25 hourly in yearly');
  });

  it('reads bare regional names the way the chosen region does', () => {
    const usGallon = 3.785411784, imperialGallon = 4.54609, shortTon = 907.18474, longTon = 1016.0469088;
    //                          us            uk              ca              au              intl
    for (const [query, ...expected] of [
      ['1 gallon in L',         usGallon,     imperialGallon, imperialGallon, imperialGallon, usGallon],
      ['1 gal in L',            usGallon,     imperialGallon, imperialGallon, imperialGallon, usGallon],
      ['4 qt in L',             usGallon,     imperialGallon, imperialGallon, imperialGallon, usGallon],
      ['8 pints in L',          usGallon,     imperialGallon, imperialGallon, imperialGallon, usGallon],
      ['1 fl oz in mL',         29.5735295625, 28.4130625,    28.4130625,     28.4130625,     29.5735295625],
      ['1 fluid ounce in mL',   29.5735295625, 28.4130625,    28.4130625,     28.4130625,     29.5735295625],
      ['30 mpg in L/100km',     235.214583 / 30, 282.480936 / 30, 282.480936 / 30, 282.480936 / 30, 235.214583 / 30],
      ['1 ton in kg',           shortTon,     longTon,        shortTon,       longTon,        1000],
      ['2 tons in kg',          shortTon * 2, longTon * 2,    shortTon * 2,   longTon * 2,    2000],
      ['1 cup in mL',           236.5882365,  250,            250,            250,            250],
      ['1 tbsp in mL',          14.78676478125, 15,           15,             20,             15],
      ['2 tablespoons in mL',   29.5735295625, 30,            30,             40,             30],
      ['1 tsp in mL',           4.92892159375, 5,             5,              5,              5],
      ['3 teaspoons in mL',     14.78676478125, 15,           15,             15,             15],
      ['1 L in cups',           1 / .2365882365, 4,           4,              4,              4],
      ['1000 kg in tons',       1000 / shortTon, 1000 / longTon, 1000 / shortTon, 1000 / longTon, 1],
    ]) {
      close(evaluate(query)?.result, expected[0]);
      ['us', 'uk', 'ca', 'au', 'intl'].forEach((region, index) => close(evaluate(query, region)?.result, expected[index]));
      close(evaluate(query, 'nowhere')?.result, expected[0]);
    }
    assert.equal(parseQuery('1 gal in qt', 'uk')?.to.symbol, 'qt (Imp)');
    assert.equal(parseQuery('1 ton in kg', 'intl')?.from.symbol, 't');
    assert.equal(parseQuery('1 tbsp in tsp', 'au')?.from.symbol, 'tbsp (AU)');
    assert.equal(parseQuery('1 tbsp in tsp', 'au')?.to.symbol, 'tsp (metric)');
  });

  it('keeps explicit units and units without a regional meaning out of the region', () => {
    for (const region of ['us', 'uk', 'ca', 'au', 'intl']) {
      for (const [query, from, to] of [
        ['1 gal (US) in L', 'gal (US)', 'L'], ['1 US liquid gallon in L', 'gal (US)', 'L'], ['1 us gallon in L', 'gal (US)', 'L'],
        ['1 US gal in Imperial gal', 'gal (US)', 'gal (Imp)'], ['1 uk pint in us pints', 'pt (Imp)', 'pt (US)'],
        ['1 imp fl oz in mL', 'fl oz (Imp)', 'mL'], ['1 imperial quart in L', 'qt (Imp)', 'L'], ['1 short ton in kg', 'ton (US)', 'kg'],
        ['1 long ton in kg', 'ton (Imp)', 'kg'], ['1 us ton in uk tons', 'ton (US)', 'ton (Imp)'], ['1 metric ton in tonnes', 't', 't'],
        ['30 uk mpg in us mpg', 'mpg (Imp)', 'mpg (US)'], ['30 miles per US gallon in L/100km', 'mpg (US)', 'L/100km'],
        ['1 us cup in metric cups', 'cup (US)', 'cup (metric)'], ['1 us tbsp in metric tbsp', 'tbsp (US)', 'tbsp (metric)'],
        ['1 US teaspoon in metric tsp', 'tsp (US)', 'tsp (metric)'], ['1 Australian tablespoon in mL', 'tbsp (AU)', 'mL'],
        ['1 dry qt in L', 'dry qt (US)', 'L'], ['1 bushel in L', 'bu', 'L'], ['12 pt in px', 'pt', 'px'], ['10 km in miles', 'km', 'mi'],
      ]) {
        const parsed = parseQuery(query, region);
        assert.deepEqual([parsed?.from.symbol, parsed?.to.symbol], [from, to], `${query} in ${region}`);
      }
      for (const query of ['1 imperial cup in mL', '1 uk tbsp in mL', '1 metric gallon in L', '1 us m in ft']) assert.equal(parseQuery(query, region), null, `${query} in ${region}`);
    }
  });

  it('picks the region for units from a locale and falls back to international', () => {
    for (const [region, locales] of Object.entries({
      us: ['en-US', 'en', 'es-US', 'es-PR', 'en-LR'],
      uk: ['en-GB', 'cy', 'en-IE', 'ga', 'en-NZ', 'mi', 'en-JE'],
      ca: ['en-CA', 'fr-CA'],
      au: ['en-AU'],
      intl: ['de-DE', 'fr', 'ja', 'en-IN', 'es-MX', 'es-419', 'pt-BR', '', 'not a locale', undefined, null],
    })) for (const locale of locales) assert.equal(unitRegionFor(locale), region, String(locale));
  });

  it('routes bare months and years to whichever category can answer', () => {
    assert.equal(parseQuery('1 month in days')?.from.category, 'time');
    assert.equal(parseQuery('2 months in years')?.from.category, 'calendar duration');
    assert.equal(parseQuery('3 months in quarters')?.from.category, 'calendar duration');
    assert.equal(parseQuery('1 year in days')?.from.category, 'time');
    close(evaluate('2 years in months')?.result, 24);
    assert.equal(parseQuery('1 decade in days')?.from.category, 'time');
    assert.equal(parseQuery('1 century in decades')?.from.category, 'calendar duration');
    close(evaluate('120 months in days')?.result, evaluate('1 decade in days')?.result);
  });

  it('covers scientific, electrical, radiation, thermal, and information units', () => {
    close(evaluate('1 tesla to gauss')?.result, 10000);
    close(evaluate('1 curie to becquerel')?.result, 3.7e10);
    close(evaluate('1 btu per pound to joule per kilogram')?.result, 2326);
    close(evaluate('1 nat to bit (information)')?.result, Math.LOG2E);
  });

  it('converts body-based and historical units exactly', () => {
    for (const [query, expected] of [
      ['15 hands to ft', 5], ['15 hh to in', 60], ['300 cubits to m', 137.16], ['1 span to in', 9], ['2 palms to in', 6],
      ['4 digits to in', 3], ['1 finger to in', .875], ['3 barleycorns to in', 1], ['100 steps to m', 76.2],
      ['1 ell to in', 45], ['1 smoot to in', 67], ['1 league to mi', 3], ['1 link to ft', .66], ['1 pole to ft', 16.5],
      ['1 rood to acre', .25], ['1 section to acres', 640], ['1 township to mi²', 36],
      ['1 cord to ft³', 128], ['1 hogshead to gal (US)', 63], ['1 firkin to gal (Imp)', 9], ['1 shot to fl oz (US)', 1.5], ['20 drops to mL', 1],
      ['1 slug to lb', 32.1740485564], ['20 dwt to oz t', 1], ['3 scruples to gr', 60],
      ['1 furlong per fortnight to m/s', 201.168 / 1209600], ['10 fur/fortnight to mph', 10 * 201.168 / 1209600 / .44704],
    ]) close(evaluate(query)?.result, expected);
  });

  it('resolves perch as a rod or a square rod from the destination unit', () => {
    assert.equal(parseQuery('1 perch to ft')?.from.category, 'length');
    assert.equal(parseQuery('1 perch to acre')?.from.category, 'area');
    close(evaluate('160 perches to acre')?.result, 1);
  });

  it('converts generalized paces and compatible pace/speed values', () => {
    close(evaluate('7:00 min/mi to min/km')?.result, 4.349598345);
    close(evaluate('4:45 minute per mile in minute per kilometer')?.result, 2.9515131631);
    close(evaluate('4:00 min/km to min/mi')?.result, 6.437376);
    close(evaluate('1:20 /100 yd to /100 m')?.result, 87.48906387);
    close(evaluate('1:30 /100 m to /100 yd')?.result, 82.296);
    close(evaluate('1:45 /500 m to /km')?.result, 3.5);
    close(evaluate('72 sec/400 m to min/mi')?.result, 4.828032);
    close(evaluate('2:00 /200 m to /100 m')?.result, 60);
    close(evaluate('7:00 /mi to mph')?.result, 60 / 7);
    close(evaluate('4:00 /km to km/h')?.result, 15);
    close(evaluate('20 km/h to min/km')?.result, 3);
  });

  it('does not invent cross-category mass-to-molar concentration conversions', () => {
    assert.equal(evaluate('1 mg/dL to mmol/L'), null);
    assert.equal(evaluate('1 dBV to dB SPL'), null);
  });

  it('throws for incompatible direct conversions', () => {
    const length = parseQuery('1 m to ft').from;
    const mass = parseQuery('1 kg to lb').from;
    assert.throws(() => convert(1, length, mass));
  });

  it('formats useful precision without negative zero', () => {
    assert.equal(formatNumber(6.2137119224), '6.213711922');
    assert.equal(formatNumber(-0), '0');
    assert.equal(formatNumber(1.25e12), '1.25e+12');
    assert.equal(formatNumber(1.25e-8), '1.25e-8');
    assert.equal(formatNumber(8.88034964647626e-6, 6), '8.88035e-6');
    assert.equal(formatNumber(8.88034964647626e-6, 10), '8.880349646e-6');
    assert.equal(formatNumber(8.88034964647626e-6, 15), '8.88034964647626e-6');
    assert.equal(formatNumber(0.0001, 15), '0.0001');
    assert.equal(formatNumber(6.2137119224, 6), '6.21371');
    assert.equal(formatNumber(6.2137119224, 15), '6.2137119224');
  });

  it('keeps exact temperature landmarks clean at every display precision', () => {
    for (const [query, expected] of [
      ['20 c to f', '68'],
      ['32 f to c', '0'],
      ['491.67 rankine to c', '0'],
      ['80 reaumur to c', '100'],
      ['150 delisle to c', '0'],
      ['33 newton temperature to c', '100'],
      ['7.5 romer to c', '0'],
    ]) {
      const conversion = evaluate(query);
      assert.ok(conversion, query);
      for (const precision of [6, 10, 15]) {
        assert.equal(formatValue(conversion.result, conversion.to, false, precision), expected, `${query} at ${precision} digits`);
      }
    }
  });

  it('enforces absolute zero on every temperature scale', () => {
    for (const [valid, invalid] of [
      ['0 k to c', '-0.001 k to c'],
      ['-273.15 c to k', '-273.151 c to k'],
      ['-459.67 f to c', '-459.671 f to c'],
      ['0 rankine to c', '-0.001 rankine to c'],
      ['-218.52 reaumur to c', '-218.521 reaumur to c'],
      ['559.725 delisle to c', '559.726 delisle to c'],
      ['-90.1395 newton temperature to c', '-90.1405 newton temperature to c'],
      ['-135.90375 romer to c', '-135.90475 romer to c'],
    ]) {
      assert.ok(evaluate(valid), valid);
      assert.equal(evaluate(invalid), null, invalid);
    }
  });

  it('round-trips a swapped conversion when the internal result is preserved', () => {
    const forward = evaluate('1 km in mi');
    const roundedReverse = evaluate(`${formatValue(forward.result, forward.to)} mi in km`);
    const fullPrecisionReverse = evaluate(`${String(forward.result)} mi in km`);
    assert.equal(formatValue(roundedReverse.result, roundedReverse.to), '0.9999999999');
    assert.equal(formatValue(fullPrecisionReverse.result, fullPrecisionReverse.to), '1');
  });

  it('formats pace results like clocks when requested', () => {
    const conversion = evaluate('4:45 minute per mile in minute per kilometer');
    assert.equal(conversion.value, 4.75);
    assert.equal(formatValue(conversion.value, conversion.from, conversion.clockStyle, 15), '4:45');
    assert.equal(formatValue(conversion.result, conversion.to, conversion.clockStyle, 6), '2:57.0906');
    assert.equal(formatValue(conversion.result, conversion.to, conversion.clockStyle, 10), '2:57.09078978');
    assert.equal(formatValue(conversion.result, conversion.to, conversion.clockStyle, 15), '2:57.0907897876404');
    assert.equal(formatValue(conversion.result, conversion.to), '2.951513163');
    const swimPace = evaluate('1:20 /100 yd to /100 m');
    assert.equal(formatValue(swimPace.result, swimPace.to, swimPace.clockStyle, 6), '1:27.4891');
    const longPace = evaluate('90:00 min/mi in min/km');
    assert.equal(formatValue(longPace.result, longPace.to, longPace.clockStyle, 6), '55:55.404');
    assert.equal(formatValue(longPace.result, longPace.to, longPace.clockStyle, 10), '55:55.404438');
  });

  it('preserves case-sensitive symbols and rejects misleading symbol plurals', () => {
    for (const [query, expected, fromSymbol] of [
      ['1 Mm to km', 1000, 'Mm'],
      ['1 MHz to Hz', 1e6, 'MHz'],
      ['1 MN to N', 1e6, 'MN'],
      ['1 MJ to J', 1e6, 'MJ'],
      ['1 MW to W', 1e6, 'MW'],
      ['1 MA to A', 1e6, 'MA'],
      ['1 MV to V', 1e6, 'MV'],
      ['1 MΩ to Ω', 1e6, 'MΩ'],
      ['1 MBq to Bq', 1e6, 'MBq'],
      ['1 T to G', 10000, 'T'],
      ['1 b to B', 0.125, 'bit'],
    ]) {
      const conversion = evaluate(query);
      close(conversion?.result, expected);
      assert.equal(conversion?.from.symbol, fromSymbol);
    }
    assert.equal(evaluate('1 ms to ft'), null);
  });

  it('rejects non-finite and physically invalid reciprocal inputs', () => {
    for (const query of [
      '0 min/mi to mph', '0 km/h to min/km', '0 mpg (US) to L/100km',
      '0 L/100km to mpg (US)', '-1 K to c', '1e308 ly to m',
    ]) assert.equal(evaluate(query), null, query);
  });

  it('formats feet and inches as a result and accepts it as a source', () => {
    const conversion = evaluate('71 in in ft + in');
    close(conversion.result, 5 + 11 / 12);
    assert.equal(formatValue(conversion.result, conversion.to, false, 6), '5 ft 11 in');
    const height = evaluate('180 cm in ft + in');
    assert.equal(formatValue(height.result, height.to, false, 6), '5 ft 10.866 in');
    assert.equal(formatValue(height.result, height.to, false, 10), '5 ft 10.8661417 in');
    assert.equal(formatValue(height.result, height.to, false, 15), '5 ft 10.866141732283 in');
    assert.equal(formatValue(height.result, height.to, false, 17), '5 ft 10.86614173228347 in');
    assert.equal(formatValue(evaluate('-6 in in ft + in').result, conversion.to, false, 6), '-0 ft 6 in');
    close(evaluate('5 ft 11 in to cm')?.result, 180.34);
    close(evaluate(`5' 11" to cm`)?.result, 180.34);
    assert.equal(pairQuery('ft + in', 'cm'), '5 ft 10 in to cm');
  });

  it('maps decimals to significant digits by magnitude and caps at the float limit', () => {
    assert.equal(significantDigitsFor(6367.325634, 2), 6);
    assert.equal(significantDigitsFor(6367.325634, 0), 4);
    assert.equal(significantDigitsFor(0.00123, 2), 3);
    assert.equal(significantDigitsFor(8.88e-6, 0), 1);
    assert.equal(significantDigitsFor(1.25e12, 1), 2);
    assert.equal(significantDigitsFor(149597870700, 10), 15);
    assert.equal(significantDigitsFor(0.5, 15), 15);
  });

  it('formats decimals plainly for everyday results and never rounds small results to zero', () => {
    const plain = value => decimals => formatDecimals(value, undefined, false, decimals);
    assert.deepEqual([0, 1, 2, 3, 15].map(plain(6367.325634)), ['6,367', '6,367.3', '6,367.33', '6,367.326', '6,367.325634']);
    assert.deepEqual([0, 2, 5].map(plain(0.00123)), ['0.001', '0.00123', '0.00123']);
    assert.deepEqual([0, 2, 15].map(plain(8.88034964647626e-6)), ['9e-6', '8.88e-6', '8.88034964647626e-6']);
    assert.deepEqual([0, 1, 3].map(plain(9.4607304725808e12)), ['9e+12', '9.5e+12', '9.461e+12']);
    assert.deepEqual([0, 3, 15].map(plain(2000)), ['2,000', '2,000', '2,000']);
    assert.equal(plain(149597870700)(15), '149,597,870,700');
    assert.equal(plain(11.023113109243878)(15), '11.0231131092439');
    assert.equal(plain(-40)(0), '-40');
    assert.equal(plain(0)(3), '0');
    const celsius = evaluate('72 f to c');
    assert.deepEqual([0, 2, 3].map(decimals => formatDecimals(celsius.result, celsius.to, false, decimals)), ['22', '22.22', '22.222']);
  });

  it('applies decimals to the inches and the seconds of compound results', () => {
    const height = evaluate('180 cm in ft + in');
    assert.deepEqual([0, 1, 2, 3, 15].map(decimals => formatDecimals(height.result, height.to, false, decimals)),
      ['5 ft 11 in', '5 ft 10.9 in', '5 ft 10.87 in', '5 ft 10.866 in', '5 ft 10.8661417322835 in']);
    assert.equal(formatDecimals(evaluate('71 in in ft + in').result, height.to, false, 0), '5 ft 11 in');
    assert.equal(formatDecimals(evaluate('6 ft to ft + in').result, height.to, false, 15), '6 ft 0 in');
    assert.equal(formatDecimals(evaluate('-6 in in ft + in').result, height.to, false, 3), '-0 ft 6 in');
    const pace = evaluate('4:45 min/mi to min/km');
    assert.deepEqual([0, 1, 3, 10, 15].map(decimals => formatDecimals(pace.result, pace.to, pace.clockStyle, decimals)),
      ['2:57', '2:57.1', '2:57.091', '2:57.0907897876', '2:57.09078978764']);
    assert.equal(formatDecimals(pace.result, pace.to, false, 3), '2.952');
    const longPace = evaluate('90:00 min/mi in min/km');
    assert.equal(formatDecimals(longPace.result, longPace.to, longPace.clockStyle, 3), '55:55.404');
    assert.equal(formatDecimals(-pace.result, pace.to, true, 0), '-2:57');
  });

  it('maps the decimals setting to a power-of-two denominator cap', () => {
    assert.deepEqual([0, 1, 3, 4, 6, 15].map(fractionDenominatorFor), [1, 2, 8, 16, 64, 32768]);
  });

  it('formats fractions with familiar denominators and falls back to decimals when a fraction cannot show the value', () => {
    const plain = value => decimals => formatFraction(value, undefined, false, decimals);
    assert.deepEqual([0, 3, 6].map(plain(evaluate('10 cm in in').result)), ['4', '3 7/8', '3 15/16']);
    assert.deepEqual([3, 6].map(plain(evaluate('1 mi to km').result)), ['1 3/5', '1 39/64']);
    assert.equal(plain(evaluate('1 kg in lb').result)(3), '2 1/5');
    assert.equal(plain(1 / 3)(3), '1/3');
    assert.equal(plain(2 / 3)(3), '2/3');
    assert.equal(plain(1 / 7)(3), '1/8', 'sevenths are never shown');
    assert.equal(plain(0.9)(0), '1');
    assert.equal(plain(0.4)(0), '0.4', 'a nonzero result never rounds to zero');
    assert.equal(plain(0.01)(3), '0.01');
    assert.equal(plain(0)(3), '0');
    assert.equal(plain(-2.5)(3), '-2 1/2');
    assert.equal(plain(2000)(15), '2,000');
    assert.equal(plain(2.9999999999999996)(3), '3');
    const area = evaluate('23 m² in mi²');
    assert.equal(formatFraction(area.result, area.to, false, 2), '8.88e-6');
    const astronomical = evaluate('1 au to m');
    assert.equal(formatFraction(astronomical.result, astronomical.to, false, 3), '149,597,870,700');
    assert.equal(formatFraction(NaN, undefined, false, 3), 'NaN');
  });

  it('formats compound and clock-style results in fraction mode', () => {
    const height = evaluate('180 cm in ft + in');
    assert.deepEqual([0, 3, 6].map(decimals => formatFraction(height.result, height.to, false, decimals)), ['5 ft 11 in', '5 ft 10 7/8 in', '5 ft 10 13/15 in']);
    assert.equal(formatFraction(evaluate('5.999 ft to ft + in').result, height.to, false, 3), '6 ft 0 in', 'inches carry into the next foot');
    assert.equal(formatFraction(evaluate('5 ft 0.01 in to ft + in').result, height.to, false, 3), '5 ft 0 in');
    assert.equal(formatFraction(evaluate('0.01 in in ft + in').result, height.to, false, 3), '0 ft 0.01 in', 'a tiny compound result stays visible');
    assert.equal(formatFraction(evaluate('-6 in in ft + in').result, height.to, false, 3), '-0 ft 6 in');
    const pace = evaluate('4:45 min/mi to min/km');
    assert.equal(formatFraction(pace.result, pace.to, pace.clockStyle, 3), '2:57.091', 'clock-style pace ignores fraction mode');
    assert.deepEqual([3, 4, 5].map(decimals => formatFraction(pace.result, pace.to, false, decimals)), ['3', '2 15/16', '2 19/20']);
    assert.equal(formatResult(pace.result, pace.to, false, 5, true), '2 19/20');
    assert.equal(formatResult(pace.result, pace.to, false, 3, false), '2.952');
    assert.equal(formatResult(pace.result, pace.to, false, 3), '2.952');
  });

  it('uses readable scientific notation for very small conversion results', () => {
    const conversion = evaluate('23 m² in mi²');
    assert.equal(formatValue(conversion.result, conversion.to, conversion.clockStyle, 15), '8.88034964647625e-6');
  });
});

describe('supported pairs catalog', () => {
  it('exposes a searchable unit catalog without generating pairs', () => {
    const catalog = supportedUnits();
    assert.equal(catalog.length, 60);
    assert.equal(catalog.reduce((total, group) => total + group.units.length, 0), 543);
    const micrometer = catalog.find(group => group.category === 'length').units.find(unit => unit.symbol === 'µm');
    assert.ok(micrometer.aliases.includes('um'));
    const feetAndInches = catalog.find(group => group.category === 'length').units.find(unit => unit.symbol === 'ft + in');
    assert.equal(feetAndInches.outputOnly, undefined);
    assert.equal(Object.hasOwn(catalog[0], 'pairs'), false);
  });

  it('puts common categories, units, and pairs first', () => {
    const catalog = supportedPairs();
    assert.deepEqual(catalog.slice(0, 6).map(group => group.category), ['length', 'temperature', 'mass', 'volume', 'area', 'speed']);
    assert.deepEqual(catalog[0].units.slice(0, 6).map(unit => unit.symbol), ['km', 'mi', 'm', 'ft', 'cm', 'in']);
    assert.deepEqual(catalog.find(group => group.category === 'pace').units.slice(0, 6).map(unit => unit.symbol), ['min/mi', 'min/km', 'sec/400 m', 'min/100 m', 'min/100 yd', 'min/500 m']);
    assert.ok(catalog[0].pairs[0].popular);
    assert.deepEqual([catalog[0].pairs[0].from.symbol, catalog[0].pairs[0].to.symbol], ['km', 'mi']);
    assert.equal(catalog[0].pairs[0].query, '10 km in mi');
    assert.ok(catalog[0].pairs.some(pair => pair.popular && pair.from.symbol === 'cm' && pair.to.symbol === 'ft + in'));
    assert.ok(!catalog[0].pairs.some(pair => pair.popular && pair.from.symbol === 'cm' && pair.to.symbol === 'in'));
    for (const group of catalog) {
      const firstRegularPair = group.pairs.findIndex(pair => !pair.popular);
      assert.ok(firstRegularPair < 0 || group.pairs.slice(firstRegularPair).every(pair => !pair.popular));
    }
  });

  it('lists and round-trips every directed pair within each category', () => {
    const catalog = supportedPairs();
    assert.equal(catalog.length, 60);
    for (const group of catalog) {
      const expectedPairCount = Object.values(Object.groupBy(group.units, unit => unit.conversionGroup || 'linear'))
        .reduce((total, items) => total + items.filter(unit => !unit.outputOnly).length * (items.length - 1), 0);
      assert.equal(group.pairs.length, expectedPairCount);
      for (const pair of group.pairs) {
        const conversion = evaluate(pair.query);
        assert.ok(conversion, pair.query);
        assert.equal(conversion.from.category, pair.from.category, pair.query);
        assert.equal(conversion.from.symbol, pair.from.symbol, pair.query);
        assert.equal(conversion.to.category, pair.to.category, pair.query);
        assert.equal(conversion.to.symbol, pair.to.symbol, pair.query);
        assert.notEqual(conversion.value, 1, pair.query);
        close(convert(conversion.result, conversion.to, conversion.from), conversion.value, 12);
      }
      assert.ok(group.pairs.every(pair => !pair.from.outputOnly));
    }
    assert.equal(catalog.find(group => group.category === 'calendar duration').pairs.length, 30);
  });

  it('uses practical defaults for common pairs and a non-one fallback for every pair', () => {
    assert.equal(pairQuery('km', 'mi'), '10 km in mi');
    assert.equal(pairQuery('°C', '°F'), '20 °C in °F');
    assert.equal(pairQuery('kg', 'lb'), '70 kg in lb');
    assert.equal(pairQuery('ft + in', 'cm'), '5 ft 10 in to cm');
    assert.equal(pairQuery('min/mi', 'min/km'), '8:00 min/mi in min/km');
    assert.equal(pairQuery('ly', 'pc'), '10 ly in pc');
  });

  it('keeps special compatibility groups from becoming ordinary category-wide pairs', () => {
    const catalog = supportedPairs();
    const sound = catalog.find(group => group.category === 'sound level');
    assert.ok(sound.pairs.some(pair => pair.from.symbol === 'dBm' && pair.to.symbol === 'dBW'));
    assert.ok(!sound.pairs.some(pair => pair.from.symbol === 'dBV' && pair.to.symbol === 'dB SPL'));

    const pace = catalog.find(group => group.category === 'pace');
    assert.ok(pace.pairs.some(pair => pair.from.symbol === 'min/mi' && pair.to.symbol === 'min/km'));
    assert.ok(!pace.pairs.some(pair => pair.to.category === 'speed'));
    close(evaluate('7:00 /mi → mph')?.result, 60 / 7);
  });
});
