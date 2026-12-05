const units = [];

const syntax = text => String(text).normalize('NFKC').replace(/[−–—]/g, '-').replace(/[µμ]/g, 'u').replace(/·/g, ' ').replace(/\s+/g, ' ').trim();
const words = text => syntax(text).toLowerCase();
// Names and listed aliases also match with a trailing "s". Symbols do not, so
// "ms" stays milliseconds rather than meters. A symbol people do pluralize is
// listed as its own alias: ['lb','pound',…,['lb']] is what accepts "lbs".
const names = (name, extra = []) => [...new Set([name, ...extra].flatMap(value => [value, `${value}s`]).map(words))];

function unitDefinition(category, symbol, name, properties, extra = []) {
  const matchAliases = names(name, extra);
  return {
    category,
    symbol,
    name,
    ...properties,
    matchAliases,
    aliases: [...new Set([words(symbol), ...matchAliases])],
  };
}

function add(category, entries) {
  for (const [symbol, name, factor, extra = []] of entries) {
    units.push(unitDefinition(category, symbol, name, { factor }, extra));
  }
}

// Every linear factor is expressed in the first unit (or the SI unit) of its category.
add('length', [
  ['qm','quectometer',1e-30],['rm','rontometer',1e-27],['ym','yoctometer',1e-24],['zm','zeptometer',1e-21],['am','attometer',1e-18],['fm','femtometer',1e-15],['pm','picometer',1e-12],['nm','nanometer',1e-9],['µm','micrometer',1e-6,['micron']],['mm','millimeter',1e-3,['mm']],['cm','centimeter',1e-2,['cm']],['dm','decimeter',.1],['m','meter',1,['metre']],['dam','decameter',10],['hm','hectometer',100],['km','kilometer',1e3,['kilometre','kms','k']],['Mm','megameter',1e6],['Gm','gigameter',1e9],['Å','angstrom',1e-10],['mil','thou',.0000254],['in','inch',.0254,['inches']],['ft','foot',.3048,['feet']],['yd','yard',.9144,['yd']],['rd','rod',5.0292,['pole','perch','perches']],['ch','chain',20.1168],['fur','furlong',201.168],['mi','mile',1609.344],['ftm','fathom',1.8288],['cable','cable length',185.2],['nmi','nautical mile',1852],['au','astronomical unit',149597870700],['ly','light-year',9.4607304725808e15],['pc','parsec',3.085677581491367e16]
]);
// Body-based and historical units use their customary English definitions so
// they stay exact in inches. Useful without a tape measure.
add('length', [['digit','digit',.01905],['finger','finger',.022225,['fingerbreadth']],['barleycorn','barleycorn',.0254/3],['palm','palm',.0762],['hh','hand',.1016,['hands high']],['span','span',.2286],['cubit','cubit',.4572],['step','step',.762],['lk','link',.201168,["gunter's link",'surveyor link']],['ell','ell',1.143,['english ell']],['smoot','smoot',1.7018],['lea','league',4828.032,['statute league']]]);
add('length', [['ft + in', 'feet and inches', .3048, ['foot and inches', 'feet inches']]]);
Object.assign(units.at(-1), { format: 'feet-inches', formatIncludesUnit: true });
add('area', [['mm²','square millimeter',1e-6,['mm2']],['cm²','square centimeter',1e-4,['cm2']],['dm²','square decimeter',.01,['dm2']],['m²','square meter',1,['m2','sq m']],['a','are',100],['ha','hectare',1e4],['km²','square kilometer',1e6,['km2']],['in²','square inch',.00064516,['in2']],['ft²','square foot',.09290304,['ft2','sq ft','square feet']],['yd²','square yard',.83612736,['yd2','sq yd']],['acre','acre',4046.8564224],['mi²','square mile',2589988.110336,['mi2']],['nmi²','square nautical mile',3429904,['nmi2']],['b','barn',1e-28]]);
add('area', [['rd²','square rod',25.29285264,['rd2','sq rod','square perch','square pole','perch','perches']],['rood','rood',1011.7141056],['section','section',2589988.110336,['survey section']],['township','township',93239571.972096,['survey township']]]);
add('volume', [['µL','microliter',1e-6],['mL','milliliter',.001],['cL','centiliter',.01],['dL','deciliter',.1],['L','liter',1,['litre']],['m³','cubic meter',1000,['m3']],['cm³','cubic centimeter',.001,['cm3','cc']],['mm³','cubic millimeter',1e-6,['mm3']],['in³','cubic inch',.016387064,['in3']],['ft³','cubic foot',28.316846592,['ft3']],['yd³','cubic yard',764.554857984,['yd3','cu yd']],['tsp (US)','US teaspoon',.00492892159375,['tsp','teaspoon']],['tbsp (US)','US tablespoon',.01478676478125,['tbsp','tablespoon']],['fl oz (US)','US fluid ounce',.0295735295625,['fl oz','fluid ounce']],['cup (US)','US cup',.2365882365,['cup']],['pt (US)','US liquid pint',.473176473,['pint']],['qt (US)','US liquid quart',.946352946,['quart','qt']],['gal (US)','US liquid gallon',3.785411784,['gallon','gal']],['fl oz (Imp)','Imperial fluid ounce',.0284130625],['gill (Imp)','Imperial gill',.1420653125],['pt (Imp)','Imperial pint',.56826125],['qt (Imp)','Imperial quart',1.1365225],['gal (Imp)','Imperial gallon',4.54609],['tsp (metric)','metric teaspoon',.005],['tbsp (metric)','metric tablespoon',.015],['cup (metric)','metric cup',.25],['tbsp (AU)','Australian tablespoon',.02],['dry pt (US)','US dry pint',.5506104713575,['dry pint','dry pt']],['dry qt (US)','US dry quart',1.101220942715,['dry quart','dry qt']],['dry gal (US)','US dry gallon',4.40488377086,['dry gallon','dry gal']],['pk','US peck',8.80976754172,['peck']],['bu','US bushel',35.23907016688,['bushel']],['bbl (oil)','oil barrel',158.987294928]]);
add('volume', [['gtt','drop',.00005,['drops']],['shot (US)','US shot',.04436029434375,['shot','jigger']],['firkin','firkin',40.91481,['beer firkin']],['hogshead (US)','US hogshead',238.480942392,['hogshead']],['cord','cord',3624.556363776,['cord of wood','firewood cord']]]);
add('mass', [['µg','microgram',1e-6],['mg','milligram',.001],['cg','centigram',.01],['g','gram',1],['dag','decagram',10],['hg','hectogram',100],['kg','kilogram',1000,['kilo','kg']],['t','tonne',1e6,['metric ton']],['ct','carat',.2],['gr','grain',.06479891],['dr','avoirdupois dram',1.7718451953125],['oz','avoirdupois ounce',28.349523125,['ounce','oz']],['lb','pound',453.59237,['lb']],['st','stone',6350.29318],['cwt (US)','US hundredweight',45359.237],['cwt (Imp)','Imperial hundredweight',50802.34544],['ton (US)','short ton',907184.74,['ton']],['ton (Imp)','long ton',1016046.9088],['oz t','troy ounce',31.1034768],['lb t','troy pound',373.2417216],['dwt','pennyweight',1.55517384],['scruple','scruple',1.2959782,['apothecary scruple']],['slug','slug',14593.90294]]);

// Celsius is the numerical reference for absolute temperatures. Keeping the
// common offsets small avoids exposing floating-point cancellation at 15 digits.
function affine(symbol, name, toBase, fromBase, validRange, extra = []) { units.push(unitDefinition('temperature', symbol, name, { toBase, fromBase, ...validRange }, extra)); }
affine('K','kelvin',v=>v-273.15,v=>v+273.15,{ minimum: 0 });
affine('°C','degree Celsius',v=>v,v=>v,{ minimum: -273.15 },['celsius','c']);
affine('°F','degree Fahrenheit',v=>(v-32)*5/9,v=>v*9/5+32,{ minimum: -459.67 },['fahrenheit','f']);
affine('°R','degree Rankine',v=>(v-491.67)*5/9,v=>(v+273.15)*9/5,{ minimum: 0 },['rankine']);
affine('°Ré','degree Reaumur',v=>v*1.25,v=>v*.8,{ minimum: -218.52 },['reaumur']);
affine('°De','degree Delisle',v=>100-v*2/3,v=>(100-v)*1.5,{ maximum: 559.725 },['delisle']);
affine('°N','degree Newton',v=>v*100/33,v=>v*33/100,{ minimum: -90.1395 },['newton','newton temperature']);
affine('°Rø','degree Romer',v=>(v-7.5)*40/21,v=>v*21/40+7.5,{ minimum: -135.90375 },['romer']);

add('speed', [['m/s','meter per second',1],['km/h','kilometer per hour',1/3.6,['kph']],['mph','mile per hour',.44704],['ft/s','foot per second',.3048],['kn','knot',.5144444444444445],['Mach','Mach (approximate)',340.2933,['mach']],['fur/fortnight','furlong per fortnight',201.168/1209600,['furlongs per fortnight']]]);
for (const unit of units.filter(unit => unit.category === 'speed')) unit.conversionGroup = 'pace-speed';
// Pace factors are seconds per meter. This is linear because every unit is time per a fixed distance.
add('pace', [['min/mi','minute per mile',60/1609.344,['/mi']],['min/km','minute per kilometer',.06,['/km']],['sec/400 m','second per 400 meters',1/400,['s/400m','sec/400m','/400m']],['min/100 m','minute per 100 meters',.6,['min/100m']],['min/100 yd','minute per 100 yards',60/91.44,['min/100yd']],['min/500 m','minute per 500 meters',.12,['min/500m']],['s/m','second per meter',1],['sec/100 m','second per 100 meters',.01,['s/100m','sec/100m']],['sec/100 yd','second per 100 yards',1/91.44,['s/100yd','sec/100yd']],['sec/50 m','second per 50 meters',.02,['s/50m','sec/50m']],['sec/50 yd','second per 50 yards',1/45.72,['s/50yd','sec/50yd']]]);
for (const unit of units.filter(unit => unit.category === 'pace')) unit.conversionGroup = 'pace-speed';
add('time', [['ns','nanosecond',1e-9],['µs','microsecond',1e-6],['ms','millisecond',.001],['s','second',1,['sec']],['min','minute',60,['min']],['h','hour',3600,['hr']],['d','day',86400],['wk','week',604800,['wk']],['fortnight','fortnight',1209600],['mo','month (365/12 days)',2628000,['month','average month','mean month','mo']],['yr365','common year',31536000,['year','yr']],['yr366','leap year',31622400],['a','Julian year',31557600],['decade','decade (3,650 days)',315360000,['decades']],['century','century (36,500 days)',3153600000,['centuries']],['millennium','millennium (365,000 days)',31536000000,['millennia']]]);
add('angle', [['rad','radian',1],['mrad','milliradian',.001],['µrad','microradian',1e-6],['°','degree',Math.PI/180,['deg']],['′','arcminute',Math.PI/10800],['″','arcsecond',Math.PI/648000],['gon','gradian',Math.PI/200],['rev','revolution',Math.PI*2,['turn']]]);
add('frequency', [['µHz','microhertz',1e-6],['mHz','millihertz',.001],['Hz','hertz',1],['kHz','kilohertz',1e3],['MHz','megahertz',1e6],['GHz','gigahertz',1e9],['THz','terahertz',1e12],['rpm','revolution per minute',1/60],['rps','revolution per second',1],['cpm','cycle per minute',1/60]]);
add('acceleration', [['m/s²','meter per second squared',1,['m/s2']],['cm/s²','centimeter per second squared',.01,['cm/s2']],['ft/s²','foot per second squared',.3048,['ft/s2']],['Gal','galileo',.01],['g₀','standard gravity',9.80665,['g0']]]);
add('force', [['µN','micronewton',1e-6],['mN','millinewton',.001],['N','newton',1],['kN','kilonewton',1e3],['MN','meganewton',1e6],['dyn','dyne',1e-5],['kgf','kilogram-force',9.80665],['lbf','pound-force',4.4482216152605],['kip','kip-force',4448.2216152605]]);
add('pressure', [['Pa','pascal',1],['hPa','hectopascal',100],['kPa','kilopascal',1e3],['MPa','megapascal',1e6],['GPa','gigapascal',1e9],['bar','bar',1e5],['mbar','millibar',100],['atm','standard atmosphere',101325],['Torr','torr',101325/760],['mmHg','millimeter of mercury',133.322387415],['cmHg','centimeter of mercury',1333.22387415],['inHg','inch of mercury',3386.389],['psi','pound-force per square inch',6894.757293168],['ksi','kip per square inch',6894757.293168],['psf','pound-force per square foot',47.8802589803],['kgf/cm²','kilogram-force per square centimeter',98066.5,['kgf/cm2']],['mmH₂O','millimeter of water',9.80665,['mmh2o']],['cmH₂O','centimeter of water',98.0665,['cmh2o']],['inH₂O','inch of water',249.08891,['inh2o']]]);
add('energy', [['µJ','microjoule',1e-6],['mJ','millijoule',.001],['J','joule',1],['kJ','kilojoule',1e3],['MJ','megajoule',1e6],['GJ','gigajoule',1e9],['Wh','watt-hour',3600],['kWh','kilowatt-hour',3.6e6],['MWh','megawatt-hour',3.6e9],['cal','thermochemical calorie',4.184],['kcal','kilocalorie',4184,['food calorie']],['cal IT','International Table calorie',4.1868],['BTU','International Table BTU',1055.05585262],['therm','US therm',105480400],['ft·lbf','foot-pound force',1.3558179483314],['erg','erg',1e-7],['eV','electronvolt',1.602176634e-19],['keV','kiloelectronvolt',1.602176634e-16],['MeV','megaelectronvolt',1.602176634e-13],['GeV','gigaelectronvolt',1.602176634e-10],['toe','tonne of oil equivalent',41.868e9]]);
add('power', [['µW','microwatt',1e-6],['mW','milliwatt',.001],['W','watt',1],['kW','kilowatt',1e3],['MW','megawatt',1e6],['GW','gigawatt',1e9],['TW','terawatt',1e12],['hp','mechanical horsepower',745.699871582],['PS','metric horsepower',735.49875],['BTU/h','BTU per hour',1055.05585262/3600],['ft·lbf/s','foot-pound force per second',1.3558179483314],['TR','ton of refrigeration',3516.8528420667]]);
add('torque', [['N·m','newton-meter',1],['N·cm','newton-centimeter',.01],['mN·m','millinewton-meter',.001],['kgf·m','kilogram-force meter',9.80665],['kgf·cm','kilogram-force centimeter',.0980665],['lbf·ft','pound-force foot',1.3558179483314],['lbf·in','pound-force inch',.11298482902762],['ozf·in','ounce-force inch',.007061551814226]]);
add('density', [['kg/m³','kilogram per cubic meter',1,['kg/m3']],['g/m³','gram per cubic meter',.001,['g/m3']],['g/L','gram per liter',1],['kg/L','kilogram per liter',1000],['g/mL','gram per milliliter',1000],['g/cm³','gram per cubic centimeter',1000,['g/cm3']],['lb/ft³','pound per cubic foot',16.01846337396,['lb/ft3']],['lb/in³','pound per cubic inch',27679.9047102,['lb/in3']],['oz/in³','ounce per cubic inch',1729.99404439,['oz/in3']]]);
add('volumetric flow', [['m³/s','cubic meter per second',1,['m3/s']],['m³/min','cubic meter per minute',1/60,['m3/min']],['m³/h','cubic meter per hour',1/3600,['m3/h']],['L/s','liter per second',.001],['L/min','liter per minute',.001/60],['L/h','liter per hour',.001/3600],['mL/min','milliliter per minute',1e-6/60],['gpm (US)','US gallon per minute',.003785411784/60],['gph (US)','US gallon per hour',.003785411784/3600],['gpm (Imp)','Imperial gallon per minute',.00454609/60],['ft³/s','cubic foot per second',.028316846592,['ft3/s']],['cfm','cubic foot per minute',.028316846592/60]]);
add('mass flow', [['kg/s','kilogram per second',1],['kg/min','kilogram per minute',1/60],['kg/h','kilogram per hour',1/3600],['g/s','gram per second',.001],['g/min','gram per minute',.001/60],['lb/s','pound per second',.45359237],['lb/min','pound per minute',.45359237/60],['lb/h','pound per hour',.45359237/3600],['t/h','tonne per hour',1000/3600],['ton/h (US)','short ton per hour',907.18474/3600]]);
add('dynamic viscosity', [['Pa·s','pascal-second',1],['mPa·s','millipascal-second',.001],['P','poise',.1],['cP','centipoise',.001],['lb/(ft·s)','pound per foot-second',1.48816394357],['lb/(ft·h)','pound per foot-hour',1.48816394357/3600]]);
add('kinematic viscosity', [['m²/s','square meter per second',1,['m2/s']],['mm²/s','square millimeter per second',1e-6,['mm2/s']],['St','stokes',1e-4],['cSt','centistokes',1e-6],['ft²/s','square foot per second',.09290304,['ft2/s']],['in²/s','square inch per second',.00064516,['in2/s']]]);

add('digital storage', [['bit','bit',.125,['b']],['nibble','nibble',.5],['B','byte',1],...['kB','MB','GB','TB','PB','EB','ZB','YB','RB','QB'].map((s,i)=>[s,`${['kilo','mega','giga','tera','peta','exa','zetta','yotta','ronna','quetta'][i]}byte`,10**((i+1)*3)]),...['KiB','MiB','GiB','TiB','PiB','EiB','ZiB','YiB','RiB','QiB'].map((s,i)=>[s,`${['kibi','mebi','gibi','tebi','pebi','exbi','zebi','yobi','robi','quebi'][i]}byte`,2**((i+1)*10)])]);
add('data rate', [['bit/s','bit per second',1,['b/s']],['B/s','byte per second',8],...['kbit/s','Mbit/s','Gbit/s','Tbit/s','Pbit/s'].map((s,i)=>[s,`${['kilo','mega','giga','tera','peta'][i]}bit per second`,10**((i+1)*3)]),...['kB/s','MB/s','GB/s','TB/s'].map((s,i)=>[s,`${['kilo','mega','giga','tera'][i]}byte per second`,8*10**((i+1)*3)]),...['Kibit/s','Mibit/s','Gibit/s','Tibit/s','Pibit/s','Eibit/s','Zibit/s','Yibit/s'].flatMap((s,i)=>[[s,`${['kibi','mebi','gibi','tebi','pebi','exbi','zebi','yobi'][i]}bit per second`,2**((i+1)*10)],[s.replace('bit','B'),`${['kibi','mebi','gibi','tebi','pebi','exbi','zebi','yobi'][i]}byte per second`,8*2**((i+1)*10)]])]);

// Fuel economy uses liters per 100 km as a reciprocal base.
function fuel(symbol,name,toBase,fromBase,extra=[]) { units.push(unitDefinition('fuel economy', symbol, name, { toBase, fromBase }, extra)); }
fuel('L/100km','liters per 100 kilometers',v=>v,v=>v);
fuel('km/L','kilometers per liter',v=>100/v,v=>100/v);
fuel('mpg (US)','miles per US gallon',v=>235.214583/v,v=>235.214583/v,['mpg']);
fuel('mpg (Imp)','miles per Imperial gallon',v=>282.480936/v,v=>282.480936/v);
fuel('gal/100mi (US)','US gallons per 100 miles',v=>v*2.352145833,v=>v/2.352145833);

add('ratio', [['1','fraction',1],['%','percent',.01],['‰','per mille',.001],['bp','basis point',.0001],['ppm','part per million',1e-6],['ppb','part per billion',1e-9],['ppt','part per trillion',1e-12],['ppq','part per quadrillion',1e-15]]);
const metric = (category, baseSymbol, baseName, specs) => add(category, specs.map(([prefix, factor, pname])=>[`${prefix}${baseSymbol}`,`${pname}${baseName}`,factor]));
metric('electric current','A','ampere',[['n',1e-9,'nano'],['µ',1e-6,'micro'],['m',1e-3,'milli'],['',1,''],['k',1e3,'kilo'],['M',1e6,'mega']]);
add('electric charge', [['nC','nanocoulomb',1e-9],['µC','microcoulomb',1e-6],['mC','millicoulomb',.001],['C','coulomb',1],['Ah','ampere-hour',3600],['mAh','milliampere-hour',3.6],['e','elementary charge',1.602176634e-19]]);
metric('voltage','V','volt',[['µ',1e-6,'micro'],['m',.001,'milli'],['',1,''],['k',1e3,'kilo'],['M',1e6,'mega']]);
metric('resistance','Ω','ohm',[['µ',1e-6,'micro'],['m',.001,'milli'],['',1,''],['k',1e3,'kilo'],['M',1e6,'mega'],['G',1e9,'giga']]);
metric('conductance','S','siemens',[['n',1e-9,'nano'],['µ',1e-6,'micro'],['m',.001,'milli'],['',1,''],['k',1e3,'kilo']]);
metric('capacitance','F','farad',[['p',1e-12,'pico'],['n',1e-9,'nano'],['µ',1e-6,'micro'],['m',.001,'milli'],['',1,'']]);
metric('inductance','H','henry',[['n',1e-9,'nano'],['µ',1e-6,'micro'],['m',.001,'milli'],['',1,'']]);
add('magnetic flux', [['nWb','nanoweber',1e-9],['µWb','microweber',1e-6],['mWb','milliweber',.001],['Wb','weber',1],['Mx','maxwell',1e-8]]);
add('magnetic flux density', [['nT','nanotesla',1e-9],['µT','microtesla',1e-6],['mT','millitesla',.001],['T','tesla',1],['G','gauss',1e-4]]);
add('luminous flux', [['mlm','millilumen',.001],['lm','lumen',1],['klm','kilolumen',1e3]]);
add('illuminance', [['lx','lux',1],['klx','kilolux',1e3],['fc','foot-candle',10.7639104167],['ph','phot',1e4]]);
add('luminance', [['cd/m²','candela per square meter',1,['nit','cd/m2']],['kcd/m²','kilocandela per square meter',1e3,['kcd/m2']],['cd/cm²','candela per square centimeter',1e4,['cd/cm2']],['sb','stilb',1e4],['L','lambert',1e4/Math.PI],['fL','foot-lambert',3.4262590996]]);
add('radioactivity', [['mBq','millibecquerel',.001],['Bq','becquerel',1],['kBq','kilobecquerel',1e3],['MBq','megabecquerel',1e6],['GBq','gigabecquerel',1e9],['Ci','curie',3.7e10],['mCi','millicurie',3.7e7],['µCi','microcurie',3.7e4],['Rd','rutherford',1e6]]);
add('absorbed dose', [['µGy','microgray',1e-6],['mGy','milligray',.001],['Gy','gray',1],['kGy','kilogray',1e3],['rad','rad (dose)',.01]]);
add('equivalent dose', [['µSv','microsievert',1e-6],['mSv','millisievert',.001],['Sv','sievert',1],['rem','rem',.01],['mrem','millirem',1e-5]]);
add('radiation exposure', [['C/kg','coulomb per kilogram',1],['R','roentgen',2.58e-4],['mR','milliroentgen',2.58e-7]]);
add('amount of substance', [['nmol','nanomole',1e-9],['µmol','micromole',1e-6],['mmol','millimole',.001],['mol','mole',1],['kmol','kilomole',1e3],['lb-mol','pound-mole',453.59237]]);
add('catalytic activity', [['nkat','nanokatal',1e-9],['µkat','microkatal',1e-6],['mkat','millikatal',.001],['kat','katal',1],['U','enzyme unit',1/6e7]]);
add('molar concentration', [['mol/L','mole per liter',1],['mmol/L','millimole per liter',.001],['µmol/L','micromole per liter',1e-6],['nmol/L','nanomole per liter',1e-9],['mol/m³','mole per cubic meter',.001,['mol/m3']]]);
add('mass concentration', [['kg/m³','kilogram per cubic meter',1,['kg/m3']],['g/L','gram per liter',1],['mg/L','milligram per liter',.001],['µg/L','microgram per liter',1e-6],['ng/L','nanogram per liter',1e-9],['mg/dL','milligram per deciliter',.01],['g/dL','gram per deciliter',10],['mg/mL','milligram per milliliter',1]]);
add('specific energy', [['J/kg','joule per kilogram',1],['kJ/kg','kilojoule per kilogram',1e3],['MJ/kg','megajoule per kilogram',1e6],['Wh/kg','watt-hour per kilogram',3600],['kWh/kg','kilowatt-hour per kilogram',3.6e6],['kcal/kg','kilocalorie per kilogram',4184],['BTU/lb','BTU per pound',2326]]);
add('volumetric energy density', [['J/m³','joule per cubic meter',1,['j/m3']],['kJ/m³','kilojoule per cubic meter',1e3,['kj/m3']],['MJ/m³','megajoule per cubic meter',1e6,['mj/m3']],['Wh/L','watt-hour per liter',3.6e6],['kWh/L','kilowatt-hour per liter',3.6e9],['BTU/ft³','BTU per cubic foot',37258.9458078,['btu/ft3']]]);
add('irradiance', [['W/m²','watt per square meter',1,['w/m2']],['kW/m²','kilowatt per square meter',1e3,['kw/m2']],['W/cm²','watt per square centimeter',1e4,['w/cm2']],['mW/cm²','milliwatt per square centimeter',10,['mw/cm2']],['BTU/(h·ft²)','BTU per hour square foot',3.154590745,['btu/(h ft2)']]]);
add('thermal conductivity', [['W/(m·K)','watt per meter-kelvin',1],['mW/(m·K)','milliwatt per meter-kelvin',.001],['BTU/(h·ft·°F)','BTU per hour-foot-degree Fahrenheit',1.730734666]]);
add('heat transfer coefficient', [['W/(m²·K)','watt per square meter-kelvin',1,['w/(m2 k)']],['BTU/(h·ft²·°F)','BTU per hour-square foot-degree Fahrenheit',5.678263341]]);
add('specific heat capacity', [['J/(kg·K)','joule per kilogram-kelvin',1],['kJ/(kg·K)','kilojoule per kilogram-kelvin',1e3],['cal/(g·°C)','calorie per gram-degree Celsius',4184],['BTU/(lb·°F)','BTU per pound-degree Fahrenheit',4186.8]]);
add('thermal resistance', [['m²·K/W','square meter-kelvin per watt',1,['m2 k/w']],['ft²·°F·h/BTU','square foot-degree Fahrenheit-hour per BTU',.1761101838,['ft2 f h/btu']]]);
add('typography', [['pt','PostScript point',1/72],['pc','pica',1/6],['px','CSS reference pixel',1/96],['Q','CSS quarter-millimeter',.25/25.4],['mm','millimeter',1/25.4],['cm','centimeter',1/2.54],['in','inch',1]]);
add('pixel density', [['ppi','pixels per inch',1],['dpi','dots per inch',1],['px/cm','pixels per centimeter',2.54],['dpcm','dots per centimeter',2.54]]);
add('symbol rate', [['Bd','baud',1],['kBd','kilobaud',1e3],['MBd','megabaud',1e6],['GBd','gigabaud',1e9]]);
add('information content', [['bit','bit (information)',1,['b']],['nat','nat',1/Math.LN2],['Hart','hartley',Math.LOG2E*Math.LN10]]);

// Only genuinely compatible logarithmic quantities share a conversion group.
add('sound level', [['dB','decibel ratio',1],['Np','neper ratio',20/Math.LN10]]);
for (const unit of units.filter(unit => unit.category === 'sound level')) unit.conversionGroup = 'sound ratio';
add('sound level', [['dBm','decibel-milliwatt',1],['dBW','decibel-watt',1],['dBV','decibel-volt',1],['dBu','dBu',1],['dB SPL','sound pressure level',1]]);
for (const unit of units.filter(unit => ['dBm','dBW'].includes(unit.symbol))) unit.conversionGroup = 'sound power';
for (const unit of units.filter(unit => ['dBV','dBu','dB SPL'].includes(unit.symbol))) unit.conversionGroup = unit.symbol;
// dBm and dBW need an offset rather than a scale.
const dbm=units.find(u=>u.symbol==='dBm'), dbw=units.find(u=>u.symbol==='dBW');
Object.assign(dbm,{toBase:v=>v,fromBase:v=>v}); Object.assign(dbw,{toBase:v=>v+30,fromBase:v=>v-30});

// Calendar units have exact ratios to one another. Everyday questions like
// "1 month in days" are answered by the time category instead, where a bare
// month is 365/12 days, a bare year is the 365-day common year, and a decade is
// 3,650 days, matching Google. The pair resolver picks whichever category can
// satisfy the query and prefers calendar on ties, and the ratios agree in both.
add('calendar duration', [['month','calendar month',1/12,['months','mo']],['quarter','calendar quarter',1/4,['quarters']],['year','calendar year',1,['years','yr']],['decade','decade',10],['century','century',100,['centuries']],['millennium','millennium',1000,['millennia']]]);

// Pay rates follow the convention Google and most salary calculators use: a
// 40-hour week and 52 weeks, so 2,080 hours a year, 8 hours a day, biweekly
// as every two weeks (26 paychecks), and semimonthly as twice a month (24).
// Factors are the per-hour share of each period. A bare "60k" with no period
// is read as a yearly salary, the way people say it.
// Bare "hour", "yr", and "month" also match here, but the time and calendar
// categories sit earlier in the popularity order and win ties, so "1 year in
// hours" stays a time question while "25 an hour in a year" is a pay question.
// An amount written as money ("$25 hr in yr", "50k yr in hr") is a pay question.
add('pay rate', [
  ['hourly','per hour',1,['an hour','per hr','/hr','/h','/hour','hr','hour','ph','p/h','wage']],
  ['daily','per day',1/8,['a day','/day','/d','day','day rate']],
  ['weekly','per week',1/40,['a week','/wk','/week','wk','week']],
  ['biweekly','every two weeks',1/80,['bi-weekly','bi weekly','every 2 weeks','every other week','fortnightly','per fortnight','a fortnight','/fortnight','paycheck','per paycheck','a paycheck','paycheque','per pay period']],
  ['semimonthly','twice a month',24/2080,['semi-monthly','semi monthly','twice monthly']],
  ['monthly','per month',12/2080,['a month','/mo','/month','mo','month']],
  ['yearly','per year',1/2080,['a year','a yr','per yr','/yr','/year','yr','year','annual','annually','per annum','pa','p/a','salary','a salary','income']],
]);

add('temperature difference', [['K Δ','kelvin difference',1,['delta k']],['°C Δ','Celsius difference',1,['delta c']],['°F Δ','Fahrenheit difference',5/9,['delta f']],['°R Δ','Rankine difference',5/9,['delta r']]]);

const byAlias = new Map();
const byExactSymbol = new Map();
const byFoldedSymbol = new Map();
const addMatch = (map, key, unit) => map.set(key, [...(map.get(key) || []), unit]);
for (const unit of units) {
  addMatch(byExactSymbol, syntax(unit.symbol), unit);
  addMatch(byFoldedSymbol, words(unit.symbol), unit);
  for (const alias of unit.matchAliases) {
  const matches = byAlias.get(alias) || [];
  matches.push(unit); byAlias.set(alias, matches);
  }
}

// Bare names such as "gallon", "pint", "ton", "cup", and "tbsp" mean different
// units in different places. The US unit owns the bare alias, and each other
// region lists the units those words mean there instead. Symbols and full
// names ("gal (US)", "US liquid gallon") always mean what they say.
//   us    US gallon family, short ton, US cup and spoons
//   uk    Imperial gallon family, long ton, metric cup and spoons (also Ireland, New Zealand)
//   ca    Imperial gallon family, short ton, metric cup and spoons
//   au    as uk, with the 20 mL Australian tablespoon
//   intl  no local gallon, so the US one; "ton" is the tonne; metric cup and spoons
// "imperial" is not a region anyone picks. It serves "imperial gallon" and "uk pint".
const regionalPairs = (symbols, variant) => symbols.map(symbol => [`${symbol} (US)`, `${symbol} (${variant})`]);
const imperialUnits = regionalPairs(['fl oz', 'pt', 'qt', 'gal', 'mpg', 'ton'], 'Imp');
const metricKitchen = regionalPairs(['tsp', 'tbsp', 'cup'], 'metric');
const regionalUnits = Object.fromEntries(Object.entries({
  uk: [...imperialUnits, ...metricKitchen],
  ca: [...imperialUnits.slice(0, -1), ...metricKitchen],
  au: [...imperialUnits, ...metricKitchen, ['tbsp (US)', 'tbsp (AU)']],
  intl: [...metricKitchen, ['ton (US)', 't']],
  imperial: imperialUnits,
}).map(([region, swaps]) => [region, new Map(swaps.map(([from, to]) => {
  const source = units.find(unit => unit.symbol === from);
  return [source, units.find(unit => unit.symbol === to && unit.category === source.category)];
}))]));
// Australia replaces every regional unit, so its keys are the full list of them.
const isRegional = unit => regionalUnits.au.has(unit);
// Where each bare name's customary meaning is used. Any other place, and a
// locale that cannot be read, gets the international set.
const localeRegions = { US: 'us', PR: 'us', GU: 'us', VI: 'us', AS: 'us', MP: 'us', UM: 'us', LR: 'us', GB: 'uk', IE: 'uk', IM: 'uk', JE: 'uk', GG: 'uk', NZ: 'uk', CA: 'ca', AU: 'au' };
export function unitRegionFor(locale) {
  try {
    return localeRegions[new Intl.Locale(locale).maximize().region] || 'intl';
  } catch { return 'intl'; }
}

// Calendar duration sits ahead of time so a query both can answer, such as
// "2 years in months", uses the exact calendar ratio and its unit names.
const popularCategoryOrder = ['length', 'temperature', 'mass', 'volume', 'area', 'speed', 'pace', 'calendar duration', 'time', 'digital storage', 'energy', 'pressure', 'power', 'fuel economy', 'pay rate'];
const popularUnits = new Map(Object.entries({
  length: ['km', 'mi', 'm', 'ft', 'cm', 'in', 'ft + in'], temperature: ['°C', '°F', 'K'], mass: ['kg', 'lb', 'g', 'oz'],
  volume: ['L', 'gal (US)', 'mL', 'fl oz (US)', 'cup (US)'], area: ['m²', 'ft²', 'ha', 'acre'],
  speed: ['km/h', 'mph', 'm/s'], pace: ['min/mi', 'min/km', 'sec/400 m', 'min/100 m', 'min/100 yd', 'min/500 m'], time: ['min', 'h', 'd', 's'], 'digital storage': ['MB', 'MiB', 'GB', 'GiB'],
  energy: ['kJ', 'kcal', 'kWh', 'J'], pressure: ['bar', 'psi', 'kPa'], power: ['kW', 'hp', 'W'],
  'fuel economy': ['L/100km', 'mpg (US)', 'km/L'], 'pay rate': ['hourly', 'yearly', 'monthly', 'biweekly', 'weekly', 'daily', 'semimonthly']
}));
const popularPairList = [
  ['km', 'mi'], ['m', 'ft'], ['cm', 'ft + in'], ['°C', '°F'], ['°C', 'K'], ['kg', 'lb'], ['g', 'oz'],
  ['L', 'gal (US)'], ['mL', 'fl oz (US)'], ['cup (US)', 'mL'], ['m²', 'ft²'], ['ha', 'acre'],
  ['km/h', 'mph'], ['m/s', 'mph'], ['h', 'min'], ['d', 'h'], ['MB', 'MiB'], ['GB', 'GiB'],
  ['kJ', 'kcal'], ['kWh', 'J'], ['bar', 'psi'], ['kPa', 'psi'], ['kW', 'hp'], ['L/100km', 'mpg (US)'],
  ['hourly', 'yearly'], ['yearly', 'monthly']
];
const popularPairKeys = new Set(popularPairList.flatMap(([from, to]) => [`${from}\0${to}`, `${to}\0${from}`]));

// Pair pickers should open on recognizable real-world examples instead of a
// wall of "1" conversions. Defaults belong to the source unit; uncommon units
// deliberately fall back to 10, which is still more useful for comparing scale.
const sourceDefaults = new Map(Object.entries({
  'length\0km': 10, 'length\0mi': 5, 'length\0m': 2, 'length\0ft': 6, 'length\0cm': 180, 'length\0in': 12, 'length\0ft + in': 5 + 10 / 12, 'length\0hh': 15, 'length\0cubit': 300, 'length\0step': 100, 'length\0lea': 3,
  'area\0m²': 100, 'area\0ft²': 1000, 'area\0ha': 10, 'area\0acre': 25,
  'volume\0mL': 500, 'volume\0L': 2, 'volume\0fl oz (US)': 16, 'volume\0cup (US)': 2, 'volume\0gal (US)': 5,
  'mass\0g': 100, 'mass\0kg': 70, 'mass\0oz': 8, 'mass\0lb': 150,
  'temperature\0K': 293.15, 'temperature\0°C': 20, 'temperature\0°F': 70, 'temperature\0°R': 527.67,
  'temperature\0°Ré': 16, 'temperature\0°De': 120, 'temperature\0°N': 6.6, 'temperature\0°Rø': 18,
  'speed\0m/s': 10, 'speed\0km/h': 100, 'speed\0mph': 60, 'speed\0ft/s': 30, 'speed\0kn': 20, 'speed\0Mach': 2,
  'pace\0min/mi': '8:00', 'pace\0min/km': '5:00', 'pace\0sec/400 m': '1:30', 'pace\0min/100 m': '2:00',
  'pace\0min/100 yd': '2:00', 'pace\0min/500 m': '2:00', 'pace\0s/m': 2, 'pace\0sec/100 m': '1:30',
  'pace\0sec/100 yd': '1:30', 'pace\0sec/50 m': '0:45', 'pace\0sec/50 yd': '0:45',
  'time\0ns': 1000, 'time\0µs': 1000, 'time\0ms': 500, 'time\0s': 60, 'time\0min': 30, 'time\0h': 8,
  'time\0d': 7, 'time\0wk': 4, 'time\0fortnight': 2, 'time\0mo': 3, 'time\0yr365': 10, 'time\0yr366': 10, 'time\0a': 10,
  'angle\0rad': 3.14159, 'angle\0°': 90, 'angle\0′': 60, 'angle\0″': 60, 'angle\0rev': 2,
  'pressure\0kPa': 200, 'pressure\0bar': 2, 'pressure\0atm': 2, 'pressure\0mmHg': 760, 'pressure\0inHg': 30, 'pressure\0psi': 30,
  'energy\0J': 1000, 'energy\0kJ': 500, 'energy\0kWh': 10, 'energy\0kcal': 500,
  'power\0W': 1000, 'power\0kW': 100, 'power\0hp': 150,
  'digital storage\0B': 1024, 'digital storage\0kB': 1000, 'digital storage\0KiB': 1024,
  'digital storage\0MB': 100, 'digital storage\0MiB': 100, 'digital storage\0GB': 100, 'digital storage\0GiB': 100,
  'data rate\0bit/s': 100, 'data rate\0Mbit/s': 100, 'data rate\0Gbit/s': 10,
  'fuel economy\0L/100km': 8, 'fuel economy\0km/L': 12, 'fuel economy\0mpg (US)': 30,
  'fuel economy\0mpg (Imp)': 35, 'fuel economy\0gal/100mi (US)': 3,
  'ratio\0%': 20, 'ratio\0bp': 100, 'ratio\0ppm': 100,
  'calendar duration\0month': 12, 'calendar duration\0quarter': 4, 'calendar duration\0year': 10,
  'typography\0pt': 12, 'typography\0px': 16, 'typography\0mm': 210, 'typography\0cm': 21, 'typography\0in': 8.5,
  'pay rate\0hourly': 25, 'pay rate\0daily': 200, 'pay rate\0weekly': 1000, 'pay rate\0biweekly': 2000,
  'pay rate\0semimonthly': 2500, 'pay rate\0monthly': 5000, 'pay rate\0yearly': 60000,
  'pixel density\0ppi': 96, 'pixel density\0dpi': 300, 'pixel density\0px/cm': 38, 'pixel density\0dpcm': 118,
}));

const unitSymbol = unit => typeof unit === 'string' ? unit : unit?.symbol;
const pairIsCompatible = (from, to) => from.category === to.category && from.conversionGroup === to.conversionGroup || from.conversionGroup === 'pace-speed' && to.conversionGroup === 'pace-speed';

function unitCandidates(text, region) {
  let raw = syntax(text).replace(/^degrees?\s+/i, '');
  let requestedCategory;
  const qualifier = raw.match(/^(.*?)\s+\(([^()]+)\)$/);
  if (qualifier && units.some(unit => words(unit.category) === words(qualifier[2]))) {
    raw = qualifier[1];
    requestedCategory = words(qualifier[2]);
  }
  const candidates = new Map();
  const include = (matches, rank) => {
    for (const unit of matches || []) {
      if (requestedCategory && words(unit.category) !== requestedCategory) continue;
      const current = candidates.get(unit);
      if (current === undefined || rank < current) candidates.set(unit, rank);
    }
  };
  const key = words(raw);
  // A bare regional name becomes the region's unit. With `only`, for a name
  // that states its own region, anything that region does not define is dropped.
  const regional = (alias, place, only) => (byAlias.get(alias) || []).flatMap(unit => {
    if (!isRegional(unit) || names(unit.name).includes(alias)) return only ? [] : [unit];
    const local = regionalUnits[place]?.get(unit);
    return local ? [local] : only && place !== 'us' ? [] : [unit];
  });
  // "us gallon", "uk pint", or "metric cup" names a region outright, whatever the setting.
  const named = key.match(/^(us|uk|imp|imperial|metric) (.+)/);
  include(byExactSymbol.get(raw), 0);
  include(regional(key, region), 1);
  if (named) include(regional(named[2], { us: 'us', metric: 'intl' }[named[1]] || 'imperial', true), 1);
  include(byFoldedSymbol.get(key), 2);
  return [...candidates].map(([unit, rank]) => ({ unit, rank }));
}

function resolveTextPair(fromText, toText, fromOverride, toOverride, region, money) {
  const fromMatches = fromOverride ? [{ unit: fromOverride, rank: 0 }] : unitCandidates(fromText, region);
  const toMatches = toOverride ? [{ unit: toOverride, rank: 0 }] : unitCandidates(toText, region);
  const compatible = fromMatches.flatMap(from => toMatches
    .filter(to => pairIsCompatible(from.unit, to.unit))
    .map(to => ({ from: from.unit, to: to.unit, score: from.rank + to.rank })));
  const pay = money ? compatible.filter(candidate => candidate.from.category === 'pay rate') : [];
  const candidates = pay.length ? pay : compatible;
  if (!candidates.length) return null;
  const categoryRank = category => {
    const rank = popularCategoryOrder.indexOf(category);
    return rank < 0 ? popularCategoryOrder.length : rank;
  };
  candidates.sort((a, b) => a.score - b.score || categoryRank(a.from.category) - categoryRank(b.from.category));
  return candidates[0];
}

function resolvePair(from, to) {
  const fromSymbol = unitSymbol(from), toSymbol = unitSymbol(to);
  const fromCategory = typeof from === 'object' ? from?.category : undefined;
  const toCategory = typeof to === 'object' ? to?.category : undefined;
  const fromMatches = units.filter(unit => unit.symbol === fromSymbol && (!fromCategory || unit.category === fromCategory));
  const toMatches = units.filter(unit => unit.symbol === toSymbol && (!toCategory || unit.category === toCategory));
  for (const source of fromMatches) {
    const destination = toMatches.find(candidate => pairIsCompatible(source, candidate));
    if (destination) return { from: source, to: destination };
  }
  return null;
}

export function defaultPairValue(from, to) {
  const pair = resolvePair(from, to);
  return pair ? sourceDefaults.get(`${pair.from.category}\0${pair.from.symbol}`) ?? 10 : 10;
}

export function pairQuery(from, to, value = defaultPairValue(from, to)) {
  const pair = resolvePair(from, to);
  const possiblePairs = pair ? units.filter(candidate => candidate.symbol === pair.from.symbol)
    .flatMap(source => units.filter(candidate => candidate.symbol === pair.to.symbol && pairIsCompatible(source, candidate))) : [];
  const qualifyPair = possiblePairs.length > 1;
  const token = unit => qualifyPair ? `${unit.symbol} (${unit.category})` : unit.symbol;
  const fromToken = pair ? token(pair.from) : unitSymbol(from);
  const toToken = pair ? token(pair.to) : unitSymbol(to);
  if (pair?.from.format === 'feet-inches') {
    const amount = typeof value === 'string' && /\bft\b.*\bin\b/i.test(value)
      ? value.trim()
      : formatValue(Number(value), pair.from, false, 15);
    return `${amount} to ${toToken}`;
  }
  return `${value} ${fromToken} in ${toToken}`;
}

export function supportedUnits() {
  const categories = new Map();
  for (const unit of units) {
    const category = categories.get(unit.category) || [];
    category.push({ name: unit.name, symbol: unit.symbol, query: unit.name, aliases: unit.aliases, category: unit.category, conversionGroup: unit.conversionGroup, outputOnly: unit.outputOnly, format: unit.format, formatIncludesUnit: unit.formatIncludesUnit }); categories.set(unit.category, category);
  }
  return [...categories].map(([category, categoryUnits], sourceIndex) => {
    const preferred = popularUnits.get(category) || [];
    const units = categoryUnits.map((unit, index) => ({ unit, index })).sort((a, b) => {
      const aRank = preferred.indexOf(a.unit.symbol), bRank = preferred.indexOf(b.unit.symbol);
      return (aRank < 0 ? Infinity : aRank) - (bRank < 0 ? Infinity : bRank) || a.index - b.index;
    }).map(({ unit }) => unit);
    const rank = popularCategoryOrder.indexOf(category);
    return { category, units, popular: rank >= 0, rank: rank < 0 ? Infinity : rank, sourceIndex };
  }).sort((a, b) => a.rank - b.rank || a.sourceIndex - b.sourceIndex).map(({ rank, sourceIndex, ...group }) => group);
}

export function supportedPairs() {
  return supportedUnits().map(group => {
    const pairs = group.units.filter(from => !from.outputOnly).flatMap(from => group.units.filter(to => to !== from && to.conversionGroup === from.conversionGroup).map(to => ({
      from, to, query: pairQuery(from, to), popular: popularPairKeys.has(`${from.symbol}\0${to.symbol}`)
    }))).map((pair, index) => ({ pair, index })).sort((a, b) => Number(b.pair.popular) - Number(a.pair.popular) || a.index - b.index).map(({ pair }) => pair);
    return { ...group, pairs };
  });
}

const decimalPattern = '(?:(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d*)?|\\.\\d+)';
// Fractions: 3/4, a mixed number written 1 3/4 or 1-3/4, and vulgar-fraction
// glyphs such as ½, which are rewritten to n/d before parsing.
const fractionPattern = '(?:\\d+(?:[ \\t]+|-))?\\d+/\\d+';
const amountPattern = `(?:${fractionPattern}|${decimalPattern})`;
const numericPattern = `[+-]?(?:\\d+(?::\\d{2})?:\\d{2}(?:\\.\\d*)?|${fractionPattern}|${decimalPattern}(?:e[+-]?\\d+)?)`;
// NFKC turns ½ into 1⁄2 (with a fraction slash); a digit right before the glyph gets a space.
const expandVulgarFractions = text => text.replace(/(\d?)\s*([¼-¾⅐-⅞])/g, (_, digit, glyph) => `${digit && `${digit} `}${glyph.normalize('NFKC').replace('⁄', '/')}`);
const amountFromToken = token => {
  const fraction = token.match(/^([+-]?)(?:(\d+)(?:[ \t]+|-))?(\d+)\/(\d+)$/);
  if (!fraction) return Number(token.replace(/,/g, ''));
  return (fraction[1] === '-' ? -1 : 1) * (Number(fraction[2] || 0) + Number(fraction[3]) / Number(fraction[4]));
};

// Salary questions arrive with a currency, "k" amounts, and filler such as
// "is how much" or "salary" next to a period word. The currency is stripped
// before parsing and echoed on pay-rate results; everything else is dropped.
const currencyWordPattern = /\b(?:(dollars?|bucks|usd)|(euros?|eur)|gbp|quid)\b/i;
const payPeriodPattern = '(?:hour|dai|week|bi-?week|semi-?month|month|year)ly|annual(?:ly)?|(?:an?|per) (?:hour|hr|day|week|wk|month|mo|year|yr)|every (?:two|2|other) weeks?|twice a month';
const thousandsPattern = new RegExp(`^([+-]?${decimalPattern})k$`, 'i');
const leadingPayPattern = new RegExp(`^\\s*(?:(?:minimum|min) )?(wage|salary)(?: of)? ([+-]?${decimalPattern}k?)(?=\\s|$)`, 'i');
const payFillerPattern = new RegExp(`\\b(${payPeriodPattern}) (?:salary|pay|wages?|income|rate|earnings)\\b`, 'gi');
function moneyQuery(text) {
  let currency;
  const clean = text
    .replace(/[$£€¥₹]/g, symbol => { currency ??= symbol; return ''; })
    .replace(/,(?!\d)|\?\s*$/g, ' ')
    .replace(/^\s*(?:how much is|what(?:'s| is|s)|convert|i (?:make|earn|get(?: paid)?)|making|earning)\s+/i, '')
    .replace(leadingPayPattern, (_, word, amount) => `${amount} ${/wage/i.test(word) ? 'per hour' : 'per year'}`)
    .replace(payFillerPattern, '$1')
    .replace(/\s+/g, ' ').trim();
  const word = clean.match(currencyWordPattern);
  if (!word) return { clean, currency };
  return { clean: clean.replace(currencyWordPattern, '').replace(/\s+/g, ' ').trim(), currency: currency ?? (word[1] ? '$' : word[2] ? '€' : '£') };
}
const isPayRate = text => unitCandidates(text).some(({ unit }) => unit.category === 'pay rate');
const bareSalary = text => {
  const thousands = text.trim().match(thousandsPattern);
  return thousands ? [String(amountFromToken(thousands[1]) * 1000), 'yearly'] : null;
};

// `region` is 'us', 'uk', 'ca', 'au', or 'intl' and decides what bare regional names mean.
export function parseQuery(input, region = 'us') {
  if (typeof input !== 'string') return null;
  const { clean: moneyText, currency } = moneyQuery(input);
  const normalized = expandVulgarFractions(moneyText.replace(/[−–—]/g, '-')).trim();
  const compound = normalized.match(new RegExp(`^([+-]?)(${amountPattern})\\s*(?:ft|foot|feet|')\\s*(${amountPattern})\\s*(?:in(?:ch(?:es)?)?|\")\\s+(?:in(?:to)?|to|as|→)\\s+(.+?)\\s*\\??$`, 'i'));
  const compoundValue = compound ? (compound[1] === '-' ? -1 : 1) * (amountFromToken(compound[2]) + amountFromToken(compound[3]) / 12) : undefined;
  let match = compound ? [compound[0], String(compoundValue), 'ft + in', compound[4]] : null;
  if (!match) {
    const numeric = new RegExp(`^${numericPattern}$`, 'i');
    const splitValueUnit = text => {
      for (let index = text.length - 1; index > 0; index--) {
        const value = text.slice(0, index).trimEnd();
        const unitText = text.slice(index);
        const unit = unitText.trimStart();
        if (!/^\s/.test(unitText) && /^\d/.test(unit)) continue;
        const paceLike = /^(?:(?:s|sec|second|min|minute|h|hr|hour)\s*)?\//i.test(unit);
        if (unit && numeric.test(value) && (paceLike || unitCandidates(unit).length)) return [value, unit];
        const thousands = unit && value.match(thousandsPattern);
        if (thousands && isPayRate(unit)) return [String(amountFromToken(thousands[1]) * 1000), unit, true];
      }
      return null;
    };
    const connector = /\s+(?:in(?:to)?|to|as|→|=|equals|is how much(?: in| as)?|how much(?: in| as)?|is what(?: in)?|what(?: in)?|is)\s+/ig;
    for (let searchIndex = 0; searchIndex < normalized.length;) {
      connector.lastIndex = searchIndex;
      const separator = connector.exec(normalized);
      if (!separator) break;
      const head = normalized.slice(0, separator.index);
      const destination = normalized.slice(separator.index + separator[0].length).replace(/\?\s*$/, '').trim();
      const source = (isPayRate(destination) && bareSalary(head)) || splitValueUnit(head);
      if (source && destination) {
        match = [normalized, source[0], source[1], destination, source[2]];
        break;
      }
      searchIndex = separator.index + 1;
    }
    // Pay questions often skip the connector: "25 an hour yearly". Only pay
    // rates get this treatment, so other categories keep rejecting fragments.
    for (let index = normalized.length - 1; !match && index > 0; index--) {
      if (normalized[index] !== ' ') continue;
      const destination = normalized.slice(index + 1);
      if (!isPayRate(destination)) continue;
      const source = bareSalary(normalized.slice(0, index)) || splitValueUnit(normalized.slice(0, index));
      if (source && isPayRate(source[1])) match = [normalized, source[0], source[1], destination, source[2]];
    }
  }
  if (!match) return null;
  const clean = value => words(value).replace(/^degrees?\s+/, '');
  const clockInput = match[1].includes(':');
  const clockSign = match[1].startsWith('-') ? -1 : 1;
  const clockParts = match[1].replace(/^[+-]/, '').split(':').map(Number);
  if (clockInput && clockParts.slice(1).some(part => part >= 60)) return null;
  const clockValue = clockSign * clockParts.reduce((total, part) => total * 60 + part, 0);
  const paceUnit = (text, clockStyle = false) => {
    const pace = clean(text).match(/^(?:(s|sec|second|min|minute|h|hr|hour)\s*)?\/\s*(?:(\d+(?:\.\d+)?)\s*)?(.+)$/);
    if (!pace) return null;
    const distance = Number(pace[2] || 1);
    const length = unitCandidates(pace[3]).map(candidate => candidate.unit).find(unit => unit.category === 'length');
    if (!length || !Number.isFinite(distance) || distance <= 0) return null;
    const timeSymbol = pace[1] || (clockStyle || distance * length.factor <= 500 ? 'sec' : 'min');
    const seconds = /^(?:h|hr|hour)$/.test(timeSymbol) ? 3600 : /^(?:min|minute)$/.test(timeSymbol) ? 60 : 1;
    const distanceSymbol = `${pace[2] ? `${pace[2]} ` : ''}${length.symbol}`;
    return { category: 'pace', conversionGroup: 'pace-speed', symbol: `${pace[1] ? `${pace[1]}/` : '/'}${distanceSymbol}`, name: `${timeSymbol} per ${distanceSymbol}`, factor: seconds / (distance * length.factor) };
  };
  const fromPace = paceUnit(match[2], clockInput);
  const toPace = paceUnit(match[3]);
  const pair = resolveTextPair(match[2], match[3], fromPace, toPace, region, currency !== undefined || match[4]);
  if (!pair || pair.from.outputOnly) return null;
  const { from, to } = pair;
  if (clockInput && from.category !== 'pace') return null;
  const clockUnitSeconds = from.category === 'pace'
    ? /^(?:min)\//.test(from.symbol) ? 60 : /^(?:h)\//.test(from.symbol) ? 3600 : 1
    : 1;
  const value = compound ? compoundValue : clockInput ? clockValue / clockUnitSeconds : amountFromToken(match[1]);
  if (!Number.isFinite(value)) return null;
  return from.category === 'pay rate' && currency ? { value, from, to, clockStyle: clockInput, currency } : { value, from, to, clockStyle: clockInput };
}

export function convert(value, from, to) {
  if (from.outputOnly) throw new Error('This format can only be used for results');
  const paceToSpeed = from.conversionGroup === 'pace-speed' && to.conversionGroup === 'pace-speed' && from.category !== to.category;
  if (!paceToSpeed && (from.category !== to.category || from.conversionGroup !== to.conversionGroup)) throw new Error('Units must belong to the same conversion group');
  const base = from.toBase ? from.toBase(value) : value * from.factor;
  const compatibleBase = paceToSpeed ? 1 / base : base;
  return to.fromBase ? to.fromBase(compatibleBase) : compatibleBase / to.factor;
}
export function evaluate(input, region) {
  const parsed = parseQuery(input, region);
  if (!parsed) return null;
  if (parsed.from.category === 'temperature' && (parsed.value < (parsed.from.minimum ?? -Infinity) || parsed.value > (parsed.from.maximum ?? Infinity))) return null;
  if ((parsed.from.category === 'fuel economy' || parsed.from.category === 'pace') && parsed.value <= 0) return null;
  const result = convert(parsed.value, parsed.from, parsed.to);
  if (!Number.isFinite(result) || parsed.to.category === 'pace' && result <= 0) return null;
  return { ...parsed, result };
}
const numberFormatters = new Map();
export function formatNumber(value, maximumSignificantDigits = 10) { if(!Number.isFinite(value))return String(value);if(Object.is(value,-0))value=0;const magnitude=Math.abs(value);if(magnitude!==0&&(magnitude>=1e12||magnitude<1e-4)){const [c,e]=value.toExponential(Math.max(0,maximumSignificantDigits-1)).split('e');return `${c.replace(/\.?0+$/,'')}e${e}`;}if(!numberFormatters.has(maximumSignificantDigits))numberFormatters.set(maximumSignificantDigits,new Intl.NumberFormat('en-US',{maximumSignificantDigits}));return numberFormatters.get(maximumSignificantDigits).format(value); }
// Display precision is chosen in decimals. Results of 1 or more get that many
// digits after the decimal point; smaller and scientific-notation results get
// that many digits after their first meaningful digit, so a nonzero result
// never rounds to 0. Output never exceeds 15 significant digits, the float limit.
export const DEFAULT_DECIMALS = 3, MAX_DECIMALS = 15;
const MAX_SIGNIFICANT_DIGITS = 15;
export function significantDigitsFor(value, decimals = DEFAULT_DECIMALS) {
  const magnitude = Math.abs(value);
  if (!Number.isFinite(value) || magnitude < 1 || magnitude >= 1e12) return Math.min(MAX_SIGNIFICANT_DIGITS, decimals + 1);
  return Math.min(MAX_SIGNIFICANT_DIGITS, Math.floor(Math.log10(magnitude)) + 1 + decimals);
}
const splitFeet = value => {
  const totalInches = Math.abs(value) * 12;
  const feet = Math.floor(totalInches / 12);
  const remainder = totalInches - feet * 12;
  return [value < 0 ? '-' : '', feet, remainder < 1e-9 ? 0 : remainder];
};
export function formatDecimals(value, unit, clockStyle = false, decimals = DEFAULT_DECIMALS) {
  if (unit?.format === 'feet-inches' && Number.isFinite(value)) {
    let [sign, feet, remainder] = splitFeet(value);
    const inchDigits = significantDigitsFor(remainder, decimals);
    let inches = remainder ? Number(remainder.toPrecision(inchDigits)) : 0;
    if (inches >= 12) {
      feet += 1;
      inches = 0;
    }
    return `${sign}${feet} ft ${formatNumber(inches, inchDigits)} in`;
  }
  if (!clockStyle || unit?.category !== 'pace' || !Number.isFinite(value)) return formatNumber(value, significantDigitsFor(value, decimals));
  const unitSeconds = /^min\//.test(unit.symbol) ? 60 : /^h\//.test(unit.symbol) ? 3600 : 1;
  const totalSeconds = Math.abs(value) * unitSeconds;
  const integerDigits = totalSeconds >= 1 ? Math.floor(Math.log10(totalSeconds)) + 1 : 1;
  const fractionalDigits = Math.max(0, Math.min(decimals, MAX_SIGNIFICANT_DIGITS - integerDigits));
  const roundedSeconds = Number(totalSeconds.toFixed(fractionalDigits));
  const minutes = Math.floor(roundedSeconds / 60);
  const fixedSeconds = (roundedSeconds - minutes * 60).toFixed(fractionalDigits).padStart(fractionalDigits ? fractionalDigits + 3 : 2, '0');
  const seconds = fractionalDigits ? fixedSeconds.replace(/\.?0+$/, '') : fixedSeconds;
  const clock = `${minutes}:${seconds}`;
  return value < 0 ? `-${clock}` : clock;
}
// Fraction display reuses the Decimals setting as a power of two: N means
// denominators up to 2^N, so the default of 3 allows eighths while still
// finding thirds, fifths, and sixths. Only denominators built from 2, 3, and 5
// are considered, so sevenths, elevenths, and other odd fractions never appear.
export function fractionDenominatorFor(decimals = DEFAULT_DECIMALS) {
  return 2 ** decimals;
}
const familiarDenominator = denominator => {
  for (const prime of [2, 3, 5]) while (denominator % prime === 0) denominator /= prime;
  return denominator === 1;
};
// Returns null when a nonzero magnitude would display as 0 at this cap.
function fractionText(magnitude, maxDenominator) {
  let whole = Math.floor(magnitude);
  const part = magnitude - whole;
  let [numerator, denominator, error] = [Math.round(part), 1, Math.abs(part - Math.round(part))];
  for (let candidate = 2; candidate <= maxDenominator && error > 1e-12; candidate++) {
    const count = Math.round(part * candidate);
    const distance = Math.abs(part - count / candidate);
    if (familiarDenominator(candidate) && distance < error) [numerator, denominator, error] = [count, candidate, distance];
  }
  if (numerator === denominator) {
    whole += 1;
    numerator = 0;
  }
  if (!whole && !numerator && magnitude) return null;
  const wholeText = formatNumber(whole, MAX_SIGNIFICANT_DIGITS);
  if (!numerator) return wholeText;
  return whole ? `${wholeText} ${numerator}/${denominator}` : `${numerator}/${denominator}`;
}
export function formatFraction(value, unit, clockStyle = false, decimals = DEFAULT_DECIMALS) {
  const decimal = () => formatDecimals(value, unit, clockStyle, decimals);
  if (!Number.isFinite(value) || clockStyle && unit?.category === 'pace') return decimal();
  const maxDenominator = fractionDenominatorFor(decimals);
  if (unit?.format === 'feet-inches') {
    let [sign, feet, remainder] = splitFeet(value);
    let inches = fractionText(remainder, maxDenominator);
    if (inches === null) {
      if (!feet) return decimal();
      inches = '0';
    }
    if (inches === '12') {
      feet += 1;
      inches = '0';
    }
    return `${sign}${feet} ft ${inches} in`;
  }
  const magnitude = Math.abs(value);
  if (magnitude !== 0 && (magnitude >= 1e12 || magnitude < 1e-4)) return decimal();
  const text = fractionText(magnitude, maxDenominator);
  if (text === null) return decimal();
  return value < 0 ? `-${text}` : text;
}
export function formatResult(value, unit, clockStyle = false, decimals = DEFAULT_DECIMALS, fractions = false) {
  return fractions ? formatFraction(value, unit, clockStyle, decimals) : formatDecimals(value, unit, clockStyle, decimals);
}
export function formatValue(value, unit, clockStyle = false, maximumSignificantDigits = 10) {
  if (unit?.format === 'feet-inches' && Number.isFinite(value)) {
    let [sign, feet, remainder] = splitFeet(value);
    const feetDigits = feet ? Math.floor(Math.log10(feet)) + 1 : 0;
    const inchDigits = Math.max(1, maximumSignificantDigits - feetDigits);
    let inches = Number(remainder.toPrecision(inchDigits));
    if (inches >= 12) {
      feet += 1;
      inches = 0;
    }
    const formattedInches = formatNumber(inches, inchDigits);
    return `${sign}${feet} ft ${formattedInches} in`;
  }
  if (!clockStyle || unit?.category !== 'pace' || !Number.isFinite(value)) return formatNumber(value, maximumSignificantDigits);
  const unitSeconds = /^min\//.test(unit.symbol) ? 60 : /^h\//.test(unit.symbol) ? 3600 : 1;
  const absoluteValue = Math.abs(value);
  const roundedValue = absoluteValue ? Number(absoluteValue.toPrecision(maximumSignificantDigits)) : 0;
  const valueFractionalDigits = absoluteValue ? Math.max(0, maximumSignificantDigits - 1 - Math.floor(Math.log10(absoluteValue))) : 0;
  const unitDecimalShift = unitSeconds === 60 ? 1 : unitSeconds === 3600 ? 2 : 0;
  const fractionalDigits = Math.min(100, Math.max(0, valueFractionalDigits - unitDecimalShift));
  const roundedSeconds = Number((roundedValue * unitSeconds).toFixed(fractionalDigits));
  const minutes = Math.floor(roundedSeconds / 60);
  const fixedSeconds = (roundedSeconds - minutes * 60).toFixed(fractionalDigits).padStart(fractionalDigits ? fractionalDigits + 3 : 2, '0');
  const seconds = fractionalDigits ? fixedSeconds.replace(/\.?0+$/, '') : fixedSeconds;
  const clock = `${minutes}:${seconds}`;
  return value < 0 ? `-${clock}` : clock;
}
