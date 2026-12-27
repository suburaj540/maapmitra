# MaapMitra (मापमित्र)

Everyday conversions, made simpler.

## Download

[Download MaapMitra for Android](https://github.com/suburaj540/maapmitra/releases/latest)

MaapMitra is currently available for Android.
iOS availability is planned for a future release.

[Privacy notice](PRIVACY.md)

## Why I built MaapMitra

I wanted a simpler way to handle the small conversions we come across every day. Whether it's checking how much something costs in another currency, converting someone's height from centimetres to feet, understanding a property's area or comparing a vehicle's mileage, we often end up opening a browser for something that should take just a few seconds.

That's the idea behind MaapMitra. The name comes from *maap* (measurement) and *mitra* (friend). I wanted to build a measurement companion that feels familiar to someone in India, while still being useful anywhere in the world.

## What you can convert

| Category | Examples |
| --- | --- |
| Currency | INR, USD, GBP, EUR, AUD, AED, TRY and many more |
| Length | Centimetres, metres, inches, feet, kilometres and miles |
| Land | Bigha, Katha, Guntha, Acre, Cent, Dismil, Kanal, Marla and other regional Indian land units |
| Fuel economy | km/L, US MPG, UK MPG and L/100 km |
| Weight | Kilograms, grams, pounds, ounces, tonnes and quintals |
| Temperature | Celsius, Fahrenheit and Kelvin |
| Area | Square feet, square metres, square yards, acres and hectares |
| Volume | Litres, millilitres, cups and US/UK gallons |
| Speed | km/h, mph, m/s and knots |
| Numbers | Lakhs, crores, millions and billions |
| Time | Seconds, minutes, hours, days and weeks |
| Data | KB, MB, GB, TB and binary storage units |

MaapMitra also supports traditional Indian land measurements, with region-specific conversion factors because units such as Bigha and Katha vary across India. All land conversions work offline.

[View supported land units and regional conventions](LAND_UNITS.md).

Enter an amount, select the units you need and see the result immediately. Other relevant conversions appear alongside the selected result. You can swap the units, search for a currency or unit, and copy the result without typing it again.

I've kept INR and familiar Indian measurement conventions at the centre of the experience, including lakh and crore. The app also supports light mode, dark mode and the phone's system appearance.

## Currency rates and offline use

Currency conversion uses [Frankfurter](https://frankfurter.dev/), with a catalogue of 161 currencies. The app displays the available reference rate and its date, and retains the most recent successful rate snapshot for offline use. Some currencies may not have an available rate.

These are reference exchange rates, not guaranteed bank, card or money-transfer rates. They update when the provider publishes new data, rather than every second.

All non-currency conversions work without an internet connection.

## Home-screen widgets

One of the reasons I wanted to make this an app rather than another conversion website was the ability to see useful information directly on the home screen.

MaapMitra provides separate widgets for currency, measurements and fuel economy. Save a favourite conversion in the app and the corresponding widget will display it. Tapping the widget takes you back to that conversion so you can change the amount or units.

The Appearance settings also let you choose the opacity of widget backgrounds (25%, 50%, 75% or 100%) while keeping their text opaque.

The currency widget shows the last saved rate and date when available, and refreshes when the app obtains new rates. Measurement and fuel widgets work offline. No separate background currency feed is required.

The app does not require an account or an API key. Favourite conversions, appearance preferences and the saved rate snapshot are stored locally on the device.

## Platform and technology

MaapMitra is built with React Native, Expo and TypeScript, using a shared conversion engine and native home-screen widgets for Android and iOS.

Android is currently the primary testing platform. The iOS implementation is prepared for a future signed build and device testing.

## About

A personal project by **Shubham Raj**, built with the goal of making everyday conversions a little easier.
