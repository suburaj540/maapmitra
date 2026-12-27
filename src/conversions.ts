import { CURRENCY_CATALOG } from './currencyCatalog.ts';
import { LAND_UNITS } from './landUnits.ts';
/** Unit conversion uses a single canonical unit for each dimension. */
export type Unit = { id: string; label: string; symbol: string; factor: number; offset?: number; reciprocal?: boolean; aliases?: string[]; detail?: string; badge?: string };
export type Category = { id: string; label: string; icon: string; defaultUnit: string; example: string; units: Unit[] };
const u = (id: string, label: string, symbol: string, factor: number, offset?: number, reciprocal?: boolean): Unit => ({ id, label, symbol, factor, offset, reciprocal });
export const CURRENCIES: Unit[] = CURRENCY_CATALOG.map(([id,label,symbol])=>u(id,label,symbol,1));
export const CATEGORIES: Category[] = [
  { id:'currency',label:'Currency',icon:'₹',defaultUnit:'INR',example:'100',units:CURRENCIES },
  { id:'length',label:'Length',icon:'↔',defaultUnit:'cm',example:'100',units:[u('cm','Centimetres','cm',.01),u('m','Metres','m',1),u('in','Inches','in',.0254),u('ft','Feet','ft',.3048),u('mm','Millimetres','mm',.001),u('km','Kilometres','km',1000),u('yd','Yards','yd',.9144),u('mi','Miles','mi',1609.344)] },
  { id:'land',label:'Land',icon:'▱',defaultUnit:'acre',example:'1',units:LAND_UNITS },
  { id:'mass',label:'Weight',icon:'kg',defaultUnit:'kg',example:'1',units:[u('kg','Kilograms','kg',1),u('g','Grams','g',.001),u('lb','Pounds','lb',.45359237),u('oz','Ounces','oz',.028349523125),u('mg','Milligrams','mg',.000001),u('t','Metric tonnes','t',1000),u('quintal','Quintals','q',100)] },
  { id:'temp',label:'Temperature',icon:'°',defaultUnit:'C',example:'25',units:[u('C','Celsius','°C',1),u('F','Fahrenheit','°F',5/9,-32*5/9),u('K','Kelvin','K',1,-273.15)] },
  { id:'area',label:'Area',icon:'▧',defaultUnit:'sqft',example:'1000',units:[u('sqft','Square feet','ft²',.09290304),u('sqm','Square metres','m²',1),u('sqyd','Square yards','yd²',.83612736),u('acre','Acres','ac',4046.8564224),u('hectare','Hectares','ha',10000),u('sqkm','Square kilometres','km²',1000000),u('sqin','Square inches','in²',.00064516),u('cent','Cents (land)','cent',40.468564224)] },
  { id:'volume',label:'Volume',icon:'L',defaultUnit:'l',example:'1',units:[u('l','Litres','L',1),u('ml','Millilitres','mL',.001),u('m3','Cubic metres','m³',1000),u('cupUS','US measuring cups','cup US',.2365882365),u('cupMetric','Metric cups (250 mL)','cup metric',.25),u('galUS','US gallons','gal US',3.785411784),u('galUK','UK gallons','gal UK',4.54609),u('flozUS','US fluid ounces','fl oz US',.0295735295625)] },
  { id:'speed',label:'Speed',icon:'»',defaultUnit:'kmh',example:'60',units:[u('kmh','Kilometres per hour','km/h',1/3.6),u('mph','Miles per hour','mph',.44704),u('ms','Metres per second','m/s',1),u('kn','Knots','kn',1852/3600)] },
  { id:'time',label:'Time',icon:'◷',defaultUnit:'hr',example:'1',units:[u('hr','Hours','h',3600),u('min','Minutes','min',60),u('s','Seconds','s',1),u('day','Days (24 hours)','d',86400),u('week','Weeks (7 days)','wk',604800),u('ms','Milliseconds','ms',.001)] },
  { id:'number',label:'Numbers',icon:'#',defaultUnit:'lakh',example:'1',units:[u('lakh','Lakh','lakh',100000),u('crore','Crore','cr',10000000),u('million','Million','M',1000000),u('billion','Billion','B',1000000000),u('thousand','Thousand','k',1000),u('one','Number','',1),u('trillion','Trillion','T',1000000000000)] },
  { id:'data',label:'Data',icon:'▤',defaultUnit:'GB',example:'1',units:[u('GB','Gigabytes','GB',1e9),u('MB','Megabytes','MB',1e6),u('KB','Kilobytes','KB',1000),u('B','Bytes','B',1),u('TB','Terabytes','TB',1e12),u('GiB','Gibibytes','GiB',2**30),u('MiB','Mebibytes','MiB',2**20),u('KiB','Kibibytes','KiB',2**10),u('TiB','Tebibytes','TiB',2**40)] },
  { id:'fuel',label:'Fuel Economy',icon:'⛽',defaultUnit:'kml',example:'15',units:[
    u('kml','Kilometres per litre','km/L',1),
    u('mpgUS','Miles per US gallon','MPG US',1.609344/3.785411784),
    u('mpgUK','Miles per UK gallon','MPG UK',1.609344/4.54609),
    u('l100km','Litres per 100 kilometres','L/100 km',100,undefined,true),
  ] },
];
export type Rates = { base: 'INR'; fetchedAt: number; rates: Record<string,{ rate: number; date: string }> };
export function parseAmount(text: string): number | null {
  const clean = text.trim().replace(/,/g,'');
  if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(clean)) return null;
  const amount = Number(clean);
  return Number.isFinite(amount) && Math.abs(amount) <= 1e15 ? amount : null;
}
export function convertUnit(value: number, from: Unit, to: Unit): number {
  if (from.id === to.id) return value;
  if (!Number.isFinite(value)) return NaN;
  // Fuel economy uses km/L as canonical unit. L/100 km is reciprocal.
  if ((from.reciprocal || to.reciprocal) && value <= 0) return NaN;
  const canonical = from.reciprocal ? from.factor / value : value * from.factor + (from.offset ?? 0);
  return to.reciprocal ? to.factor / canonical : (canonical - (to.offset ?? 0))/to.factor;
}
/** Land is a non-negative area. Resolve the chosen local convention before multiplying. */
export function convertLand(value: number, from: Unit, to: Unit): number | null {
  if (!Number.isFinite(value) || value < 0) return null;
  const converted = convertUnit(value, from, to);
  return Number.isFinite(converted) && converted >= 0 ? converted : null;
}
export function convertFuel(value: number, from: Unit, to: Unit): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const converted = convertUnit(value, from, to);
  return Number.isFinite(converted) && converted > 0 ? converted : null;
}
export function convertCurrency(value:number, from:string,to:string,snapshot:Rates|null):number|null {
  if (from === to) return value;
  const a = from==='INR' ? 1 : snapshot?.rates[from]?.rate;
  const b = to==='INR' ? 1 : snapshot?.rates[to]?.rate;
  return a && b ? value/a*b : null;
}
export function rateDate(from:string,to:string,snapshot:Rates|null):string|null {
  if (!snapshot) return null;
  const dates=[from,to].filter(c=>c!=='INR').map(c=>snapshot.rates[c]?.date);
  return dates.every(Boolean) ? dates.sort()[0] ?? null : null;
}
export function formatNumber(value:number, currency=false):string {
  if (!Number.isFinite(value)) return '—';
  const abs=Math.abs(value);
  if (abs !== 0 && (abs<0.000001 || abs>=1e18)) return value.toExponential(5);
  const digits=abs>=1 ? (currency?2:6) : Math.min(10, Math.max(currency?2:6,Math.ceil(-Math.log10(abs || 1))+3));
  return new Intl.NumberFormat('en-IN',{maximumFractionDigits:digits,minimumFractionDigits:currency?2:0}).format(Object.is(value,-0)?0:value);
}
export function feetAndInches(value:number):string {
  const totalTenths = Math.round(Math.abs(value)*120);
  return `${value<0?'−':''}${Math.floor(totalTenths/120)} ft ${Number(((totalTenths%120)/10).toFixed(1))} in`;
}
