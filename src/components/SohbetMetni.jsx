// FortunoAI cevaplarındaki basit Markdown'ı (kalın, italik, liste, başlık, bağlantı)
// React öğelerine çevirir. HTML olarak enjekte edilmez; metin her zaman metin kalır.

const INLINE = /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\[[^\]\n]+?\]\(https?:\/\/[^\s)]+\)|\*[^*\s][^*\n]*?\*)/g;

function satirIci(metin, anahtar) {
  return metin.split(INLINE).map((parca, i) => {
    const k = `${anahtar}-${i}`;
    if (!parca) return null;
    if ((parca.startsWith('**') && parca.endsWith('**')) || (parca.startsWith('__') && parca.endsWith('__'))) {
      return <strong key={k} className="font-bold">{parca.slice(2, -2)}</strong>;
    }
    if (parca.startsWith('`') && parca.endsWith('`')) {
      return <code key={k} className="px-1 rounded bg-slate-500/15">{parca.slice(1, -1)}</code>;
    }
    const link = parca.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) {
      return <a key={k} href={link[2]} target="_blank" rel="noopener noreferrer" className="underline font-semibold">{link[1]}</a>;
    }
    if (parca.length > 2 && parca.startsWith('*') && parca.endsWith('*')) {
      return <em key={k}>{parca.slice(1, -1)}</em>;
    }
    return parca;
  });
}

const MADDE = /^\s*[-*•]\s+(.*)$/;
const NUMARA = /^\s*(\d+)[.)]\s+(.*)$/;
const BASLIK = /^\s*#{1,6}\s+(.*)$/;

export default function SohbetMetni({ text }) {
  const bloklar = [];
  let liste = null;
  const listeyiKapat = () => { if (liste) { bloklar.push(liste); liste = null; } };

  text.split('\n').forEach((satir, i) => {
    const madde = satir.match(MADDE);
    const numara = !madde && satir.match(NUMARA);
    if (madde || numara) {
      const tur = madde ? 'ul' : 'ol';
      if (!liste || liste.tur !== tur) {
        listeyiKapat();
        liste = { tur, baslangic: numara ? Number(numara[1]) : 1, maddeler: [] };
      }
      liste.maddeler.push(satirIci(madde ? madde[1] : numara[2], `m${i}`));
      return;
    }
    listeyiKapat();
    if (!satir.trim()) return;
    const baslik = satir.match(BASLIK);
    bloklar.push(baslik
      ? { tur: 'baslik', icerik: satirIci(baslik[1], `b${i}`) }
      : { tur: 'p', icerik: satirIci(satir, `p${i}`) });
  });
  listeyiKapat();

  return (
    <div className="space-y-1.5">
      {bloklar.map((b, i) => {
        if (b.tur === 'ul') {
          return <ul key={i} className="list-disc pl-4 space-y-0.5">{b.maddeler.map((m, j) => <li key={j}>{m}</li>)}</ul>;
        }
        if (b.tur === 'ol') {
          return <ol key={i} start={b.baslangic} className="list-decimal pl-4 space-y-0.5">{b.maddeler.map((m, j) => <li key={j}>{m}</li>)}</ol>;
        }
        if (b.tur === 'baslik') return <p key={i} className="font-bold">{b.icerik}</p>;
        return <p key={i}>{b.icerik}</p>;
      })}
    </div>
  );
}
