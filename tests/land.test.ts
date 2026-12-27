import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, convertLand, convertUnit } from '../src/conversions.ts';
import { LAND_UNITS } from '../src/landUnits.ts';
import { findUnits, chooseUnitPair } from '../src/searchModel.ts';
import { DEFAULT_FAVORITES, FAVORITES_KEY, isValidFavorite, readFavorites, makeWidgetSnapshot, parseWidgetUrl, widgetBackgroundColor } from '../src/widgetModel.ts';

const units=LAND_UNITS;
const byId=(id:string)=>{const unit=units.find(u=>u.id===id);assert.ok(unit,id);return unit;};
const close=(actual:number|null,expected:number,message:string)=>assert.ok(actual!==null&&Math.abs(actual-expected)<=Math.max(1e-8,Math.abs(expected)*1e-12),message+': '+actual+' != '+expected);
const to=(from:string,target:string,value:number,expected:number)=>close(convertLand(value,byId(from),byId(target)),expected,from+' -> '+target);
test('exact category order, new land default, existing default values preserved',()=>{
  assert.deepEqual(CATEGORIES.map(c=>c.id),['currency','length','land','mass','temp','area','volume','speed','time','number','data','fuel']);
  const land=CATEGORIES.find(c=>c.id==='land')!;
  assert.equal(land.defaultUnit,'acre'); assert.equal(land.units[1].id,'guntha'); assert.equal(land.example,'1');
  assert.equal(CATEGORIES[0].units.length,161);
  assert.equal(CATEGORIES.length,12);
  assert.equal(CATEGORIES.find(c=>c.id==='fuel')!.example,'15');
});
test('all 60 land choices have unique stable IDs and unambiguous symbols and independent factors',()=>{
  const expected:Record<string,number>={
    acre:43560,guntha:1089,sqft:1,sqm:1/.09290304,sqyd:9,cent:435.6,hectare:10000/.09290304,are:100/.09290304,centiare:1/.09290304,sqkm:1000000/.09290304,sqchain:4356,sqlink:.4356,
    ground_tn:2400,ankanam_ap72:72,ankanam_ap36:36,kuncham_ap:4356,bigha_bihar:27225,katha_bihar:1361.25,dhur_bihar:68.0625,dhurki_bihar:3.403125,katha_saran:1742.4,bigha_up:27225,biswa_pucca:1361.25,katha_jh:66.89/.09290304,
    bigha_wb:14400,katha_wb:720,chhatak_wb:45,bigha_assam:14400,katha_assam:2880,lessa_assam:144,bigha_delhi:9075,biswa_delhi:453.75,biswansi_hr_old:22.6875,bigha_uk:6806.25,biswa_uk:340.3125,nali_uk:2160,mutthi_uk:135,
    bigha_rj_165:27225,bigha_rj_132:17424,bigha_rj_150:22500,bigha_rj_127_5:16256.25,bigha_rj_152_5:23256.25,biswa_rj132:871.2,
    vigha_gj16:17424,vigha_gj2378:25896.42,vigha_gj24:26136,kanal_66:5445,marla_66:272.25,sarsahi_66:30.25,kanal_60:4500,marla_60:225,sarsahi_60:25,killa:43560,murabba:1089000,
    dhur_tripura:3.6,kranta_tripura:72,kara_tripura:216,ganda_tripura:864,kani_tripura:17280,drone_tripura:276480,
  };
  assert.equal(units.length,60); assert.equal(new Set(units.map(u=>u.id)).size,60);
  assert.equal(new Set(units.map(u=>u.symbol)).size,60);
  assert.deepEqual(new Set(units.map(u=>u.id)),new Set(Object.keys(expected)));
  for(const unit of units){assert.ok(unit.detail&&unit.badge&&unit.factor>0&&Number.isFinite(unit.factor));to(unit.id,'sqft',1,expected[unit.id]);}
});
test('common Indian conversions and exact regional differences',()=>{
  to('acre','guntha',1,40);to('acre','cent',1,100);to('acre','hectare',1,.40468564224);
  to('guntha','sqft',1,1089);to('sqyd','sqft',1,9);to('ground_tn','sqft',1,2400);
  to('bigha_assam','katha_assam',1,5);to('katha_assam','lessa_assam',1,20);
  to('bigha_wb','katha_wb',1,20);to('katha_wb','chhatak_wb',1,16);
  to('bigha_bihar','katha_bihar',1,20);to('katha_bihar','dhur_bihar',1,20);
  to('dhur_bihar','dhurki_bihar',1,20);to('katha_saran','cent',1,4);to('katha_assam','katha_wb',1,4);
  to('bigha_rj_165','bigha_rj_132',1,1.5625);
  to('acre','bigha_delhi',1,4.8);to('acre','kanal_66',1,8);
  to('kanal_66','marla_66',1,20);to('kanal_60','marla_60',1,20);
  to('kani_tripura','ganda_tripura',1,20);to('drone_tripura','kani_tripura',1,16);
  to('nali_uk','mutthi_uk',1,16);
});
test('all 3,600 ordered land pairs round trip; zero, decimals, large values and invalid negatives',()=>{
  let count=0;
  for(const from of units)for(const target of units){
    for(const x of [0,0.125,1,12.5,1e12]){
      const forward=convertLand(x,from,target);assert.ok(forward!==null);
      close(convertLand(forward,target,from),x,from.id+' / '+target.id);
    }
    assert.equal(convertLand(-1,from,target),null);
    count++;
  }
  assert.equal(count,3600);
  assert.equal(convertLand(NaN,units[0],units[1]),null);
  assert.equal(convertLand(Infinity,units[0],units[1]),null);
});
test('land search supports names, regions, transliterations, plurals and unit size',()=>{
  const find=(q:string)=>findUnits(units,q,'acre','to').map(u=>u.id);
  for(const [q,id] of [['guntas','guntha'],['kathas','katha_wb'],['bighas Rajasthan','bigha_rj_165'],['bigha Haryana','bigha_delhi'],['kattha Assam','katha_assam'],['katha West Bengal','katha_wb'],['Patna dhur','dhur_bihar'],['dismil','cent'],['gajam','sqyd'],['bigha Rajasthan 132','bigha_rj_132'],['165 ft chain','bigha_rj_165'],['marla 60','marla_60'],['Bihar Saran','katha_saran'],['vigha Gujarat 24','vigha_gj24'],['कठ्ठा','katha_bihar'],['नाली','nali_uk'],['Kani Tripura','kani_tripura']]){
    assert.ok(find(q).includes(id),q);
  }
  assert.equal(find('nonexistent local area unit').length,0);
  assert.equal(find('').length,59);
  assert.equal(findUnits(units,'acre','acre','from')[0].id,'acre');
  assert.deepEqual(chooseUnitPair('acre','guntha','guntha','from'),{from:'guntha',to:'acre'});
});
test('land favourite persists with its regional IDs and retains existing independent widgets',()=>{
  const landFavorite={categoryId:'land',from:'katha_assam',to:'katha_wb',amount:'2'};
  assert.equal(isValidFavorite(landFavorite,'unit'),true);
  assert.equal(isValidFavorite({...landFavorite,amount:'-1'},'unit'),false);
  assert.equal(isValidFavorite({...landFavorite,to:'katha'},'unit'),false);
  const favorites=readFavorites(JSON.parse(JSON.stringify({...DEFAULT_FAVORITES,unit:landFavorite})));
  assert.equal(FAVORITES_KEY,'maapmitra.favourites.v2');
  assert.deepEqual(favorites.unit,landFavorite);
  assert.deepEqual(favorites.currency,DEFAULT_FAVORITES.currency);
  assert.deepEqual(favorites.fuel,DEFAULT_FAVORITES.fuel);
  const snapshot=makeWidgetSnapshot('unit',favorites.unit,null,50);
  assert.equal(snapshot.fromText,'2 katha AS');
  assert.equal(snapshot.toText,'8 katha WB');
  assert.equal(snapshot.note,'Land · verify local units');
  assert.equal(snapshot.backgroundColor,widgetBackgroundColor(50));
  assert.equal(parseWidgetUrl(snapshot.url),'unit');
  assert.equal(makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null).toText,'39.37 in');
});
test('existing general area remains separate and unchanged',()=>{
  const area=CATEGORIES.find(c=>c.id==='area')!;
  assert.equal(area.units.length,8);
  close(convertUnit(1,area.units.find(u=>u.id==='acre')!,area.units.find(u=>u.id==='sqft')!),43560,'existing area acre');
  close(convertUnit(1,area.units.find(u=>u.id==='cent')!,area.units.find(u=>u.id==='sqft')!),435.6,'existing area cent');
});
