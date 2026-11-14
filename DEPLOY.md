# Internetga chiqarish (PWA + haqiqiy foydalanuvchilar)

## 1. Firebase loyihasi (bepul Spark reja)
1. console.firebase.google.com -> Add project.
2. Build -> Authentication -> Sign-in method: **Google** va **Email/Password** ni yoqing.
3. Authentication -> Settings -> Authorized domains: o'z domeningizni (`LOYIHA.web.app`, keyin custom domen) qo'shing.
4. Build -> Firestore Database -> Create (production mode). So'ng `firestore.rules` ni joylang.
5. Project settings -> Your apps -> Web app yarating, kalitlarni `.env` ga (`.env.example` ga qarang) yozing.

## 2. Build va deploy
    npm install
    npm run build
    npm i -g firebase-tools && firebase login
    firebase use LOYIHA_ID
    firebase deploy --only hosting,firestore:rules
Hosting HTTPS beradi, PWA uchun shart. `sw.js` har safar yangilanadi (no-cache), `assets/` esa 1 yil keshlanadi.

## 3. Akkaunt va tiklash
- Kirish: Google (Gmail) yoki email+parol. Ro'yxatdan o'tishda ism, email, telefon, shahar majburiy.
- Parol unutilsa: "Парол фаромӯш шуд?" -> Firebase tiklash xati. Google bilan kirgan bo'lsa, shu Gmail bilan qayta kiriladi.
- Qurilma yo'qolsa: yangi qurilmada kirsangiz, bulutdagi ma'lumot qayta yuklanadi. Qo'shimcha: `.aql` nusxa.
- Mehmon akkaunt keyin ro'yxatdan o'tsa, mahalliy ma'lumot saqlanib, akkauntga qo'shiladi.

## 4. "Haqiqiy foydalanuvchi" ni ta'minlash (bosqichma-bosqich)
1. **Hozir:** email tasdiqlash xati, bitta email = bitta akkaunt, Firestore qoidalari.
2. **Keyingi:** Firebase **App Check** (reCAPTCHA) yoqing, bot va soxta yozuvlarni kamaytiradi.
3. **Telefon tasdig'i (OTP):** hozir telefon profilga yoziladi, lekin SMS bilan tasdiqlanmaydi. Firebase Phone Auth SMS yuboradi; Tojikiston raqamlariga narx va yetkazib berish sifatini Firebase narxlari sahifasida tekshiring (Blaze reja kerak bo'lishi mumkin). Asosiy tiklash usuli sifatida email yetarli.
4. Telefon takrorlanishini (bitta raqam = bitta akkaunt) faqat server (Cloud Function) tekshira oladi, mijoz kodi bilan bo'lmaydi.

## 5. Statistika (davlat dashboard)
Faqat anonim hisoblagichlar `analytics_daily` ga yoziladi: faollar, vazifa, pomodoro, sahifa, shahar. uid, ism, email yozilmaydi. Qoidalar faqat kirgan foydalanuvchiga ruxsat beradi, lekin mijozdan sonni soxtalashtirish mumkin; ishonchli raqam uchun keyin Cloud Function kerak.

## 6. Maxfiylik
Telefon va email shaxsiy ma'lumot. Ilovada rozilik katagi, maxfiylik siyosati va "Hisobni o'chirish" bor. Matnni yurist ko'rib chiqishi kerak.

## 7. O'rnatish
- Android Chrome: sahifa ochiladi -> "Насб" tugmasi yoki menyu -> Install app.
- iPhone Safari: Share -> Add to Home Screen.
- Noutbuk (Chrome/Edge): manzil qatoridagi o'rnatish belgisi.

## 8. Ma'lum cheklovlar
- Sinxronlash qo'shuvchi (merge): bir qurilmada o'chirilgan yozuv boshqasida qayta paydo bo'lishi mumkin.
- Bulutga bitta hujjat (~900KB gacha) yoziladi; audio fayllar sinxronlanmaydi.

## 0. Nega telefonda "o'rnatib bo'lmadi" (muhim)
`http://10.x.x.x:5173` manzili HTTPS emas, shuning uchun brauzer faqat "Ярлык" (brauzerda ochiladigan yorliq) beradi, haqiqiy o'rnatish emas. Haqiqiy o'rnatish uchun HTTPS shart.

**Eng tez (2 daqiqa, hisobsiz test):** `npm run build`, so'ng `dist` papkasini https://app.netlify.com/drop ga sudrab tashlang. HTTPS manzil olasiz; telefonda Chrome'da oching -> "Установить". (Netlify uchun `_redirects` va `_headers` tayyor.)

**Doimiy:** Firebase Hosting (1-2 bo'limlar), keyin o'z domeningiz.

**Faqat LAN'da sinash:** telefonda Chrome -> `chrome://flags/#unsafely-treat-insecure-origin-as-secure` -> manzilni (`http://10.x.x.x:4173`) qo'shing, Enabled, Relaunch. Keyin `npm run pwa` (SW faqat build'da ishlaydi, `npm run dev` da emas).

**Noutbuk:** Chrome yoki Edge'da o'rnatiladi. **Firefox (kompyuter) PWA o'rnatishni qo'llamaydi**, u faqat yorliq yaratadi.

**Haqiqiy APK (odamlar yuklab olsin):** sayt HTTPS'da turgach, https://www.pwabuilder.com ga manzilni kiriting -> Android paketini yuklab oling (TWA/APK). Brauzer paneli bo'lmaydi. Windows uchun ham paket beradi.
