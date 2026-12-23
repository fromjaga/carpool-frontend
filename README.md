# Карпул — мобайл/таблет клиент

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
cp .env.example .env      # утгуудаа бөглөнө (заавал биш)
npm start                 # QR кодыг Expo Go-гоор уншуулна
```

`.env`-д `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` байхгүй эсвэл `EXPO_PUBLIC_USE_MOCK_API=true` бол апп хуурамч (mock) өгөгдлөөр ажиллана —
бэкендгүйгээр бүх дэлгэцийг үзэж болно. Нэвтрэхэд дурын 8+ оронтой дугаар, дурын код хийнэ.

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

## Хавтасны бүтэц

```
src/
  app/                  # Дэлгэцүүд (Expo Router)
    (auth)/login.tsx    # Нэвтрэх: утас + SMS код
    (tabs)/passenger    # Зорчигч: очих газар хайх
    (tabs)/driver       # Жолооч: маршрут бүртгэх
    (tabs)/trips        # Аялал
    trip/[id].tsx       # Аяллын дэлгэрэнгүй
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

- UI түр зуурынх — эцсийн дизайныг Дизайнер өгнө.
- API замууд (`src/api/endpoints.ts`) түр; бэкенд баталмагц тааруулна.
- Нууц түлхүүр репод бүү оруул. `.env` git-д орохгүй.
