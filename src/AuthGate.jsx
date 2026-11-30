import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api, onUnauthorized } from './api';
import GirisEkrani from './components/GirisEkrani';

// Misafirken sihirbazda seçilen kriterleri profilin YALNIZCA boş alanlarına yazar;
// kayıttan sonra kullanıcı aynı aramayı baştan yapmak zorunda kalmaz.
async function kriterleriProfileAktar(k) {
  try {
    const { profile } = await api.profile.get();
    const yeni = { ...profile };
    const alanlar = { sektor: k.sektor, profilTipi: k.profil, asama: k.asama, medeniDurum: k.medeniDurum };
    let degisti = false;
    for (const [alan, deger] of Object.entries(alanlar)) {
      if (deger && !yeni[alan]) { yeni[alan] = deger; degisti = true; }
    }
    if (degisti) await api.profile.save(yeni);
  } catch { /* aktarım başarısız olsa da giriş tamamlanır */ }
}

// ── Oturum Kapısı ────────────────────────────────────────────────────────────
// Site misafirlere de açıktır. Kişisel veri gerektiren bir işlemde uygulama
// girisIste({ sebep, hedef, islem, kriterler }) çağırır; giriş penceresi açılır,
// giriş sonrası `bekleyen` (hedef sayfa / yarım kalan işlem) uygulamaya iletilir.
export default function AuthGate({ children }) {
  const [user, setUser] = useState(undefined); // undefined = kontrol ediliyor, null = misafir
  const [giris, setGiris] = useState(null);    // açık giriş penceresinin isteği
  const [bekleyen, setBekleyen] = useState(null);

  useEffect(() => {
    api.auth.me()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null));
    // Herhangi bir istekte oturum düşerse misafir moduna dön
    return onUnauthorized(() => setUser(null));
  }, []);

  const girisIste = useCallback((istek = {}) => setGiris(istek), []);
  const girisKapat = useCallback(() => setGiris(null), []);
  const bekleyenBitti = useCallback(() => setBekleyen(null), []);

  const girisTamam = async (yeniKullanici) => {
    const istek = giris || {};
    if (istek.kriterler) await kriterleriProfileAktar(istek.kriterler);
    setGiris(null);
    setBekleyen(istek.hedef || istek.islem ? { hedef: istek.hedef, islem: istek.islem } : null);
    setUser(yeniKullanici);
  };

  const logout = async () => {
    try { await api.auth.logout(); } catch { /* çıkış her durumda yerelde tamamlanır */ }
    setBekleyen(null);
    setUser(null);
  };

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-krem-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-bronz-700" />
      </div>
    );
  }

  return (
    <>
      {/* key: giriş/çıkış veya farklı kullanıcıda uygulama durumunu tamamen sıfırla */}
      <React.Fragment key={user?.id ?? 'misafir'}>
        {children({ user, logout, girisIste, bekleyen, bekleyenBitti })}
      </React.Fragment>
      {giris && (
        <GirisEkrani
          sebep={giris.sebep}
          ilkMod={giris.mod}
          onAuthenticated={girisTamam}
          onClose={girisKapat}
        />
      )}
    </>
  );
}
