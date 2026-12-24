// Бодит Supabase бэкенд дээр бүртгүүлэх → нэвтрэх → my_profile() шалгана (CI-д).
// Түр тест хэрэглэгч: ci-<run_id>@example.com. Өөр юу ч устгахгүй, өөрчлөхгүй.
import { readFileSync } from 'node:fs';

import { createClient } from '@supabase/supabase-js';

const envTs = readFileSync(new URL('../src/config/env.ts', import.meta.url), 'utf8');
const url = envTs.match(/DEFAULT_SUPABASE_URL = '([^']+)'/)?.[1];
const key = envTs.match(/DEFAULT_SUPABASE_PUBLISHABLE_KEY = '([^']+)'/)?.[1];
if (!url || !key) throw new Error('Supabase тохиргоо env.ts-оос олдсонгүй');

const runId = process.env.GITHUB_RUN_ID ?? String(Date.now());
const email = `ci-${runId}@example.com`;
const password = `Ci-${runId}-Zamdaa9`;
const supabase = createClient(url, key, { auth: { persistSession: false } });

const results = [];
const step = (name, ok, detail) => {
  const line = `${ok ? 'OK  ' : 'FAIL'} ${name}: ${detail}`;
  console.log(line);
  results.push({ name, ok, detail });
  console.log(
    `::${ok ? 'notice' : 'error'} title=Backend ${name}::${String(detail).replace(/\n/g, ' ').slice(0, 900)}`,
  );
};
const errText = (e) =>
  JSON.stringify({ message: e.message, code: e.code, status: e.status, name: e.name });

// 0006 шалгалт: функц байгаа эсэх (PGRST202 = байхгүй). Юу ч үүсгэхгүй.
const ZERO = '00000000-0000-0000-0000-000000000000';
for (const [fn, args] of [
  ['trip_bookings', { p_trip_id: ZERO }],
  ['mark_cash_not_received', { p_payment_id: ZERO }],
]) {
  const r = await supabase.rpc(fn, args);
  const missing = r.error?.code === 'PGRST202';
  step(`0006 ${fn}`, !missing, r.error ? errText(r.error) : 'дуудагдсан');
}

const up = await supabase.auth.signUp({
  email,
  password,
  options: { data: { full_name: 'CI тест' } },
});
if (up.error) step('signUp', false, errText(up.error));
else step('signUp', true, `user=${up.data.user?.id} session=${Boolean(up.data.session)}`);

const signOut = await supabase.auth.signOut();
if (signOut.error) console.log('signOut:', errText(signOut.error));

const inRes = await supabase.auth.signInWithPassword({ email, password });
if (inRes.error) step('signIn', false, errText(inRes.error));
else step('signIn', true, `user=${inRes.data.user.id}`);

const bad = await supabase.auth.signInWithPassword({ email, password: 'wrong-password-123' });
step(
  'signIn(wrong password)',
  Boolean(bad.error),
  bad.error ? errText(bad.error) : 'алдаа гараагүй!',
);

if (!inRes.error) {
  const upd = await supabase.rpc('update_my_profile', {
    p_full_name: 'CI тест',
    p_phone: '99112233',
    p_role: 'passenger',
    p_avatar_url: null,
  });
  step('update_my_profile', !upd.error, upd.error ? errText(upd.error) : JSON.stringify(upd.data));

  const me = await supabase.rpc('my_profile');
  step(
    'my_profile',
    !me.error && Boolean(me.data?.id),
    me.error ? errText(me.error) : JSON.stringify(me.data),
  );

  const search = await supabase.rpc('search_trips', {
    p_pickup_lat: 47.915,
    p_pickup_lng: 106.905,
    p_dropoff_lat: 47.918,
    p_dropoff_lng: 106.918,
    p_seats: 1,
  });
  step(
    'search_trips',
    !search.error,
    search.error ? errText(search.error) : `${search.data.length} мөр`,
  );
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} амжилттай`);
process.exit(failed.length ? 1 : 0);
