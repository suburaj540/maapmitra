import type { Favorites } from '../widgetModel';
import type { Rates } from '../conversions';
// Web previews can save and edit favourites, but home-screen widgets are native only.
export function publishFavouriteWidgets(_favorites:Favorites,_rates:Rates|null):void {}
