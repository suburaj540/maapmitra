import { CATEGORIES, convertCurrency, convertFuel, convertLand, convertUnit, formatNumber, parseAmount, rateDate, type Rates } from './conversions.ts';

export type FavoriteKind = 'currency'|'unit'|'fuel';
export type Favorite = { categoryId:string; from:string; to:string; amount:string };
export type Favorites = Record<FavoriteKind,Favorite>;
export type WidgetSnapshot = {
  title:string;
  fromText:string;
  toText:string;
  note:string;
  url:string;
  backgroundColor:string;
};

export const WIDGET_OPACITY_KEY='maapmitra.widget-opacity.v1';
export const WIDGET_OPACITIES=[25,50,75,100] as const;
export type WidgetOpacity=typeof WIDGET_OPACITIES[number];
export const DEFAULT_WIDGET_OPACITY:WidgetOpacity=100;
export function readWidgetOpacity(value:unknown):WidgetOpacity {
  const number=typeof value==='number'?value:typeof value==='string'&&/^\d+$/.test(value)?Number(value):NaN;
  return WIDGET_OPACITIES.find(opacity=>opacity===number)??DEFAULT_WIDGET_OPACITY;
}
/** CSS #RRGGBBAA accepted by Expo's Android and iOS native color converters. */
export function widgetBackgroundColor(value:unknown):string {
  const opacity=readWidgetOpacity(value);
  return opacity===100?'#E7F7F0':'#E7F7F0'+Math.round(opacity*255/100).toString(16).padStart(2,'0').toUpperCase();
}

export const LEGACY_FAVORITES_KEY='maapmitra.favourites.v1';
export const FAVORITES_KEY='maapmitra.favourites.v2';
export const FAVORITE_KINDS:FavoriteKind[]=['currency','unit','fuel'];
export const DEFAULT_FAVORITES:Favorites={
  currency:{categoryId:'currency',from:'INR',to:'USD',amount:'100'},
  unit:{categoryId:'length',from:'cm',to:'in',amount:'100'},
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
  return !!category&&favoriteKindForCategory(category.id)===kind&&f.from!==f.to&&category.units.some(u=>u.id===f.from)&&category.units.some(u=>u.id===f.to)&&amount!==null&&(kind!=='fuel'||amount>0)&&(category.id!=='land'||amount>=0);
}
export function readFavorites(value:unknown):Favorites {
  const stored=value&&typeof value==='object'?value as Partial<Favorites>:{};
  return {
    currency:isValidFavorite(stored.currency,'currency')?stored.currency:{...DEFAULT_FAVORITES.currency},
    unit:isValidFavorite(stored.unit,'unit')?stored.unit:{...DEFAULT_FAVORITES.unit},
    fuel:isValidFavorite(stored.fuel,'fuel')?stored.fuel:{...DEFAULT_FAVORITES.fuel},
  };
}
// One-time upgrade of the two exact v1.2 starter presets. Other saved pairs
// and amounts remain intact; later v2 saves may use 200 or 140 without reset.
export function migrateLegacyFavorites(value:unknown):Favorites {
  const favorites=readFavorites(value);
  if(favorites.currency.categoryId==='currency'&&favorites.currency.from==='INR'&&favorites.currency.to==='USD'&&favorites.currency.amount==='200') {
    favorites.currency={...DEFAULT_FAVORITES.currency};
  }
  if(favorites.unit.categoryId==='length'&&favorites.unit.from==='cm'&&favorites.unit.to==='in'&&favorites.unit.amount==='140') {
    favorites.unit={...DEFAULT_FAVORITES.unit};
  }
  return favorites;
}
export function parseWidgetUrl(url:string|null|undefined):FavoriteKind|null {
  const match=url?.match(/^maapmitra:\/\/widget\/(currency|unit|fuel)(?:[?#].*)?$/);
  return match ? match[1] as FavoriteKind:null;
}
// Compact cards use at most two fractional digits for ordinary measurements.
// Tiny non-zero values retain the conversion engine's adaptive precision.
export function formatWidgetNumber(value:number, currencyOrFuel=false):string {
  const magnitude=Math.abs(value);
  if(currencyOrFuel||!Number.isFinite(value)||magnitude<0.01||magnitude>=1e18)return formatNumber(value,currencyOrFuel);
  return new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(value);
}

export function makeWidgetSnapshot(kind:FavoriteKind,favorite:Favorite,rates:Rates|null,opacity:WidgetOpacity=DEFAULT_WIDGET_OPACITY):WidgetSnapshot {
  const safe=isValidFavorite(favorite,kind)?favorite:DEFAULT_FAVORITES[kind];
  const category=CATEGORIES.find(c=>c.id===safe.categoryId)!;
  const from=category.units.find(u=>u.id===safe.from)!;
  const to=category.units.find(u=>u.id===safe.to)!;
  const amount=parseAmount(safe.amount)!;
  const currency=kind==='currency';
  const fuel=kind==='fuel';
  const result=currency?convertCurrency(amount,from.id,to.id,rates):fuel?convertFuel(amount,from,to):category.id==='land'?convertLand(amount,from,to):convertUnit(amount,from,to);
  const resultOk=result!==null&&Number.isFinite(result);
  const date=currency?rateDate(from.id,to.id,rates):null;
  const sourceUnit=currency?from.id:from.symbol||from.label;
  const targetUnit=currency?to.id:to.symbol||to.label;
  return {
    title:currency?'Currency':fuel?'Fuel economy':category.label,
    fromText:formatNumber(amount)+' '+sourceUnit,
    toText:resultOk?formatWidgetNumber(result,currency||fuel)+' '+targetUnit:'— '+targetUnit,
    note:category.id==='land'?'Land · verify local units':currency?(resultOk&&date?'Saved · '+date:'Open app for rates'):'Offline conversion',
    url:'maapmitra://widget/'+kind,
    backgroundColor:widgetBackgroundColor(opacity)
  };
}
