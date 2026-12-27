import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, convertUnit, convertFuel, convertLand, convertCurrency, formatNumber, parseAmount, type Rates } from '../src/conversions.ts';
import { findUnits, chooseUnitPair } from '../src/searchModel.ts';
import { DEFAULT_FAVORITES, makeWidgetSnapshot, readWidgetOpacity, WIDGET_OPACITIES, widgetBackgroundColor, type FavoriteKind } from '../src/widgetModel.ts';

const currencies=CATEGORIES[0].units;
const findCurrency=(query:string)=>findUnits(currencies,query,'INR','to');
test('currency search accepts code, names, symbols, case, whitespace and multiword query',()=>{
  for(const query of [' GBP ','british pound','pound british','£','bRiTiSh   pOuNd']) assert.ok(findCurrency(query).some(u=>u.id==='GBP'),query);
  assert.ok(findCurrency('usd').some(u=>u.id==='USD'));
  assert.ok(findCurrency('AUD').some(u=>u.id==='AUD'));
  assert.ok(findCurrency('turkish lira').some(u=>u.id==='TRY'));
  assert.equal(findCurrency('not-a-currency').length,0);
});
test('accent-insensitive search and unit-specific symbols',()=>{
  const unit={id:'X',label:'Café',symbol:'§',factor:1};
  assert.deepEqual(findUnits([unit],'cafe','Y','to'),[unit]);
  assert.deepEqual(findUnits([unit],'§','Y','results'),[unit]);
  const length=CATEGORIES.find(c=>c.id==='length')!;
  assert.ok(findUnits(length.units,'inch','cm','to').some(u=>u.id==='in'));
  assert.ok(findUnits(length.units,'ft','cm','results').some(u=>u.id==='ft'));
});
test('search excludes source only on target/results screens and resets on blank query',()=>{
  assert.equal(findUnits(currencies,'','INR','from').length,161);
  assert.equal(findCurrency('   ').length,160);
  assert.equal(findCurrency('INR').length,0);
  assert.equal(findUnits(currencies,'INR','INR','from')[0].id,'INR');
});
test('source selection swaps conflicting pair; target selection never duplicates source',()=>{
  assert.deepEqual(chooseUnitPair('INR','USD','USD','from'),{from:'USD',to:'INR'});
  assert.deepEqual(chooseUnitPair('INR','USD','GBP','from'),{from:'GBP',to:'USD'});
  assert.deepEqual(chooseUnitPair('INR','USD','GBP','to'),{from:'INR',to:'GBP'});
  assert.deepEqual(chooseUnitPair('INR','USD','EUR','results'),{from:'INR',to:'EUR'});
  assert.deepEqual(chooseUnitPair('INR','USD','INR','results'),{from:'INR',to:'USD'});
});
test('all 11 offline categories round trip every ordered pair',()=>{
  let count=0;
  for(const category of CATEGORIES.filter(c=>c.id!=='currency')) {
    for(const from of category.units) for(const to of category.units) {
      const original=category.id==='temp'?38:12.5;
      const forward=category.id==='fuel'?convertFuel(original,from,to):category.id==='land'?convertLand(original,from,to):convertUnit(original,from,to);
      assert.ok(forward!==null&&Number.isFinite(forward),[category.id,from.id,to.id].join('/'));
      const backward=category.id==='fuel'?convertFuel(forward, to, from):category.id==='land'?convertLand(forward,to,from):convertUnit(forward,to,from);
      assert.ok(backward!==null&&Math.abs(backward-original)<1e-8,[category.id,from.id,to.id].join('/'));
      count++;
    }
  }
  assert.equal(count,4048);
});
test('all currency pairs round trip with synthetic complete reference rates',()=>{
  const rates:Rates={base:'INR',fetchedAt:1,rates:Object.fromEntries(currencies.slice(1).map((u,i)=>[u.id,{rate:(i+1)/100,date:'2026-12-25'}]))};
  for(const from of currencies) for(const to of currencies) {
    const forward=convertCurrency(100,from.id,to.id,rates);
    assert.ok(forward!==null&&Number.isFinite(forward));
    const backward=convertCurrency(forward,to.id,from.id,rates);
    assert.ok(backward!==null&&Math.abs(backward-100)<1e-8);
  }
});
test('malformed, cleared, non-finite and boundary amounts remain safe',()=>{
  for(const value of ['','.','-','1.2.3','1e','NaN','Infinity','1e16'])assert.equal(parseAmount(value),null,value);
  assert.equal(parseAmount('0'),0);
  assert.equal(parseAmount('1,00,000.25'),100000.25);
  assert.equal(parseAmount('-40'),-40);
  assert.equal(parseAmount('1000000000000000'),1e15);
  assert.equal(formatNumber(Infinity),'—');
});
test('widget background opacity validates stored values and defaults safely',()=>{
  assert.deepEqual(WIDGET_OPACITIES,[25,50,75,100]);
  for(const value of [null,undefined,'garbage','0','101','75.5',{},false]) assert.equal(readWidgetOpacity(value),100);
  assert.equal(readWidgetOpacity('50'),50);
  assert.equal(readWidgetOpacity(75),75);
  assert.equal(widgetBackgroundColor(25),'#E7F7F040');
  assert.equal(widgetBackgroundColor(50),'#E7F7F080');
  assert.equal(widgetBackgroundColor(75),'#E7F7F0BF');
  assert.equal(widgetBackgroundColor(100),'#E7F7F0');
});
test('opacity changes only background for every widget and preserves values/URLs',()=>{
  for(const kind of Object.keys(DEFAULT_FAVORITES) as FavoriteKind[]) {
    const normal=makeWidgetSnapshot(kind,DEFAULT_FAVORITES[kind],null);
    for(const opacity of WIDGET_OPACITIES) {
      const updated=makeWidgetSnapshot(kind,DEFAULT_FAVORITES[kind],null,opacity);
      assert.deepEqual(updated,{...normal,backgroundColor:widgetBackgroundColor(opacity)});
    }
  }
});
