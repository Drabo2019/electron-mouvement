---
tags: [guide, ar]
---
# دليل التثبيت

ترجمة [[Guide-Installation]].

> شيفرة «إلكترون موفمان» (Électron Mouvement) غير موجودة بعد: يصف هذا الدليل التثبيت المستهدف (الاقتراح C) وما يمكن فعله اليوم.

## أ. اليوم: تجربة الأساس
- المتصفح: https://rorretbolt.github.io/designElectronics/app/ (يعمل على الهاتف).
- سطح المكتب: نزّل ملف zip الخاص بويندوز من *Releases* في مستودع rORrEtboLt/designElectronics، وفُكَّ الضغط وشغّل؛ في ويندوز: «معلومات إضافية ▸ تشغيل على أي حال» (غير موقَّع).
- Obsidian: ثبّت Obsidian، ثم **افتح مجلدًا كخزنة** → `Hardware-Tools/vault`.

## ب. بيئة التطوير (ويندوز)
```powershell
node -v        # ≥ 20
npm create vite@latest electronmouvement -- --template react-ts
cd electronmouvement ; npm i
npm i @capacitor/core @capacitor/cli ; npx cap init "Électron Mouvement" app.electronmouvement
npm run dev
```
أندرويد: ثبّت Android Studio (SDK 34 فما فوق)، ثم `npx cap add android ; npm run build ; npx cap sync ; npx cap open android`.
iOS: يتطلب جهاز Mac وXcode (`npx cap add ios`). البديل: تطبيق ويب تقدمي PWA بخيار «إضافة إلى الشاشة الرئيسية» على الآيفون.

## ج. التثبيت على الهاتف (مستقبلًا)
1. **ويب/PWA**: افتح الرابط ← القائمة ▸ *تثبيت التطبيق*. ثم يعمل دون اتصال.
2. **أندرويد APK**: ملف `.apk` (حتى 8 ميغابايت) يُنقل عبر USB/بلوتوث؛ اسمح بالمصادر غير المعروفة.
3. **الإضافات**: *الإعدادات ▸ الوحدات ▸ استيراد ‎.empack* (دون إنترنت).

## د. العتاد
- Arduino/ESP32: كابل USB OTG (أندرويد)؛ برامج تشغيل CH340/CP210x على ويندوز.
- الآيفون: استخدم جسر BLE/Wi-Fi.
