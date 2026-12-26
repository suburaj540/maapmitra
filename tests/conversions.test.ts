import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, convertFuel, convertUnit, convertCurrency, formatNumber, parseAmount, feetAndInches, rateDate, type Rates } from '../src/conversions.ts';
import { parseRateResponse, validateSnapshot } from '../src/rates.ts';
const check=(category:string,from:string,to:string,amount:number,expected:number)=>{
  const units=CATEGORIES.find(c=>c.id===category)!.units;
  const result=convertUnit(amount,units.find(u=>u.id===from)!,units.find(u=>u.id===to)!);
  assert.ok(Math.abs(result-expected)<1e-8,`${result} != ${expected}`);
};
test('140 cm to metres, inches and feet',()=>{check('length','cm','m',140,1.4);check('length','cm','in',140,55.1181102362);check('length','cm','ft',140,4.593175853);assert.equal(feetAndInches(140/.3048/100),'4 ft 7.1 in');});
test('mass and reverse conversions',()=>{check('mass','kg','lb',1,2.2046226218);check('mass','lb','kg',1,.45359237);});
test('temperature includes offsets and negatives',()=>{check('temp','C','F',0,32);check('temp','F','C',212,100);check('temp','C','K',-273.15,0);check('temp','K','C',273.15,0);check('temp','C','F',-40,-40);});
test('India-specific number and land conversions',()=>{check('number','crore','million',1,10);check('number','lakh','one',1,100000);check('area','acre','sqft',1,43560);check('area','cent','sqft',1,435.6);});
test('volume, speed, time and digital units',()=>{check('volume','galUS','l',1,3.785411784);check('volume','galUK','l',1,4.54609);check('volume','cupMetric','ml',1,250);check('speed','kmh','ms',36,10);check('time','week','hr',1,168);check('data','GiB','MiB',1,1024);check('data','GB','MB',1,1000);});
const example:Rates={base:'INR',fetchedAt:1,rates:{USD:{rate:.01,date:'2026-12-20'},GBP:{rate:.008,date:'2026-12-19'}}};
test('currency converts both ways and cross currencies; missing never invented',()=>{assert.equal(convertCurrency(200,'INR','USD',example),2);assert.equal(convertCurrency(2,'USD','INR',example),200);assert.equal(convertCurrency(10,'USD','GBP',example),8);assert.equal(convertCurrency(10,'USD','TRY',example),null);assert.equal(convertCurrency(10,'INR','USD',null),null);assert.equal(rateDate('USD','GBP',example),'2026-12-19');});
test('parsing handles decimals, group separators, invalid and large input',()=>{assert.equal(parseAmount('1,00,000.25'),100000.25);assert.equal(parseAmount('-.5'),-.5);assert.equal(parseAmount('1e-18'),1e-18);assert.equal(parseAmount(''),null);assert.equal(parseAmount('1.2.3'),null);assert.equal(parseAmount('Infinity'),null);assert.equal(parseAmount('10000000000000000'),null);assert.equal(formatNumber(100000),'1,00,000');});
test('rate API adapter validates and rejects empty or corrupt cache',()=>{assert.deepEqual(parseRateResponse([{base:'INR',quote:'USD',rate:.01,date:'2026-12-20'},{base:'EUR',quote:'USD',rate:9,date:'2026-12-20'}],1),{base:'INR',fetchedAt:1,rates:{USD:{rate:.01,date:'2026-12-20'}}});assert.throws(()=>parseRateResponse([]));assert.equal(validateSnapshot({base:'INR',fetchedAt:1,rates:{USD:{rate:-2,date:'2026-12-20'}}}),false);});

test('161 unique active fiat currencies, popular currencies first',()=>{
  const currencies=CATEGORIES.find(c=>c.id==='currency')!.units;
  assert.equal(currencies.length,161);
  assert.equal(new Set(currencies.map(c=>c.id)).size,161);
  assert.equal(currencies[0].id,'INR');
  for(const code of ['USD','GBP','AUD','TRY','AFN','KES','EGP','MAD','GHS','JMD','VUV','XOF']) assert.ok(currencies.some(c=>c.id===code),code);
  for(const code of ['BTC','ETH','XAU','XAG']) assert.ok(!currencies.some(c=>c.id===code),code);
});
test('fuel economy uses exact US and Imperial gallon definitions and reciprocal consumption',()=>{
  check('fuel','kml','mpgUS',15,35.2821875);
  check('fuel','kml','mpgUK',15,42.3721404498);
  check('fuel','kml','l100km',15,100/15);
  check('fuel','l100km','kml',8,12.5);
  check('fuel','mpgUS','kml',30,30*1.609344/3.785411784);
  check('fuel','mpgUK','l100km',40,100/(40*1.609344/4.54609));
});
test('fuel rejects zero, negatives and non-finite values',()=>{
  const units=CATEGORIES.find(c=>c.id==='fuel')!.units;
  for(const amount of [0,-1,Infinity,NaN]) assert.equal(convertFuel(amount,units[0],units[1]),null);
  assert.equal(convertFuel(0,units[0],units[3]),null);
});
test('rate response filters metals and crypto, preserves worldwide currency quotes',()=>{
  const rows=[{base:'INR',quote:'KES',date:'2026-12-25',rate:1.4},{base:'INR',quote:'BTC',date:'2026-12-25',rate:.0000001},{base:'INR',quote:'XAU',date:'2026-12-25',rate:.000001}];
  assert.deepEqual(Object.keys(parseRateResponse(rows,1).rates),['KES']);
});
