import { VStack, Text } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit, widgetURL } from '@expo/ui/swift-ui/modifiers';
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
  const small=env.widgetFamily==='systemSmall';
  return <VStack alignment="leading" spacing={4} modifiers={[containerBackground(bg,'widget'),widgetURL(props.url)]}>
    <Text modifiers={[font({size:11,weight:'semibold'}),foregroundStyle(sub),lineLimit(1)]}>MaapMitra</Text>
    <Text modifiers={[font({size:small?13:15,weight:'medium'}),foregroundStyle(ink),lineLimit(1)]}>{props.fromText} →</Text>
    <Text modifiers={[font({size:small?21:26,weight:'bold',design:'rounded'}),foregroundStyle(accent),lineLimit(1)]}>{props.toText}</Text>
    <Text modifiers={[font({size:10}),foregroundStyle(sub),lineLimit(2)]}>{props.note}</Text>
    <Text modifiers={[font({size:10,weight:'semibold'}),foregroundStyle(accent),lineLimit(1)]}>Tap to edit</Text>
  </VStack>;
};

const CurrencyWidget=createWidget('CurrencyFavourite',FavouriteView,makeWidgetSnapshot('currency',DEFAULT_FAVORITES.currency,null));
const UnitWidget=createWidget('UnitFavourite',FavouriteView,makeWidgetSnapshot('unit',DEFAULT_FAVORITES.unit,null));
const FuelWidget=createWidget('FuelFavourite',FavouriteView,makeWidgetSnapshot('fuel',DEFAULT_FAVORITES.fuel,null));

export function publishFavouriteWidgets(favorites:Favorites,rates:Rates|null){
  CurrencyWidget.updateSnapshot(makeWidgetSnapshot('currency',favorites.currency,rates));
  UnitWidget.updateSnapshot(makeWidgetSnapshot('unit',favorites.unit,rates));
  FuelWidget.updateSnapshot(makeWidgetSnapshot('fuel',favorites.fuel,rates));
}
