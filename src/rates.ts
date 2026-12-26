import { CURRENCIES, type Rates } from './conversions.ts';
export const RATE_ENDPOINT = 'https://api.frankfurter.dev/v2/rates?base=INR';
const currencyCodes = new Set(CURRENCIES.map(c=>c.id));
export const CACHE_KEY='unitmate.rates.v1';
export const FRESH_MS=60*60*1000;
export function validateSnapshot(input: unknown): input is Rates {
  if (!input || typeof input!=='object') return false;
  const obj=input as Partial<Rates>;
  if(obj.base!=='INR' || typeof obj.fetchedAt!=='number' || !Number.isFinite(obj.fetchedAt) || obj.fetchedAt<=0 || !obj.rates || typeof obj.rates!=='object') return false;
  const entries=Object.entries(obj.rates);
  return entries.length>0 && entries.every(([code,r])=>/^[A-Z]{3}$/.test(code)&&r&&typeof r.rate==='number'&&Number.isFinite(r.rate)&&r.rate>0&&typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date));
}
export function parseRateResponse(data:unknown, now=Date.now()):Rates {
  if(!Array.isArray(data)) throw new Error('Unexpected rate response');
  const rates:Rates['rates']={};
  for(const item of data){
    if(item?.base==='INR'&&typeof item.quote==='string'&&currencyCodes.has(item.quote)&&item.quote!=='INR'&&typeof item.rate==='number'&&Number.isFinite(item.rate)&&item.rate>0&&typeof item.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(item.date)) rates[item.quote]={rate:item.rate,date:item.date};
  }
  const snapshot:Rates={base:'INR',fetchedAt:now,rates};
  if(!validateSnapshot(snapshot)) throw new Error('No usable exchange rates returned');
  return snapshot;
}
export async function fetchRates():Promise<Rates> {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  try {
    const response=await fetch(RATE_ENDPOINT,{signal:controller.signal,headers:{Accept:'application/json'}});
    if(!response.ok) throw new Error(`Rate provider returned ${response.status}`);
    return parseRateResponse(await response.json());
  } finally {clearTimeout(timeout);}
}
