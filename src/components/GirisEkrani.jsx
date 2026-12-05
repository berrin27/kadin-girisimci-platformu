import React, { useEffect, useRef, useState } from 'react';
import { Mail, Lock, Loader2, AlertTriangle, Eye, EyeOff, X } from 'lucide-react';
import FortunoLogo from './FortunoLogo';
import { api } from '../api';

// Google Identity Services betiği bir kez yüklenir
let gisYukleniyor = null;
function gisYukle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  gisYukleniyor ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = resolve;
    s.onerror = () => { gisYukleniyor = null; reject(new Error('gis_yuklenemedi')); };
    document.head.appendChild(s);
  });
  return gisYukleniyor;
}

// "Google ile devam et" butonu. Sunucuda GOOGLE_CLIENT_ID yoksa hiç görünmez.
function GoogleButonu({ onCredential }) {
  const kutu = useRef(null);
  const geriCagri = useRef(onCredential);
  geriCagri.current = onCredential;
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    let iptal = false;
    api.auth.config()
      .then(async ({ googleClientId }) => {
        if (!googleClientId) return;
        await gisYukle();
        if (iptal || !kutu.current) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: ({ credential }) => geriCagri.current(credential),
          ux_mode: 'popup',
        });
        window.google.accounts.id.renderButton(kutu.current, {
          theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'tr',
          width: Math.min(kutu.current.offsetWidth || 320, 400),
        });
        setHazir(true);
      })
      .catch(() => {});
    return () => { iptal = true; };
  }, []);

  return (
    <div className={hazir ? 'mb-5' : ''}>
      <div ref={kutu} className="flex justify-center min-h-0" />
      {hazir && (
        <div className="mt-5 flex items-center gap-3 text-xs font-semibold text-slate-400">
          <span className="h-px flex-1 bg-krem-200" /> veya e-posta ile <span className="h-px flex-1 bg-krem-200" />
        </div>
      )}
    </div>
  );
}

// ── Giriş / Kayıt Penceresi ──────────────────────────────────────────────────
// sebep: pencerenin neden açıldığını anlatan kısa cümle (ör. "Favorilere eklemek için")
// ilkMod: 'kayit' (varsayılan; misafir çoğunlukla yeni kullanıcıdır) veya 'giris'
export default function GirisEkrani({ sebep, ilkMod = 'kayit', onAuthenticated, onClose }) {
  const [mode, setMode] = useState(ilkMod); // giris | kayit
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isKayit = mode === 'kayit';

  const switchMode = () => {
    setMode(isKayit ? 'giris' : 'kayit');
    setError('');
    setPassword('');
    setPassword2('');
  };

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const googleIleGiris = async (credential) => {
    setError('');
    setLoading(true);
    try {
      const { user } = await api.auth.google(credential);
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isKayit && password !== password2) {
      setError('Şifreler eşleşmiyor.');
      return;
    }
    setLoading(true);
    try {
      const { user } = isKayit
        ? await api.auth.register(email, password)
        : await api.auth.login(email, password);
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const input = 'w-full rounded-xl border border-krem-200 bg-krem-100 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-bronz-200';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-950/60 px-4 py-8 font-sans backdrop-blur-sm sm:items-center"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose?.(); }}
      role="dialog" aria-modal="true" aria-labelledby="giris-baslik"
    >
      <div className="w-full max-w-md">
        <div className="relative rounded-3xl border border-krem-200 bg-white p-7 shadow-[0_10px_30px_rgba(87,59,35,0.12)] sm:p-8">
          <button
            type="button" onClick={onClose} aria-label="Kapat" id="giris-kapat-btn"
            className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="mb-5 flex items-center gap-3">
            <FortunoLogo size={40} />
            <div>
              <div className="text-sm font-black uppercase tracking-[0.18em] text-bronz-700">Fortuno</div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.28em] text-slate-500">Women Tech AI</div>
            </div>
          </div>
          <h1 id="giris-baslik" className="text-2xl font-black text-slate-900 mb-1">
            {isKayit ? 'Ücretsiz Hesap Oluştur' : 'Tekrar Hoş Geldin 💜'}
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            {sebep
              ? `${sebep} ${isKayit ? 'ücretsiz hesap oluştur' : 'giriş yap'}.`
              : isKayit
                ? 'Profilin, başvuruların ve takip panon güvenle saklansın.'
                : 'Hibe yolculuğuna kaldığın yerden devam et.'}
          </p>

          <GoogleButonu onCredential={googleIleGiris} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-bold text-slate-900">E-posta</span>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email" required autoComplete="email" value={email}
                  onChange={e => setEmail(e.target.value)} placeholder="ornek@mail.com" className={input}
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-900">Şifre</span>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'} required minLength={isKayit ? 8 : undefined}
                  autoComplete={isKayit ? 'new-password' : 'current-password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={isKayit ? 'En az 8 karakter' : '••••••••'} className={`${input} pr-10`}
                />
                <button
                  type="button" onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {isKayit && (
              <label className="block">
                <span className="text-xs font-bold text-slate-900">Şifre (tekrar)</span>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'} required autoComplete="new-password"
                    value={password2} onChange={e => setPassword2(e.target.value)}
                    placeholder="Şifreni tekrar gir" className={input}
                  />
                </div>
              </label>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
                <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-bronz-600 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-90 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isKayit ? 'Kayıt Ol' : 'Giriş Yap'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {isKayit ? 'Zaten hesabın var mı?' : 'Hesabın yok mu?'}{' '}
            <button type="button" onClick={switchMode} className="font-bold text-defne-800 hover:underline">
              {isKayit ? 'Giriş yap' : 'Hemen kayıt ol'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
