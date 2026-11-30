// ── /api/auth — kayıt, giriş, çıkış, oturum bilgisi ─────────────────────────

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from '../db.js';
import {
  hashPassword, verifyPassword, setSessionCookie, clearSessionCookie, sessionUserId, publicUser,
} from '../auth.js';
import { GOOGLE_CLIENT_ID, verifyGoogleToken } from '../google.js';
import { email, str, ValidationError } from '../validate.js';

const router = Router();

// Kaba kuvvet denemelerine karşı: IP başına 15 dakikada 20 deneme.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Çok fazla deneme yaptınız. Lütfen 15 dakika sonra tekrar deneyin.' },
});

const MIN_PASSWORD = 8;

router.post('/register', authLimiter, async (req, res) => {
  const mail = email(req.body?.email);
  const password = str(req.body?.password, { max: 200, required: true, field: 'Şifre' });
  if (password.length < MIN_PASSWORD) {
    throw new ValidationError(`Şifre en az ${MIN_PASSWORD} karakter olmalıdır.`);
  }

  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(mail);
  if (exists) return res.status(409).json({ error: 'Bu e-posta ile zaten bir hesap var.' });

  const hash = await hashPassword(password);
  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
    .run(mail, hash);
  const userId = Number(lastInsertRowid);
  db.prepare('INSERT INTO profiles (user_id) VALUES (?)').run(userId);

  setSessionCookie(res, userId);
  res.status(201).json({ user: publicUser(userId) });
});

router.post('/login', authLimiter, async (req, res) => {
  const mail = email(req.body?.email);
  const password = str(req.body?.password, { max: 200, required: true, field: 'Şifre' });

  const user = db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?').get(mail);
  // Kullanıcı yoksa da aynı mesaj — hangi e-postaların kayıtlı olduğu sızmasın.
  if (user && !user.password_hash) {
    // Kayıt uç noktası e-postanın varlığını zaten söylediği için bu bilgi yeni bir sızıntı değil.
    return res.status(401).json({ error: 'Bu hesap Google ile açılmış. "Google ile devam et" butonunu kullan.' });
  }
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: 'E-posta veya şifre hatalı.' });
  }

  setSessionCookie(res, user.id);
  res.json({ user: publicUser(user.id) });
});

// Arayüzün Google butonunu gösterip göstermeyeceğini belirler.
router.get('/config', (req, res) => {
  res.json({ googleClientId: GOOGLE_CLIENT_ID });
});

// Google ID token ile giriş/kayıt. Aynı e-postayla şifreli hesap varsa ona bağlanır
// (Google e-postanın sahibini doğrulamış olur).
router.post('/google', authLimiter, async (req, res) => {
  if (!GOOGLE_CLIENT_ID) return res.status(503).json({ error: 'Google ile giriş şu an kullanılamıyor.' });
  const credential = str(req.body?.credential, { max: 4096, required: true, field: 'Google kimliği' });

  let google;
  try {
    google = await verifyGoogleToken(credential);
  } catch (err) {
    console.warn(`[auth] Google token reddedildi (${String(err.code || err.message).slice(0, 80)})`);
    return res.status(401).json({ error: 'Google ile giriş doğrulanamadı, lütfen tekrar dene.' });
  }

  let user = db.prepare('SELECT id FROM users WHERE google_sub = ?').get(google.sub);
  let created = false;
  if (!user) {
    user = db.prepare('SELECT id, google_sub FROM users WHERE email = ?').get(google.email);
    if (user?.google_sub) {
      // E-posta başka bir Google hesabına bağlı (Google hesabının e-postası değişmiş olabilir)
      return res.status(409).json({ error: 'Bu e-posta başka bir Google hesabına bağlı.' });
    }
    if (user) {
      db.prepare('UPDATE users SET google_sub = ? WHERE id = ?').run(google.sub, user.id);
    } else {
      const { lastInsertRowid } = db
        .prepare("INSERT INTO users (email, password_hash, google_sub) VALUES (?, '', ?)")
        .run(google.email, google.sub);
      user = { id: Number(lastInsertRowid) };
      db.prepare('INSERT INTO profiles (user_id) VALUES (?)').run(user.id);
      created = true;
    }
  }

  setSessionCookie(res, user.id);
  res.status(created ? 201 : 200).json({ user: publicUser(user.id) });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

// Misafir ziyaretçide de 200 döner: { user: null }
router.get('/me', (req, res) => {
  const id = sessionUserId(req, res);
  res.json({ user: typeof id === 'number' ? publicUser(id) : null });
});

export default router;
