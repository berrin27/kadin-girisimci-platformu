// ── Google ile Giriş ─────────────────────────────────────────────────────────
// Tarayıcıdaki "Google ile devam et" butonu bir ID token (JWT) üretir. Sunucu bu
// token'ı Google'ın açık anahtarlarıyla doğrular; imza, yayıncı, hedef (bizim
// client id'miz) ve süre kontrol edilmeden kimseye oturum açılmaz.

import { createRemoteJWKSet, jwtVerify } from 'jose';

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || null;
if (!GOOGLE_CLIENT_ID) console.warn('[auth] GOOGLE_CLIENT_ID tanımlı değil — Google ile giriş kapalı.');

// Anahtarlar önbelleğe alınır, Google anahtar değiştirdiğinde otomatik yenilenir.
const GOOGLE_KEYS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export async function verifyGoogleToken(credential) {
  const { payload } = await jwtVerify(credential, GOOGLE_KEYS, {
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience: GOOGLE_CLIENT_ID,
  });
  if (!payload.sub || !payload.email || payload.email_verified !== true) {
    throw new Error('google_email_not_verified');
  }
  return { sub: String(payload.sub), email: String(payload.email).toLowerCase() };
}
