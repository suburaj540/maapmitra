import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_FAVORITES, favoriteKindForCategory, isValidFavorite, makeWidgetSnapshot, parseWidgetUrl, readFavorites} from '../src/widgetModel.ts';
import type {Rates} from '../src/conversions.ts';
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
 assert.equal(empty.toText,'— USD'); assert.equal(empty.note,'Open app to fetch rates');
 const available=makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,saved);
 assert.equal(available.fromText,'200 INR'); assert.equal(available.toText,'2.00 USD'); assert.equal(available.note,'Saved rate · 2026-12-25');
});
test('measurement and fuel widgets produce offline result and correct tap URLs',()=>{
 assert.equal(makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null).toText,'55.11811 in');
 assert.equal(makeWidgetSnapshot('fuel',DEFAULT_FAVORITES.fuel,null).toText,'35.28 MPG US');
 for(const kind of ['currency','unit','fuel'] as const) assert.equal(parseWidgetUrl(makeWidgetSnapshot(kind,DEFAULT_FAVORITES[kind],saved).url),kind);
 assert.equal(parseWidgetUrl('https://example.com/widget/currency'),null);
 assert.equal(parseWidgetUrl('maapmitra://widget/unknown'),null);
});
