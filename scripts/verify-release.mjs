// Fail early if the uploaded source or generated native project is stale.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CATEGORIES } from '../src/conversions.ts';
import { DEFAULT_FAVORITES, makeWidgetSnapshot, migrateLegacyFavorites, widgetBackgroundColor } from '../src/widgetModel.ts';

const [version, code, native] = process.argv.slice(2);
assert.match(version ?? '', /^\d+\.\d+\.\d+$/);
assert.match(code ?? '', /^\d+$/);
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const exists = path => existsSync(new URL('../' + path, import.meta.url));
const config = JSON.parse(read('app.json')).expo;
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
assert.equal(config.version, version, 'app.json is not the requested release');
assert.equal(config.android.versionCode, Number(code));
assert.equal(config.android.package, 'com.maapmitra.converter');
assert.equal(config.ios.buildNumber, code);
assert.equal(pkg.version, version);
assert.equal(lock.version, version);
assert.equal(lock.packages[''].version, version);
assert.equal(CATEGORIES.find(c => c.id === 'currency').example, '100');
assert.equal(CATEGORIES.find(c => c.id === 'length').example, '100');
assert.deepEqual(CATEGORIES.map(c => c.id), ['currency','length','land','mass','temp','area','volume','speed','time','number','data','fuel']);
const land = CATEGORIES.find(c => c.id === 'land');
assert.equal(land.units.length, 60, 'Land catalogue missing or stale');
assert.equal(land.defaultUnit, 'acre');
assert.equal(land.units[1].id, 'guntha');
assert.ok(exists('tests/land.test.ts'));
assert.ok(exists('LAND_UNITS.md'));
assert.ok(read('App.tsx').includes('Land units vary by region'));
assert.deepEqual(DEFAULT_FAVORITES.currency, { categoryId: 'currency', from: 'INR', to: 'USD', amount: '100' });
assert.deepEqual(DEFAULT_FAVORITES.unit, { categoryId: 'length', from: 'cm', to: 'in', amount: '100' });
const migrated = migrateLegacyFavorites({
  currency: { ...DEFAULT_FAVORITES.currency, amount: '200' },
  unit: { ...DEFAULT_FAVORITES.unit, amount: '140' },
});
assert.equal(migrated.currency.amount, '100');
assert.equal(migrated.unit.amount, '100');
assert.equal(makeWidgetSnapshot('unit', DEFAULT_FAVORITES.unit, null).toText, '39.37 in');
assert.ok(read('App.tsx').includes('मापमित्र · Everyday conversions'));
assert.ok(!read('App.tsx').includes('appConfig.expo.version'));
assert.equal(config.android.softwareKeyboardLayoutMode, 'resize');
assert.ok(read('App.tsx').includes('KeyboardAvoidingView'));
assert.ok(read('App.tsx').includes('Search conversions'));
assert.ok(exists('src/searchModel.ts'));
assert.ok(exists('tests/regression.test.ts'));
assert.ok(exists('tests/browser-regression.py'));
assert.equal(widgetBackgroundColor(50), '#E7F7F080');
const widgets = config.plugins.find(p => Array.isArray(p) && p[0] === 'expo-widgets')[1].widgets;
assert.equal(widgets.length, 3);
for (const widget of widgets) {
  assert.equal(widget.android.targetCellWidth, 2);
  assert.equal(widget.android.targetCellHeight, 2);
}
assert.ok(config.plugins.includes('./widget-previews.js'));
assert.ok(exists('widget-previews.js'));
assert.ok(read('src/widgets/FavouriteWidgets.android.tsx').includes("background(props.backgroundColor"));
assert.ok(read('src/widgets/FavouriteWidgets.ios.tsx').includes("containerBackground(props.backgroundColor"));
for (const key of ['unit', 'currency', 'fuel']) {
  const data = readFileSync(new URL('../assets/widget-previews/' + key + '.png', import.meta.url));
  assert.equal(data.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
}
if (native === '--native') {
  const gradle = read('android/app/build.gradle');
  assert.match(gradle, new RegExp('\\bversionCode\\s+' + code + '\\b'));
  assert.ok(gradle.includes('versionName "' + version + '"'));
  assert.ok(read('android/app/src/main/AndroidManifest.xml').includes('android:windowSoftInputMode="adjustResize"'));
  const root = 'android/app/src/main/res/';
  for (const key of ['unit', 'currency', 'fuel']) {
    const provider = read(root + 'xml/' + key + '_favourite_info.xml');
    const resource = 'maapmitra_widget_preview_' + key;
    assert.ok(provider.includes('android:targetCellWidth="2"'));
    assert.ok(provider.includes('android:targetCellHeight="2"'));
    assert.ok(provider.includes('android:previewLayout="@layout/' + resource + '"'));
    assert.ok(provider.includes('android:previewImage="@drawable/' + resource + '"'));
    assert.ok(exists(root + 'layout/' + resource + '.xml'));
    assert.ok(exists(root + 'drawable-nodpi/' + resource + '.png'));
  }
}
console.log('Verified MaapMitra ' + version + ' (build ' + code + ')' +
  (native === '--native' ? ': generated Android widget preview resources.' : ': source defaults, migration, app version and widgets.'));
