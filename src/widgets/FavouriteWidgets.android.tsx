import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { DEFAULT_FAVORITES, makeWidgetSnapshot, type Favorites, type WidgetSnapshot, type WidgetOpacity } from '../widgetModel';
import type { Rates } from '../conversions';

const FavouriteView=(props:WidgetSnapshot)=>{
  'widget';
  // Apply alpha to the background, not the text. The light mint colour stays familiar.
  // The app's independent System / Light / Dark setting is unchanged.
  const resultSize=props.toText.length>15?14:props.toText.length>11?17:23;
  return <Column verticalArrangement="center" modifiers={[fillMaxSize(),background(props.backgroundColor || '#E7F7F0'),cornerRadius(18),paddingAll(10),openURL(props.url)]}>
    <Text color="#00584F" style={{fontSize:11,fontWeight:'700'}} maxLines={1} overflow="ellipsis">MaapMitra</Text>
    <Text color="#193D35" style={{fontSize:13,fontWeight:'500'}} maxLines={1} overflow="ellipsis">{props.fromText} →</Text>
    <Text color="#00584F" style={{fontSize:resultSize,fontWeight:'800'}} maxLines={1} overflow="ellipsis">{props.toText}</Text>
    <Text color="#41635A" style={{fontSize:10}} maxLines={2} overflow="ellipsis">{props.note}</Text>
    <Text color="#00584F" style={{fontSize:10,fontWeight:'600'}} maxLines={1}>Tap to edit</Text>
  </Column>;
};

const CurrencyWidget=createWidget('CurrencyFavourite',FavouriteView,makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,null));
const UnitWidget=createWidget('UnitFavourite',FavouriteView,makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null));
const FuelWidget=createWidget('FuelFavourite',FavouriteView,makeWidgetSnapshot('fuel',DEFAULT_FAVORITES.fuel,null));

export function publishFavouriteWidgets(favorites:Favorites,rates:Rates|null,opacity:WidgetOpacity){
  CurrencyWidget.updateSnapshot(makeWidgetSnapshot('currency',favorites.currency,rates,opacity));
  UnitWidget.updateSnapshot(makeWidgetSnapshot('unit',favorites.unit,rates,opacity));
  FuelWidget.updateSnapshot(makeWidgetSnapshot('fuel',favorites.fuel,rates,opacity));
}
