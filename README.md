# Замдаа — мобайл/таблет клиент

Гэр ↔ ажлын замаараа явдаг жолооч замдаа зорчигч тогтмол үнээр авдаг хамтын унааны аппын фронтенд.
Бэкенд (Supabase, тааруулалт, төлбөр) тусдаа репод хийгдэнэ.

## Стек

- Expo SDK 58 + Expo Router (файлд суурилсан навигаци), TypeScript
- react-native-maps (Google Maps), expo-location
- Zustand (төлөв), TanStack Query (API өгөгдөл)
- i18next — монгол (үндсэн), англи
- ESLint + Prettier

## Ажиллуулах

Шаардлага: Node 20+, утсандаа **Expo Go** апп эсвэл Android/iOS эмулятор.

```bash
npm install
npm start                 # QR кодыг Expo Go-гоор уншуулна
```

Апп анхнаасаа бэкендийн Supabase төсөлд холбогдоно (`src/config/env.ts`). `.env` заавал биш.
Бэкендгүйгээр үзэх бол `.env`-д `EXPO_PUBLIC_USE_MOCK_API=true` тавина — тэгвэл дурын и-мэйл, 8+ тэмдэгттэй нууц үгээр нэвтэрнэ.

Google Maps түлхүүр (`GOOGLE_MAPS_*`) зөвхөн native build (`npx expo run:android`, EAS Build)-д хэрэгтэй.
Expo Go дээр түлхүүргүй ажиллана.

## Командууд

| Команд              | Юу хийх                |
| ------------------- | ---------------------- |
| `npm start`         | Хөгжүүлэлтийн сервер   |
| `npm run android`   | Android дээр нээх      |
| `npm run ios`       | iOS дээр нээх (macOS)  |
| `npm run typecheck` | TypeScript шалгалт     |
| `npm run lint`      | ESLint                 |
| `npm run format`    | Prettier-ээр форматлах |

## Вэб хувилбар

```bash
npm run build:web   # dist/ — дурын static host-ын дэд хавтаснаас нээгдэнэ
```

Вэб build mock өгөгдлөөр ажиллана (artifact зэрэг sandbox орчинд Supabase-д хандах боломжгүй). Газрын зургийн оронд энгийн самбар харагдана. Үндсэн хэл монгол; профайлаас англи руу шилжүүлнэ.

## Хавтасны бүтэц

```
src/
  app/                  # Дэлгэцүүд (Expo Router)
    (auth)/login.tsx    # Нэвтрэх, бүртгүүлэх, нууц үг сэргээх (и-мэйл + нууц үг)
    (auth)/reset-password.tsx # Сэргээх и-мэйлийн холбоосоор шинэ нууц үг
    (tabs)/passenger    # Зорчигч: очих газар хайх
    (tabs)/driver       # Жолооч: маршрут бүртгэх
    (tabs)/trips        # Аялал
    trip/[id].tsx       # Захиалгын дэлгэрэнгүй
    vehicles.tsx        # Машин бүртгэх
    profile.tsx         # Профайл: нэр, утас, үүрэг (бүртгүүлсний дараа нээгдэнэ)
  api/                  # fetch клиент, төрлүүд, endpoint-ууд, mock, React Query хукууд
  components/           # Газрын зураг, түр UI
  config/env.ts         # Орчны хувьсагч
  hooks/                # Байршил, таблет эсэх
  i18n/                 # Орчуулга (mn, en)
  store/                # Zustand store
  theme/                # Түр өнгө, зай
```

Таблет (өргөн ≥ 768px) дээр газрын зураг, самбар зэрэгцэж харагдана; утсан дээр дээш доош.

## Тэмдэглэл

- Нууц үг сэргээх холбоос `carpool://reset-password` руу буцна — Supabase Auth-ийн Redirect URLs-д нэмэх хэрэгтэй.
- Төлбөр: захиалахдаа QPay эсвэл бэлэн сонгоно (`request_booking`). Захиалга зөвшөөрөгдсөний дараа зорчигч төлнө: бэлнийг жолооч `confirm_cash_payment`-аар баталгаажуулна, QPay нь `create_qpay_invoice` → `check_qpay_payment` (5 сек тутам шалгана). Бэкенд QPay mock горимд байхад "Туршилтаар төлөх" товч гарна.

- UI түр зуурынх — эцсийн дизайныг Дизайнер өгнө.
- API замууд (`src/api/endpoints.ts`) түр; бэкенд баталмагц тааруулна.
- Нууц түлхүүр репод бүү оруул. `.env` git-д орохгүй.
