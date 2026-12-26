import { VStack, Text } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import { DEFAULT_FAVORITES, makeWidgetSnapshot, type Favorites, type WidgetSnapshot, type WidgetOpacity } from '../widgetModel';
import type { Rates } from '../conversions';

const FavouriteView=(props:WidgetSnapshot,env:WidgetEnvironment)=>{
  'widget';
  const small=env.widgetFamily==='systemSmall';
  const resultSize=props.toText.length>15?14:props.toText.length>11?17:small?23:27;
  return <VStack alignment="leading" spacing={3} modifiers={[containerBackground(props.backgroundColor || '#E7F7F0','widget'),widgetURL(props.url)]}>
    <Text modifiers={[font({size:11,weight:'bold'}),foregroundStyle('#00584F'),lineLimit(1)]}>MaapMitra</Text>
    <Text modifiers={[font({size:small?13:15,weight:'medium'}),foregroundStyle('#193D35'),lineLimit(1)]}>{props.fromText} →</Text>
    <Text modifiers={[font({size:resultSize,weight:'bold',design:'rounded'}),foregroundStyle('#00584F'),lineLimit(1)]}>{props.toText}</Text>
    <Text modifiers={[font({size:10}),foregroundStyle('#41635A'),lineLimit(2)]}>{props.note}</Text>
    <Text modifiers={[font({size:10,weight:'semibold'}),foregroundStyle('#00584F'),lineLimit(1)]}>Tap to edit</Text>
  </VStack>;
};

const CurrencyWidget=createWidget('CurrencyFavourite',FavouriteView,makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,null));
const UnitWidget=createWidget('UnitFavourite',FavouriteView,makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null));
const FuelWidget=createWidget('FuelFavourite',FavouriteView,makeWidgetSnapshot('fuel',DEFAULT_FAVORITES.fuel,null));

export function publishFavouriteWidgets(favorites:Favorites,rates:Rates|null,opacity:WidgetOpacity){
  CurrencyWidget.updateSnapshot(makeWidgetSnapshot('currency',favorites.currency,rates,opacity));
  UnitWidget.updateSnapshot(makeWidgetSnapshot('unit',favorites.unit,rates,opacity));
  FuelWidget.updateSnapshot(makeWidgetSnapshot('fuel',favorites.fuel,rates,opacity));
}
