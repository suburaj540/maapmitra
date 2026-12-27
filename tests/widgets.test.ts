import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_FAVORITES, favoriteKindForCategory, isValidFavorite, makeWidgetSnapshot, parseWidgetUrl, readFavorites, formatWidgetNumber, migrateLegacyFavorites, FAVORITES_KEY, LEGACY_FAVORITES_KEY} from '../src/widgetModel.ts';
import {CATEGORIES, type Rates} from '../src/conversions.ts';
const saved:Rates={base:'INR',fetchedAt:1,rates:{USD:{rate:.01,date:'2026-12-25'}}};
test('home-screen favourites have independent, validated categories and values',()=>{
 assert.equal(favoriteKindForCategory('fuel'),'fuel');
 assert.equal(favoriteKindForCategory('area'),'unit');
 assert.equal(isValidFavorite(DEFAULT_FAVORITES.fuel,'fuel'),true);
 assert.equal(isValidFavorite({...DEFAULT_FAVORITES.fuel,amount:'0'},'fuel'),false);
 assert.equal(isValidFavorite(DEFAULT_FAVORITES.currency,'unit'),false);
 assert.equal(isValidFavorite({...DEFAULT_FAVORITES.unit,to:'not-a-unit'},'unit'),false);
 assert.deepEqual(readFavorites({currency:null,unit:DEFAULT_FAVORITES.unit}),DEFAULT_FAVORITES);
});
test('currency widget never invents a rate, shows a dated saved reference when available',()=>{
 const empty=makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,null);
 assert.equal(empty.toText,'— USD'); assert.equal(empty.note,'Open app for rates');
 const available=makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,saved);
 assert.equal(available.fromText,'100 INR'); assert.equal(available.toText,'1.00 USD'); assert.equal(available.note,'Saved · 2026-12-25');
});
test('measurement and fuel widgets produce offline result and correct tap URLs',()=>{
 assert.equal(makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null).toText,'39.37 in');
 assert.equal(makeWidgetSnapshot('fuel',DEFAULT_FAVORITES.fuel,null).toText,'35.28 MPG US');
 for(const kind of ['currency','unit','fuel'] as const) assert.equal(parseWidgetUrl(makeWidgetSnapshot(kind,DEFAULT_FAVORITES[kind],saved).url),kind);
 assert.equal(parseWidgetUrl('https://example.com/widget/currency'),null);
 assert.equal(parseWidgetUrl('maapmitra://widget/unknown'),null);
});

test('only currency and length initial amounts change; custom favourites remain saved',()=>{
 const examples=Object.fromEntries(CATEGORIES.map(category=>[category.id,category.example]));
 assert.deepEqual(examples,{currency:'100',length:'100',land:'1',fuel:'15',mass:'1',temp:'25',area:'1000',volume:'1',speed:'60',number:'1',time:'1',data:'1'});
 assert.equal(DEFAULT_FAVORITES.currency.amount,examples.currency);
 assert.equal(DEFAULT_FAVORITES.unit.amount,examples.length);
 assert.equal(readFavorites({unit:{...DEFAULT_FAVORITES.unit,amount:'140'}}).unit.amount,'140');
 assert.equal(readFavorites({currency:{...DEFAULT_FAVORITES.currency,amount:'200'}}).currency.amount,'200');
});
test('widget formatting is concise but preserves very small nonzero measurements',()=>{
 assert.equal(formatWidgetNumber(39.37007874015748),'39.37');
 assert.equal(formatWidgetNumber(100),'100');
 assert.notEqual(formatWidgetNumber(0.000001),'0');
 assert.equal(formatWidgetNumber(35.2821875,true),'35.28');
});

test('upgrade migrates only the two exact legacy presets and preserves custom favourites',()=>{
 assert.notEqual(FAVORITES_KEY,LEGACY_FAVORITES_KEY);
 const legacy={currency:{...DEFAULT_FAVORITES.currency,amount:'200'},unit:{...DEFAULT_FAVORITES.unit,amount:'140'},fuel:{...DEFAULT_FAVORITES.fuel,amount:'18'}};
 const migrated=migrateLegacyFavorites(legacy);
 assert.equal(migrated.currency.amount,'100');assert.equal(migrated.unit.amount,'100');assert.equal(migrated.fuel.amount,'18');
 const custom={currency:{...DEFAULT_FAVORITES.currency,to:'EUR',amount:'200'},unit:{...DEFAULT_FAVORITES.unit,to:'ft',amount:'140'},fuel:{...DEFAULT_FAVORITES.fuel,amount:'18'}};
 assert.deepEqual(migrateLegacyFavorites(custom),custom);
 assert.equal(readFavorites(legacy).currency.amount,'200');
 assert.equal(readFavorites(legacy).unit.amount,'140');
});
