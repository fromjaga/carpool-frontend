// Supabase / сүлжээний алдааг хэрэглэгчид монголоор харуулна. Англи текстийг хэзээ ч шууд харуулахгүй.

type ErrorLike =
  { message?: string; code?: string; status?: number; name?: string } | null | undefined;

const CYRILLIC = /[А-Яа-яЁёӨөҮү]/;

const RULES: {
  test: (e: { message: string; code: string; status?: number }) => boolean;
  text: string;
}[] = [
  {
    test: (e) => e.code === 'invalid_credentials' || /invalid login credentials/i.test(e.message),
    text: 'Имэйл эсвэл нууц үг буруу байна. Бүртгэлгүй бол "Шинээр бүртгүүлэх"-ийг дарна уу.',
  },
  {
    test: (e) =>
      ['user_already_exists', 'email_exists'].includes(e.code) ||
      /already (registered|exists)/i.test(e.message),
    text: 'Энэ имэйлээр бүртгэл аль хэдийн байна. Нэвтэрнэ үү, эсвэл нууц үгээ сэргээнэ үү.',
  },
  {
    test: (e) =>
      e.code === 'weak_password' ||
      /password should|weak password|password is too/i.test(e.message),
    text: 'Нууц үг хэт сул байна. Дор хаяж 8 тэмдэгт, үсэг ба тоо холиод оруулна уу.',
  },
  {
    test: (e) => e.code === 'email_not_confirmed' || /email not confirmed/i.test(e.message),
    text: 'Имэйл хаягаа баталгаажуулаагүй байна. Имэйлээ шалгана уу.',
  },
  {
    test: (e) =>
      ['email_address_invalid', 'validation_failed'].includes(e.code) ||
      /unable to validate email|invalid format|email address .* is invalid/i.test(e.message),
    text: 'Имэйл хаяг буруу байна.',
  },
  {
    test: (e) =>
      ['signup_disabled', 'email_provider_disabled'].includes(e.code) ||
      /signups? not allowed|disabled/i.test(e.message),
    text: 'Одоогоор шинээр бүртгүүлэх боломжгүй байна. Дараа дахин оролдоно уу.',
  },
  {
    test: (e) =>
      e.status === 429 ||
      /rate limit|too many requests|over_.*rate_limit/i.test(`${e.code} ${e.message}`),
    text: 'Хэт олон оролдлого хийлээ. Хэсэг хүлээгээд дахин оролдоно уу.',
  },
  {
    test: (e) => e.code === 'same_password' || /should be different from the old/i.test(e.message),
    text: 'Шинэ нууц үг хуучнаасаа өөр байх ёстой.',
  },
  {
    test: (e) =>
      ['session_not_found', 'refresh_token_not_found', 'bad_jwt'].includes(e.code) ||
      e.status === 401 ||
      /jwt expired|invalid jwt|not authenticated|auth session missing/i.test(e.message),
    text: 'Нэвтрэх хугацаа дууссан. Дахин нэвтэрнэ үү.',
  },
  {
    test: (e) =>
      e.code === '42501' ||
      e.status === 403 ||
      /permission denied|row-level security/i.test(e.message),
    text: 'Энэ үйлдлийг хийх эрх алга.',
  },
  {
    test: (e) =>
      /failed to fetch|network request failed|network error|load failed|timeout|aborted/i.test(
        e.message,
      ),
    text: 'Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.',
  },
];

export function errorMessage(
  error: unknown,
  fallback = 'Алдаа гарлаа. Дахин оролдоно уу.',
): string {
  if (!error) return fallback;
  const e = error as ErrorLike;
  const message = String(e?.message ?? error ?? '');
  const normalized = { message, code: String(e?.code ?? ''), status: e?.status };

  // Бэкенд (Postgres функц) болон манай код монгол мессеж өгдөг — тэдгээрийг шууд харуулна.
  if (CYRILLIC.test(message)) return message;
  return RULES.find((r) => r.test(normalized))?.text ?? fallback;
}
