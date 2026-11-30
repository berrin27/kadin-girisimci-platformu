import React from 'react';
import { FileText } from 'lucide-react';

// Gizlilik politikası metni. Herkese açık /gizlilik sayfasında ve hesap
// içindeki "Verilerim & Gizlilik" bölümünde aynı metin gösterilir.
// (Google OAuth yayın onayı bu sayfanın herkese açık adresini ister.)
export default function GizlilikPolitikasi({ dark, card }) {
  const text = dark ? 'text-slate-100' : 'text-slate-900';
  const sub = dark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div id="gizlilik-politikasi" className={`${card} border rounded-2xl shadow-lg p-6 scroll-mt-24`}>
      <h3 className={`text-lg font-black mb-4 flex items-center gap-2 ${text}`}>
        <FileText className={`w-5 h-5 ${text}`} /> Gizlilik Politikası
      </h3>
      <div className={`space-y-3 text-xs leading-relaxed ${sub}`}>
        <p><strong className={text}>1. Toplanan Veriler:</strong> E-posta adresi; profilinize kendi girdiğiniz ad, soyad, yaş, telefon numarası, şehir, sektör bilgisi, girişim aşaması ve medeni durum bilgileri; takip ettiğiniz programlar, iş planı taslaklarınız ve eklediğiniz etkinlikler.</p>
        <p><strong className={text}>2. Google ile Giriş:</strong> "Google ile devam et" seçeneğini kullanırsanız Google'dan yalnızca e-posta adresiniz ve Google hesabınıza ait değişmez kimlik numarası alınır. Google şifrenize, kişilerinize veya diğer Google verilerinize erişmeyiz.</p>
        <p><strong className={text}>3. Veri İşleme Amacı:</strong> Kullanıcılara uygun destek programlarını eşleştirmek, başvuru süreçlerini takip etmeyi kolaylaştırmak ve hesabınıza güvenli giriş sağlamak.</p>
        <p><strong className={text}>4. Veri Saklama:</strong> Veriler, kullanıcı hesabına bağlı olarak platformun sunucusundaki veritabanında saklanır. Şifreler geri döndürülemez biçimde hash'lenir. Hesap silinene kadar saklanır.</p>
        <p><strong className={text}>5. Üçüncü Taraflar:</strong> Verileriniz satılmaz veya pazarlama amacıyla paylaşılmaz. FortunoAI sohbetine yazılan mesajlar, yanıt üretimi için Google Gemini servisine iletilir; sohbet geçmişi her yeni girişte silinir. Canlı haber akışı için yalnızca kamuya açık RSS beslemeleri okunur.</p>
        <p><strong className={text}>6. Çerezler:</strong> Yalnızca oturumu sürdürmek için zorunlu bir oturum çerezi kullanılır. Reklam veya takip çerezi kullanılmaz. Tema tercihi tarayıcınızda saklanır.</p>
        <p><strong className={text}>7. Veri Silme:</strong> Kullanıcı istediği zaman "Verilerim &amp; Gizlilik" sayfasındaki "Hesabımı ve Tüm Verilerimi Sil" butonu ile hesabını ve tüm verilerini kalıcı olarak silebilir.</p>
        <p><strong className={text}>8. Veri Taşınabilirliği:</strong> KVKK madde 11 kapsamında verilerinizi JSON formatında indirme hakkınız bulunmaktadır.</p>
        <p><strong className={text}>9. İletişim:</strong> Veri güvenliği ile ilgili sorularınız için platform yönetimiyle iletişime geçebilirsiniz.</p>
      </div>
    </div>
  );
}
