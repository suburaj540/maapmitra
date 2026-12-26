import { CATEGORIES, convertCurrency, convertFuel, convertUnit, formatNumber, parseAmount, rateDate, type Rates } from './conversions.ts';

export type FavoriteKind = 'currency'|'unit'|'fuel';
export type Favorite = { categoryId:string; from:string; to:string; amount:string };
export type Favorites = Record<FavoriteKind,Favorite>;
export type WidgetSnapshot = {
  title:string;
  fromText:string;
  toText:string;
  note:string;
  url:string;
};

export const FAVORITES_KEY='maapmitra.favourites.v1';
export const FAVORITE_KINDS:FavoriteKind[]=['currency','unit','fuel'];
export const DEFAULT_FAVORITES:Favorites={
  currency:{categoryId:'currency',from:'INR',to:'USD',amount:'200'},
  unit:{categoryId:'length',from:'cm',to:'in',amount:'140'},
  fuel:{categoryId:'fuel',from:'kml',to:'mpgUS',amount:'15'}
};
export function favoriteKindForCategory(categoryId:string):FavoriteKind {
  return categoryId==='currency'?'currency':categoryId==='fuel'?'fuel':'unit';
}
export function isValidFavorite(value:unknown,kind:FavoriteKind):value is Favorite {
  if(!value||typeof value!=='object')return false;
  const f=value as Partial<Favorite>;
  if(typeof f.categoryId!=='string'||typeof f.from!=='string'||typeof f.to!=='string'||typeof f.amount!=='string')return false;
  const category=CATEGORIES.find(c=>c.id===f.categoryId);
  const amount=parseAmount(f.amount);
  return !!category&&favoriteKindForCategory(category.id)===kind&&f.from!==f.to&&category.units.some(u=>u.id===f.from)&&category.units.some(u=>u.id===f.to)&&amount!==null&&(kind!=='fuel'||amount>0);
}
export function readFavorites(value:unknown):Favorites {
  const stored=value&&typeof value==='object'?value as Partial<Favorites>:{};
  return {
    currency:isValidFavorite(stored.currency,'currency')?stored.currency:{...DEFAULT_FAVORITES.currency},
    unit:isValidFavorite(stored.unit,'unit')?stored.unit:{...DEFAULT_FAVORITES.unit},
    fuel:isValidFavorite(stored.fuel,'fuel')?stored.fuel:{...DEFAULT_FAVORITES.fuel},
  };
}
export function parseWidgetUrl(url:string|null|undefined):FavoriteKind|null {
  const match=url?.match(/^maapmitra:\/\/widget\/(currency|unit|fuel)(?:[?#].*)?$/);
  return match ? match[1] as FavoriteKind:null;
}
export function makeWidgetSnapshot(kind:FavoriteKind,favorite:Favorite,rates:Rates|null):WidgetSnapshot {
  const safe=isValidFavorite(favorite,kind)?favorite:DEFAULT_FAVORITES[kind];
  const category=CATEGORIES.find(c=>c.id===safe.categoryId)!;
  const from=category.units.find(u=>u.id===safe.from)!;
  const to=category.units.find(u=>u.id===safe.to)!;
  const amount=parseAmount(safe.amount)!;
  const currency=kind==='currency';
  const fuel=kind==='fuel';
  const result=currency?convertCurrency(amount,from.id,to.id,rates):fuel?convertFuel(amount,from,to):convertUnit(amount,from,to);
  const resultOk=result!==null&&Number.isFinite(result);
  const date=currency?rateDate(from.id,to.id,rates):null;
  const sourceUnit=currency?from.id:from.symbol||from.label;
  const targetUnit=currency?to.id:to.symbol||to.label;
  return {
    title:currency?'Currency':fuel?'Fuel economy':category.label,
    fromText:formatNumber(amount)+' '+sourceUnit,
    toText:resultOk?formatNumber(result,currency||fuel)+' '+targetUnit:'— '+targetUnit,
    note:currency?(resultOk&&date?'Saved rate · '+date:'Open app to fetch rates'):'Offline conversion',
    url:'maapmitra://widget/'+kind
  };
}
