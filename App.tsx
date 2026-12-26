import appConfig from './app.json';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Keyboard, useColorScheme, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { CATEGORIES, convertCurrency, convertFuel, convertUnit, feetAndInches, formatNumber, parseAmount, rateDate, type Rates, type Unit } from './src/conversions';
import { CACHE_KEY, FRESH_MS, fetchRates, validateSnapshot } from './src/rates';
import { DEFAULT_FAVORITES, FAVORITES_KEY, LEGACY_FAVORITES_KEY, migrateLegacyFavorites, favoriteKindForCategory, isValidFavorite, makeWidgetSnapshot, parseWidgetUrl, readFavorites, type Favorite, type FavoriteKind, type Favorites } from './src/widgetModel';
import { publishFavouriteWidgets } from './src/widgets/FavouriteWidgets';

const lightColors={bg:'#F3F6F3',ink:'#102B2B',sub:'#516762',accent:'#007D70',accentText:'#00584F',action:'#00584F',actionInk:'#FFFFFF',line:'#DDE6DF',surface:'#FFFFFF',pale:'#DDF3EB',warning:'#9C5A14',field:'#F3F6F3',highlight:'#EAF5EF',target:'#F9FCFA',targetBorder:'#D2E7D9',chip:'#EAF0EB',placeholder:'#657D73',toast:'#102B2B',toastInk:'#FFFFFF'};
const darkColors:typeof lightColors={bg:'#101A19',ink:'#EAF7F2',sub:'#B0C9C0',accent:'#72DCC4',accentText:'#83E4CC',action:'#73DBC2',actionInk:'#12352D',line:'#304943',surface:'#1B2B29',pale:'#263F38',warning:'#F5C17C',field:'#152522',highlight:'#1F3831',target:'#263F38',targetBorder:'#42625A',chip:'#2B4540',placeholder:'#9DB9B0',toast:'#E3F5ED',toastInk:'#17362D'};
type ThemeMode='system'|'light'|'dark';
const THEME_KEY='unitmate.theme.v1';
const PAGE_SIZE=12;
const themeOptions:[ThemeMode,string,string][]=[['system','System','Match your phone’s appearance'],['light','Light','Always use a light appearance'],['dark','Dark','Always use a dark appearance']];

const initials = Object.fromEntries(CATEGORIES.map(c=>[c.id,{from:c.defaultUnit,to:c.units.find(u=>u.id!==c.defaultUnit)!.id,amount:c.example}]));
type Selection = {from:string;to:string;amount:string};
type Picker = 'from'|'to'|null;
const numberForInput=(value:number)=>Math.abs(value)>1e15||!Number.isFinite(value)?null:String(Number(value.toPrecision(14)));

function Converter(){
  const [categoryId,setCategoryId]=useState('currency');
  const [theme,setTheme]=useState<ThemeMode>('system');
  const [themeOpen,setThemeOpen]=useState(false);
  const [visibleCount,setVisibleCount]=useState(PAGE_SIZE);
  const systemTheme=useColorScheme();
  const dark=theme==='dark'||(theme==='system'&&systemTheme==='dark');
  const colors=dark?darkColors:lightColors;
  const s=useMemo(()=>createStyles(colors),[colors]);
  useEffect(()=>{let live=true;AsyncStorage.getItem(THEME_KEY).then(value=>{if(live&&(value==='system'||value==='light'||value==='dark'))setTheme(value);}).catch(()=>{});return()=>{live=false;};},[]);
  const chooseTheme=(value:ThemeMode)=>{setTheme(value);setThemeOpen(false);void AsyncStorage.setItem(THEME_KEY,value).catch(()=>{});};

  const [selections,setSelections]=useState<Record<string,Selection>>(initials);
  const [snapshot,setSnapshot]=useState<Rates|null>(null);
  const [ratesReady,setRatesReady]=useState(false);
  const [favorites,setFavorites]=useState<Favorites>(DEFAULT_FAVORITES);
  const [favoritesReady,setFavoritesReady]=useState(false);
  const [savingFavorite,setSavingFavorite]=useState(false);
  const [widgetSyncError,setWidgetSyncError]=useState(false);
  const favoritesRef=useRef<Favorites>(DEFAULT_FAVORITES);
  const favoritesReadyRef=useRef(false);
  const pendingWidgetKind=useRef<FavoriteKind|null>(null);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  const [picker,setPicker]=useState<Picker>(null);
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('');
  const [toast,setToast]=useState('');
  const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const active=useRef(true); const fetching=useRef(false); const latest=useRef<Rates|null>(null);
  const {width}=useWindowDimensions();
  const category=CATEGORIES.find(c=>c.id===categoryId)!;
  const selection=selections[categoryId];
  const source=category.units.find(u=>u.id===selection.from)!;
  const target=category.units.find(u=>u.id===selection.to)!;
  const amount=parseAmount(selection.amount);
  const currency=category.id==='currency';
  const fuel=category.id==='fuel';
  const favoriteKind=favoriteKindForCategory(category.id);
  const activeFavorite=favorites[favoriteKind];
  const favoriteSnapshot=makeWidgetSnapshot(favoriteKind,activeFavorite,snapshot);
  const favoriteMatches=activeFavorite.categoryId===category.id&&activeFavorite.from===selection.from&&activeFavorite.to===selection.to&&activeFavorite.amount===selection.amount;
  const result=(unit:Unit) => {
    if(amount===null)return null;
    if(currency)return convertCurrency(amount,source.id,unit.id,snapshot);
    if(fuel)return convertFuel(amount,source,unit);
    const value=convertUnit(amount,source,unit);
    return Number.isFinite(value)?value:null;
  };
  const resultValue=result(target);
  const dateFor=(unit:Unit)=>rateDate(source.id,unit.id,snapshot);
  const units=category.units.filter(u=>u.id!==source.id&&u.id!==target.id&&`${u.id} ${u.label} ${u.symbol}`.toLowerCase().includes(filter.trim().toLowerCase()));
  const displayedUnits=units.slice(0,visibleCount);
  const currencyCount=snapshot?CATEGORIES[0].units.filter(unit=>unit.id==='INR'||snapshot.rates[unit.id]).length:0;
  const pickerUnits=category.units.filter(u=>(picker==='to'?u.id!==source.id:true)&&`${u.id} ${u.label} ${u.symbol}`.toLowerCase().includes(query.trim().toLowerCase()));
  const update=(change:Partial<Selection>)=>setSelections(prev=>({...prev,[categoryId]:{...prev[categoryId],...change}}));
  const notify=(message:string)=>{setToast(message);if(toastTimer.current)clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),2200);};
  const openFavorite=useCallback((kind:FavoriteKind)=>{
    const saved=favoritesRef.current[kind];
    setCategoryId(saved.categoryId);
    setSelections(prev=>({...prev,[saved.categoryId]:{from:saved.from,to:saved.to,amount:saved.amount}}));
    setPicker(null);setThemeOpen(false);setFilter('');setVisibleCount(PAGE_SIZE);setToast('');
    Keyboard.dismiss();
  },[]);
  useEffect(()=>{
    let live=true;
    const handleUrl=(url:string|null|undefined)=>{
      const kind=parseWidgetUrl(url);
      if(!kind||!live)return;
      if(favoritesReadyRef.current)openFavorite(kind);
      else pendingWidgetKind.current=kind;
    };
    const subscription=Linking.addEventListener('url',event=>handleUrl(event.url));
    void Linking.getInitialURL().then(handleUrl).catch(()=>{});
    (async()=>{
      let prefs=DEFAULT_FAVORITES;
      try{
        const raw=await AsyncStorage.getItem(FAVORITES_KEY);
        if(raw!==null)prefs=readFavorites(JSON.parse(raw));
        else{
          const legacy=await AsyncStorage.getItem(LEGACY_FAVORITES_KEY);
          if(legacy!==null)prefs=migrateLegacyFavorites(JSON.parse(legacy));
          // Persist the new schema once; never migrate a new user's saved values.
          try{await AsyncStorage.setItem(FAVORITES_KEY,JSON.stringify(prefs));}catch{/* retry on the next launch */}
        }
      }catch{/* use safe defaults */}
      if(!live)return;
      favoritesRef.current=prefs;setFavorites(prefs);favoritesReadyRef.current=true;setFavoritesReady(true);
      const pending=pendingWidgetKind.current;pendingWidgetKind.current=null;if(pending)openFavorite(pending);
    })();
    return()=>{live=false;subscription.remove();};
  },[openFavorite]);
  useEffect(()=>{
    if(!favoritesReady||!ratesReady)return;
    try{publishFavouriteWidgets(favorites,snapshot);setWidgetSyncError(false);}
    catch{setWidgetSyncError(true);}
  },[favorites,snapshot,favoritesReady,ratesReady]);
  const saveFavourite=async()=>{
    const favorite:Favorite={categoryId:category.id,from:selection.from,to:selection.to,amount:selection.amount};
    if(!favoritesReady||savingFavorite||!isValidFavorite(favorite,favoriteKind))return;
    setSavingFavorite(true);
    const next={...favoritesRef.current,[favoriteKind]:favorite};
    try{
      await AsyncStorage.setItem(FAVORITES_KEY,JSON.stringify(next));
      favoritesRef.current=next;setFavorites(next);notify('Favourite saved');
    }catch{notify('Could not save favourite');}
    finally{setSavingFavorite(false);}
  };
  const refresh=useCallback(async(force=false)=>{
    if(fetching.current||(!force&&latest.current&&Date.now()-latest.current.fetchedAt<FRESH_MS))return;
    fetching.current=true;if(active.current){setLoading(true);setFailed(false);}
    try{
      const data=await fetchRates(); if(!active.current)return;
      latest.current=data;setSnapshot(data);
      try{await AsyncStorage.setItem(CACHE_KEY,JSON.stringify(data));}catch{/* rate is still usable in memory */}
    }catch{if(active.current)setFailed(true);}
    finally{fetching.current=false;if(active.current)setLoading(false);}
  },[]);
  useEffect(()=>{
    active.current=true;
    (async()=>{
      try{const raw=await AsyncStorage.getItem(CACHE_KEY);if(raw&&active.current){const data:unknown=JSON.parse(raw);if(validateSnapshot(data)){latest.current=data;setSnapshot(data);}}}catch{/* cache optional */}
      if(active.current){setRatesReady(true);await refresh(true);}
    })();
    const sub=AppState.addEventListener('change',state=>{if(state==='active')void refresh();});
    const clock=setInterval(()=>{if(AppState.currentState==='active')void refresh();},FRESH_MS);
    return()=>{active.current=false;sub.remove();clearInterval(clock);if(toastTimer.current)clearTimeout(toastTimer.current);};
  },[refresh]);
  const openPicker=(kind:'from'|'to')=>{Keyboard.dismiss();setQuery('');setPicker(kind);};
  const choose=(unit:Unit)=>{
    if(picker==='from'){update({from:unit.id,to:unit.id===selection.to?source.id:selection.to});}
    else if(picker==='to')update({to:unit.id});
    setPicker(null);setFilter('');setVisibleCount(PAGE_SIZE);
  };
  const swap=()=>{if(resultValue===null)return;const text=numberForInput(resultValue);if(text===null){notify('Value is outside the supported input range');return;}update({from:target.id,to:source.id,amount:text});Keyboard.dismiss();};
  const copy=async(unit:Unit)=>{const value=result(unit);if(value===null)return;try{await Clipboard.setStringAsync(`${formatNumber(value,currency||fuel)} ${currency?unit.id:unit.symbol}`.trim());notify('Copied to clipboard');}catch{notify('Could not copy result');}};
  const statusText=loading?'Checking rates…':failed?(snapshot?'Saved rates · update unavailable':'Rates unavailable'):snapshot?'Latest available reference rates':'Rates unavailable';
  const statusColor=loading?colors.sub:failed?colors.warning:colors.accentText;
  const selectedUnit=(unit:Unit)=>currency?`${unit.id} · ${unit.label}`:unit.label;
  const primaryUnit=currency?target.id:target.symbol;
  return <SafeAreaView style={s.safe} edges={['top','bottom']}>
    <StatusBar style={dark?"light":"dark"}/>
    <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <View style={s.brandMark}><Text style={s.markText}>⇄</Text></View>
        <View style={s.brandCopy}><Text style={s.title}>MaapMitra</Text><Text style={s.subtitle}>मापमित्र · v{appConfig.expo.version}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Theme: ${theme}. Change theme`} onPress={()=>{Keyboard.dismiss();setThemeOpen(true);}} style={s.themeButton}><Text style={s.themeIcon}>{dark?'☾':'☀'}</Text><Text style={s.themeText}>{theme==='system'?'System':theme==='dark'?'Dark':'Light'}</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categories}>
        {CATEGORIES.map(c=><Pressable accessibilityRole="button" accessibilityState={{selected:c.id===categoryId}} accessibilityLabel={c.label} key={c.id} onPress={()=>{setCategoryId(c.id);setFilter('');setVisibleCount(PAGE_SIZE);setToast('');Keyboard.dismiss();}} style={[s.category,c.id===categoryId&&s.categoryActive]}><Text style={[s.catIcon,c.id===categoryId&&s.catIconActive]}>{c.icon}</Text><Text style={[s.catLabel,c.id===categoryId&&s.catLabelActive]}>{c.label}</Text></Pressable>)}
      </ScrollView>
      <View style={s.sectionLine}><Text style={s.sectionTitle}>{category.label} converter</Text>{currency?<Pressable style={s.refresh} onPress={()=>void refresh(true)} disabled={loading} accessibilityLabel="Refresh exchange rates">{loading?<ActivityIndicator size="small" color={colors.accent}/>:<Text style={s.refreshText}>↻  Refresh</Text>}</Pressable>:<View style={s.offline}><Text style={s.offlineText}>Offline</Text></View>}</View>
      {currency&&<View style={s.status}><View style={[s.statusDot,{backgroundColor:statusColor}]}/><Text style={[s.statusText,{color:statusColor}]}>{statusText}{currencyCount>0?` · ${currencyCount}/${CATEGORIES[0].units.length} currencies`:''}</Text></View>}
      <View style={s.converterCard}>
        <View style={s.inputArea}>
          <Text style={s.fieldLabel}>From</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`From unit: ${selectedUnit(source)}. Change unit`} style={s.selectUnit} onPress={()=>openPicker('from')}><View style={s.unitIcon}><Text style={s.unitIconText}>{source.symbol||'#'}</Text></View><Text style={s.unitName} numberOfLines={1}>{selectedUnit(source)}</Text><Text style={s.chevron}>⌄</Text></Pressable>
          <View style={s.amountLine}><TextInput accessibilityLabel="Amount to convert" style={[s.amountInput,width<350&&{fontSize:31}]} value={selection.amount} onChangeText={text=>update({amount:text.replace(/[^0-9.,eE+-]/g,'').slice(0,26)})} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.placeholder} keyboardAppearance={dark?"dark":"light"} selectTextOnFocus returnKeyType="done" onSubmitEditing={Keyboard.dismiss}/>{category.id==='temp'&&<Pressable accessibilityLabel="Toggle negative sign" style={s.clear} onPress={()=>update({amount:selection.amount.startsWith('-')?selection.amount.slice(1):'-'+selection.amount})}><Text style={s.clearText}>±</Text></Pressable>}<Pressable accessibilityLabel="Clear amount" style={s.clear} onPress={()=>update({amount:''})}><Text style={s.clearText}>×</Text></Pressable></View>
          {selection.amount!==''&&amount===null&&<Text style={s.errorText}>Enter a valid number up to 10¹⁵.</Text>}{fuel&&amount!==null&&amount<=0&&<Text style={s.errorText}>Enter a fuel economy value greater than zero.</Text>}
        </View>
        <View style={s.separator}><View style={s.separatorLine}/><Pressable accessibilityLabel="Swap source and target" onPress={swap} disabled={resultValue===null} style={[s.swap,resultValue===null&&{opacity:.45}]}><Text style={s.swapText}>⇅</Text></Pressable><View style={s.separatorLine}/></View>
        <View style={s.outputArea}>
          <Text style={s.fieldLabel}>To</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`To unit: ${selectedUnit(target)}. Change unit`} style={[s.selectUnit,s.targetSelect]} onPress={()=>openPicker('to')}><View style={[s.unitIcon,s.targetIcon]}><Text style={[s.unitIconText,s.targetIconText]}>{target.symbol||'#'}</Text></View><Text style={s.unitName} numberOfLines={1}>{selectedUnit(target)}</Text><Text style={s.chevron}>⌄</Text></Pressable>
          <View style={s.resultLine}><Text accessibilityLabel="Converted value" style={[s.resultValue,width<350&&{fontSize:31}]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={.45}>{resultValue===null?'—':formatNumber(resultValue,currency||fuel)}</Text><Text style={s.resultUnit}>{primaryUnit}</Text></View>
          <View style={s.resultMeta}><Text style={s.metaText}>{currency?(dateFor(target)?`Rate date ${dateFor(target)}`:loading?'Fetching exchange rate':'Exchange rate unavailable'):fuel&&(source.reciprocal||target.reciprocal)?'Reciprocal fuel consumption':category.id==='length'&&target.id==='ft'&&resultValue!==null?feetAndInches(resultValue):`1 ${source.symbol||source.label} = ${formatNumber(convertUnit(1,source,target),fuel)} ${target.symbol}`}</Text><Pressable onPress={()=>void copy(target)} disabled={resultValue===null} accessibilityLabel="Copy converted value" style={[s.copyMain,resultValue===null&&{opacity:.4}]}><Text style={s.copyMainText}>Copy</Text></Pressable></View>
        </View>
      </View>
      <View style={s.favoriteCard}>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit saved favourite" onPress={()=>openFavorite(favoriteKind)} disabled={!favoritesReady} style={s.favoriteInfo}>
          <View style={s.favoriteMark}><Text style={s.favoriteStar}>★</Text></View>
          <View style={s.favoriteCopy}><Text style={s.favoriteTitle}>{favoriteKind==='currency'?'Currency':favoriteKind==='fuel'?'Fuel':'Measurement'} widget</Text>
          <Text style={s.favoriteCaption} numberOfLines={1}>{favoriteSnapshot.fromText} → {favoriteSnapshot.toText}</Text></View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Save current conversion to home-screen favourite" onPress={()=>void saveFavourite()} disabled={!favoritesReady||savingFavorite||!isValidFavorite({categoryId:category.id,...selection},favoriteKind)} style={[s.favoriteSave,(!favoritesReady||savingFavorite||!isValidFavorite({categoryId:category.id,...selection},favoriteKind))&&{opacity:.4}]}><Text style={s.favoriteSaveText}>{favoriteMatches?'✓ Saved':'Save'}</Text></Pressable>
      </View>
      <Text style={s.widgetHint}>{widgetSyncError?'Favourite saved, but the native widget could not update. Open the app again to retry.':Platform.OS==='web'?'Save a favourite to preview. Home-screen widgets are available in the installed mobile app.':'Add the matching MaapMitra widget from your phone’s widget gallery. Tap it to edit your favourite.'}</Text>
      <View style={s.resultsHeading}><Text style={s.sectionTitle}>More conversions</Text><Text style={s.count}>{units.length}</Text></View>
      {category.units.length>9&&<TextInput value={filter} onChangeText={value=>{setFilter(value);setVisibleCount(PAGE_SIZE);}} accessibilityLabel="Filter results" placeholder="Search currencies or units" placeholderTextColor={colors.placeholder} keyboardAppearance={dark?"dark":"light"} style={s.searchInline}/>}
      <View style={s.resultsCard}>
        {units.length===0&&<Text style={s.empty}>No other matching units.</Text>}
        {displayedUnits.map((unit,index)=>{const value=result(unit);return <View key={unit.id} style={[s.resultRow,index===displayedUnits.length-1&&{borderBottomWidth:0}]}>
          <Pressable onPress={()=>{update({to:unit.id});Keyboard.dismiss();}} accessibilityLabel={`${unit.label}, ${value===null?'unavailable':formatNumber(value,currency||fuel)}. Set as target.`} style={s.rowUnit}><View style={s.smallUnitIcon}><Text style={s.smallUnitText}>{currency?unit.id:unit.symbol||'#'}</Text></View><View style={s.rowLabel}><Text style={s.rowName} numberOfLines={1}>{unit.label}</Text><Text style={s.rowMeta}>{currency?(dateFor(unit)?`Rate ${dateFor(unit)}`:unit.id):category.id==='length'&&unit.id==='ft'&&value!==null?feetAndInches(value):unit.symbol||'Number'}</Text></View></Pressable>
          <Text style={s.rowValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={.55}>{value===null?'—':formatNumber(value,currency||fuel)}</Text><Pressable onPress={()=>void copy(unit)} disabled={value===null} accessibilityLabel={`Copy ${unit.label} result`} hitSlop={5} style={s.copyRow}><Text style={[s.copyGlyph,value===null&&{opacity:.35}]}>⧉</Text></Pressable>
        </View>;})}
        {units.length>visibleCount&&<Pressable accessibilityRole="button" accessibilityLabel="Show more conversions" onPress={()=>setVisibleCount(prev=>prev+PAGE_SIZE)} style={s.moreButton}><Text style={s.moreText}>Show more · {units.length-visibleCount} remaining</Text></Pressable>}
      </View>
      {currency?<Text style={s.footnote}>Reference rates from Frankfurter. Currency coverage reflects the 161-currency catalogue; individual rates may be unavailable. Updated when new provider rates are available, not tick-by-tick. Actual bank, card and cash exchange rates may differ. Saved rates can work offline after the first successful fetch.</Text>:fuel?<Text style={s.footnote}>Higher km/L and MPG indicate better fuel economy; lower L/100 km indicates lower fuel consumption. US and Imperial gallons are different sizes. Works offline.</Text>:category.id==='area'?<Text style={s.footnote}>Area uses standard units. Regional units such as bigha vary by location and are not included.</Text>:category.id==='data'?<Text style={s.footnote}>GB and MB use decimal units; GiB and MiB use binary units.</Text>:category.id==='temp'?<Text style={s.footnote}>Temperature conversions accept negative values. Physical temperatures below absolute zero are not possible.</Text>:null}
    </ScrollView>
    {toast!==''&&<View style={s.toast} accessibilityLiveRegion="polite"><Text style={s.toastText}>{toast}</Text></View>}
    <Modal visible={picker!==null} animationType="slide" onRequestClose={()=>setPicker(null)} presentationStyle="pageSheet">
      <SafeAreaView style={s.modalSafe} edges={['top','bottom']}><View style={s.modalHeader}><View><Text style={s.modalTitle}>{picker==='from'?'Convert from':'Convert to'}</Text><Text style={s.subtitle}>{category.label}</Text></View><Pressable onPress={()=>setPicker(null)} accessibilityRole="button" style={s.closeButton}><Text style={s.closeText}>Done</Text></Pressable></View>
        <TextInput autoCapitalize="none" autoCorrect={false} value={query} onChangeText={setQuery} accessibilityLabel="Search units" placeholder="Search by name, code or symbol" placeholderTextColor={colors.placeholder} keyboardAppearance={dark?"dark":"light"} style={s.modalSearch}/>
        <FlatList data={pickerUnits} keyExtractor={unit=>unit.id} keyboardShouldPersistTaps="handled" contentContainerStyle={s.modalList} initialNumToRender={16}
          renderItem={({item:unit})=><Pressable accessibilityRole="button" accessibilityState={{selected:unit.id===(picker==='from'?source.id:target.id)}} onPress={()=>choose(unit)} style={s.pickerRow}><View style={s.smallUnitIcon}><Text style={s.smallUnitText}>{currency?unit.id:unit.symbol||'#'}</Text></View><View style={s.rowLabel}><Text style={s.rowName}>{unit.label}</Text><Text style={s.rowMeta}>{currency?unit.id:unit.symbol}</Text></View><Text style={s.check}>{unit.id===(picker==='from'?source.id:target.id)?'✓':''}</Text></Pressable>}
          ListEmptyComponent={<Text style={s.empty}>No matching units.</Text>}/>

      </SafeAreaView>
    </Modal>
    <Modal visible={themeOpen} animationType="fade" onRequestClose={()=>setThemeOpen(false)} transparent>
      <View style={s.themeBackdrop}><View style={s.themeSheet}>
        <View style={s.themeHeader}><Text style={s.modalTitle}>Appearance</Text><Pressable accessibilityRole="button" onPress={()=>setThemeOpen(false)} style={s.closeButton}><Text style={s.closeText}>Done</Text></Pressable></View>
        {themeOptions.map(([value,label,description])=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:theme===value}} accessibilityLabel={label+' theme'} onPress={()=>chooseTheme(value)} style={s.themeOption}><View style={s.rowLabel}><Text style={s.rowName}>{label}</Text><Text style={s.subtitle}>{description}</Text></View><Text style={s.check}>{theme===value?'✓':''}</Text></Pressable>)}
      </View></View>
    </Modal>
  </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Converter/></SafeAreaProvider>;}
const createStyles=(colors:typeof lightColors)=>StyleSheet.create({
 safe:{flex:1,backgroundColor:colors.bg},page:{flex:1},content:{width:'100%',maxWidth:620,alignSelf:'center',paddingHorizontal:20,paddingTop:12,paddingBottom:30},
 header:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:24},brandMark:{height:46,width:46,borderRadius:15,backgroundColor:colors.action,alignItems:'center',justifyContent:'center'},markText:{fontSize:30,color:colors.actionInk,fontWeight:'700',lineHeight:35},brandCopy:{flex:1},title:{fontSize:25,fontWeight:'800',color:colors.ink,letterSpacing:-.8},subtitle:{fontSize:12,color:colors.sub,marginTop:2},themeButton:{backgroundColor:colors.surface,borderColor:colors.line,borderWidth:1,paddingHorizontal:10,paddingVertical:7,borderRadius:14,flexDirection:'row',alignItems:'center',gap:5},themeIcon:{fontSize:18,color:colors.accentText,fontWeight:'700'},themeText:{fontSize:11,color:colors.sub,fontWeight:'700'},
 categories:{gap:8,paddingBottom:4,paddingRight:4},category:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,borderRadius:14,minWidth:65,paddingHorizontal:12,paddingVertical:10,alignItems:'center',gap:4},categoryActive:{backgroundColor:colors.action,borderColor:colors.action},catIcon:{fontSize:19,fontWeight:'700',color:colors.accentText},catIconActive:{color:colors.actionInk},catLabel:{fontSize:11,fontWeight:'600',color:colors.sub},catLabelActive:{color:colors.actionInk},
 sectionLine:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:22,marginBottom:7},sectionTitle:{fontSize:18,fontWeight:'800',color:colors.ink,letterSpacing:-.3},refresh:{padding:8,minWidth:72,alignItems:'center'},refreshText:{fontSize:12,fontWeight:'700',color:colors.accentText},offline:{paddingHorizontal:10,paddingVertical:5,borderRadius:12,backgroundColor:colors.pale},offlineText:{color:colors.accentText,fontSize:11,fontWeight:'700'},status:{flexDirection:'row',alignItems:'center',gap:6,marginBottom:12},statusDot:{width:7,height:7,borderRadius:4},statusText:{fontSize:12,fontWeight:'600'},
 converterCard:{borderRadius:24,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,overflow:'hidden'},inputArea:{paddingHorizontal:17,paddingTop:17,paddingBottom:10},fieldLabel:{fontSize:12,fontWeight:'700',color:colors.sub,marginBottom:8},selectUnit:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:colors.field,borderWidth:1,borderColor:colors.line,padding:8,borderRadius:13},unitIcon:{height:34,minWidth:34,paddingHorizontal:5,backgroundColor:colors.surface,borderRadius:9,alignItems:'center',justifyContent:'center'},unitIconText:{fontSize:15,fontWeight:'700',color:colors.accentText},unitName:{flex:1,fontSize:14,fontWeight:'700',color:colors.ink},chevron:{fontSize:21,color:colors.sub,marginRight:4},amountLine:{flexDirection:'row',alignItems:'center',marginTop:8},amountInput:{flex:1,minWidth:0,fontSize:39,fontWeight:'700',color:colors.ink,letterSpacing:-1,paddingVertical:7,paddingHorizontal:0},clear:{width:38,height:38,alignItems:'center',justifyContent:'center'},clearText:{fontSize:24,color:colors.sub},errorText:{fontSize:12,color:colors.warning,marginBottom:5},separator:{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:17,backgroundColor:colors.surface},separatorLine:{height:1,backgroundColor:colors.line,flex:1},swap:{height:38,width:38,backgroundColor:colors.action,borderRadius:19,alignItems:'center',justifyContent:'center'},swapText:{color:colors.actionInk,fontSize:25,fontWeight:'700'},
 outputArea:{backgroundColor:colors.highlight,margin:8,marginTop:7,padding:12,borderRadius:17},targetSelect:{backgroundColor:colors.target,borderColor:colors.targetBorder},targetIcon:{backgroundColor:colors.pale},targetIconText:{color:colors.accentText},resultLine:{flexDirection:'row',alignItems:'baseline',gap:8,marginTop:12},resultValue:{flexShrink:1,fontSize:39,color:colors.accentText,fontWeight:'800',letterSpacing:-1},resultUnit:{color:colors.accentText,fontSize:15,fontWeight:'700'},resultMeta:{flexDirection:'row',alignItems:'center',gap:8,justifyContent:'space-between',marginTop:3},metaText:{color:colors.sub,fontSize:11,flex:1},copyMain:{paddingHorizontal:16,paddingVertical:8,borderRadius:10,backgroundColor:colors.action},copyMainText:{color:colors.actionInk,fontSize:12,fontWeight:'700'},
 favoriteCard:{marginTop:12,flexDirection:'row',alignItems:'center',gap:8,padding:10,borderRadius:16,borderWidth:1,borderColor:colors.line,backgroundColor:colors.surface},favoriteInfo:{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:9},favoriteMark:{width:36,height:36,borderRadius:10,backgroundColor:colors.pale,alignItems:'center',justifyContent:'center'},favoriteStar:{fontSize:19,color:colors.accentText},favoriteCopy:{minWidth:0,flex:1},favoriteTitle:{fontSize:12,fontWeight:'700',color:colors.ink},favoriteCaption:{fontSize:11,color:colors.sub,marginTop:3},favoriteSave:{paddingHorizontal:12,paddingVertical:10,backgroundColor:colors.pale,borderRadius:10},favoriteSaveText:{fontSize:12,fontWeight:'800',color:colors.accentText},widgetHint:{color:colors.sub,fontSize:11,lineHeight:16,marginTop:7,marginHorizontal:3},
 resultsHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:24,marginBottom:10},count:{color:colors.sub,fontSize:12,fontWeight:'600'},searchInline:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,paddingHorizontal:12,paddingVertical:10,borderRadius:11,color:colors.ink,fontSize:14,marginBottom:9},resultsCard:{backgroundColor:colors.surface,borderRadius:18,borderColor:colors.line,borderWidth:1,overflow:'hidden',paddingHorizontal:12},resultRow:{minHeight:67,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderColor:colors.line,gap:6},rowUnit:{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:9,paddingVertical:10},smallUnitIcon:{minWidth:43,height:37,paddingHorizontal:4,alignItems:'center',justifyContent:'center',borderRadius:9,backgroundColor:colors.chip},smallUnitText:{fontWeight:'700',fontSize:11,color:colors.accentText},rowLabel:{flex:1,minWidth:0},rowName:{fontSize:13,color:colors.ink,fontWeight:'700'},rowMeta:{fontSize:10,color:colors.sub,marginTop:3},rowValue:{fontSize:16,color:colors.ink,fontWeight:'800',maxWidth:'37%',textAlign:'right',flexShrink:1},copyRow:{width:28,height:38,alignItems:'center',justifyContent:'center'},copyGlyph:{fontSize:22,color:colors.accentText,fontWeight:'700'},empty:{padding:18,color:colors.sub,textAlign:'center'},footnote:{fontSize:11,color:colors.sub,lineHeight:17,marginTop:14},
 toast:{position:'absolute',bottom:18,alignSelf:'center',paddingVertical:12,paddingHorizontal:20,borderRadius:20,backgroundColor:colors.toast},toastText:{color:colors.toastInk,fontSize:13,fontWeight:'700'},modalSafe:{flex:1,backgroundColor:colors.bg},modalHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:20,paddingTop:20,paddingBottom:14},modalTitle:{fontSize:23,fontWeight:'800',color:colors.ink},closeButton:{backgroundColor:colors.pale,borderRadius:12,paddingHorizontal:16,paddingVertical:11},closeText:{color:colors.accentText,fontWeight:'700'},modalSearch:{marginHorizontal:20,marginBottom:12,backgroundColor:colors.surface,borderRadius:12,borderWidth:1,borderColor:colors.line,padding:13,color:colors.ink},modalList:{paddingHorizontal:20,paddingBottom:20},pickerRow:{flexDirection:'row',gap:12,alignItems:'center',backgroundColor:colors.surface,padding:12,borderBottomWidth:1,borderColor:colors.line},check:{color:colors.accentText,fontSize:19,fontWeight:'700',width:25},moreButton:{alignItems:'center',paddingVertical:15,borderTopWidth:1,borderColor:colors.line},moreText:{fontSize:13,fontWeight:'700',color:colors.accentText},themeBackdrop:{flex:1,backgroundColor:'#00000088',alignItems:'center',justifyContent:'center',padding:24},themeSheet:{width:'100%',maxWidth:380,backgroundColor:colors.surface,borderRadius:23,borderWidth:1,borderColor:colors.line,padding:18},themeHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:10},themeOption:{flexDirection:'row',alignItems:'center',paddingVertical:16,borderBottomWidth:1,borderColor:colors.line,gap:12}
});
