/**
 * Adds Android widget picker previews after expo-widgets generates its providers.
 * Generated Android files are never uploaded: this local Expo config plugin
 * reconstructs all preview resources on every native prebuild.
 */
const fs = require('node:fs');
const path = require('node:path');
const { withFinalizedMod } = require('expo/config-plugins');

const previews = [
  { key: 'currency', from: '100 INR →', result: '— USD', note: 'Open app for rates' },
  { key: 'unit', from: '100 cm →', result: '39.37 in', note: 'Offline conversion' },
  { key: 'fuel', from: '15 km/L →', result: '35.28 MPG US', note: 'Offline conversion' },
];

const xmlEscape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const palette = { bg: '#E7F7F0', accent: '#00584F', ink: '#193D35', sub: '#41635A' };
const xmlHeader = '<?xml version="1.0" encoding="utf-8"?>\n';
const prefix = 'maapmitra_widget_preview';

function textView(text, size, color, bold = false, maxLines = 1) {
  return `  <TextView android:layout_width="match_parent" android:layout_height="wrap_content"
    android:text="${xmlEscape(text)}" android:textSize="${size}sp" android:textColor="${color}"
    android:textStyle="${bold ? 'bold' : 'normal'}" android:includeFontPadding="false"
    android:maxLines="${maxLines}" android:ellipsize="end" />`;
}

function previewLayout(preview) {
  const resultSize = preview.result.length > 15 ? 14 : preview.result.length > 11 ? 17 : 23;
  return xmlHeader + `<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
  android:layout_width="match_parent" android:layout_height="match_parent"
  android:orientation="vertical" android:gravity="center_vertical" android:padding="10dp"
  android:background="@drawable/${prefix}_background">
${textView('MaapMitra', 11, palette.accent, true)}
${textView(preview.from, 13, palette.ink)}
${textView(preview.result, resultSize, palette.accent, true)}
${textView(preview.note, 10, palette.sub, false, 2)}
${textView('Tap to edit', 10, palette.accent, true)}
</LinearLayout>\n`;
}

function writeWidgetPreviews(projectRoot, platformProjectRoot) {
  const resRoot = path.join(platformProjectRoot, 'app', 'src', 'main', 'res');
  const previewAssets = path.join(projectRoot, 'assets', 'widget-previews');
  const dirs = {
    layout: path.join(resRoot, 'layout'),
    drawable: path.join(resRoot, 'drawable'),
    drawableNodpi: path.join(resRoot, 'drawable-nodpi'),
    xml: path.join(resRoot, 'xml'),
  };
  // Validate all inputs before generating anything.
  for (const preview of previews) {
    const provider = path.join(dirs.xml, `${preview.key}_favourite_info.xml`);
    const image = path.join(previewAssets, `${preview.key}.png`);
    if (!fs.existsSync(provider)) {
      throw new Error(`Widget preview setup could not find ${provider}; expo-widgets must run first.`);
    }
    if (!fs.existsSync(image)) throw new Error(`Missing widget preview asset: ${image}`);
  }
  for (const directory of Object.values(dirs)) fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(dirs.drawable, `${prefix}_background.xml`), xmlHeader + `<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
  <solid android:color="${palette.bg}" />
  <corners android:radius="18dp" />
</shape>\n`);
  for (const preview of previews) {
    const resource = `${prefix}_${preview.key}`;
    const provider = path.join(dirs.xml, `${preview.key}_favourite_info.xml`);
    fs.writeFileSync(path.join(dirs.layout, `${resource}.xml`), previewLayout(preview));
    fs.copyFileSync(path.join(previewAssets, `${preview.key}.png`), path.join(dirs.drawableNodpi, `${resource}.png`));
    // Idempotent even if prebuild is run twice without --clean.
    const old = fs.readFileSync(provider, 'utf8');
    const clean = old.replace(/\s+android:preview(?:Image|Layout)="[^"]*"/g, '');
    // Insert attributes on the generated appwidget-provider root.
    const updated = clean.replace(/<appwidget-provider\b/, `<appwidget-provider\n  android:previewLayout="@layout/${resource}"\n  android:previewImage="@drawable/${resource}"`);
    if (updated === clean) throw new Error(`Invalid widget provider XML: ${provider}`);
    fs.writeFileSync(provider, updated);
  }
}

module.exports = config => withFinalizedMod(config, ['android', async mod => {
  if (!mod.modRequest.introspect) {
    writeWidgetPreviews(mod.modRequest.projectRoot, mod.modRequest.platformProjectRoot);
  }
  return mod;
}]);
module.exports.writeWidgetPreviews = writeWidgetPreviews;
