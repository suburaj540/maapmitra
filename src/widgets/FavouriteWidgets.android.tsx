import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import { DEFAULT_FAVORITES, makeWidgetSnapshot, type Favorites, type WidgetSnapshot } from '../widgetModel';
import type { Rates } from '../conversions';

const FavouriteView=(props:WidgetSnapshot,env:WidgetEnvironment)=>{
  'widget';
  const dark=env.colorScheme==='dark';
  const bg=dark?'#1B2B29':'#EAF5EF';
  const ink=dark?'#EAF7F2':'#102B2B';
  const sub=dark?'#B0C9C0':'#516762';
  const accent=dark?'#83E4CC':'#00584F';
  return <Column verticalArrangement="center" modifiers={[fillMaxSize(),background(bg),cornerRadius(16),paddingAll(12),openURL(props.url)]}>
    <Text color={sub} style={{fontSize:11,fontWeight:'600'}} maxLines={1} overflow="ellipsis">MaapMitra · {props.title}</Text>
    <Text color={ink} style={{fontSize:15,fontWeight:'600'}} maxLines={1} overflow="ellipsis">{props.fromText} →</Text>
    <Text color={accent} style={{fontSize:25,fontWeight:'800'}} maxLines={1} overflow="ellipsis">{props.toText}</Text>
    <Text color={sub} style={{fontSize:10}} maxLines={2} overflow="ellipsis">{props.note}</Text>
    <Text color={accent} style={{fontSize:10,fontWeight:'600'}} maxLines={1}>Tap to edit</Text>
  </Column>;
};

const CurrencyWidget=createWidget('CurrencyFavourite',FavouriteView,makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,null));
const UnitWidget=createWidget('UnitFavourite',FavouriteView,makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null));
const FuelWidget=createWidget('FuelFavourite',FavouriteView,makeWidgetSnapshot('fuel',DEFAULT_FAVORITES.fuel,null));

export function publishFavouriteWidgets(favorites:Favorites,rates:Rates|null){
  CurrencyWidget.updateSnapshot(makeWidgetSnapshot('currency',favorites.currency,rates));
  UnitWidget.updateSnapshot(makeWidgetSnapshot('unit',favorites.unit,rates));
  FuelWidget.updateSnapshot(makeWidgetSnapshot('fuel',favorites.fuel,rates));
}
