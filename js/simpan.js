// Bintang disimpan di komputer ini saja, tidak dikirim ke mana pun
(() => {
  const KUNCI = 'bentang-alam-bintang';
  let ingatan = [];
  try {
    ingatan = JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch {
    ingatan = [];
  }
  const tulis = () => {
    try {
      localStorage.setItem(KUNCI, JSON.stringify(ingatan));
    } catch {
      // browser melarang penyimpanan: bintang tetap ada sampai halaman ditutup
    }
  };

  Web.punyaBintang = (id) => ingatan.includes(id);
  Web.jumlahBintang = () => Web.TOPIK.filter((t) => Web.punyaBintang(t.id)).length;
  Web.beriBintang = (id) => {
    if (Web.punyaBintang(id)) return;
    ingatan.push(id);
    tulis();
  };
  Web.hapusBintang = () => {
    ingatan = [];
    tulis();
  };

  // Tempat terakhir di pelajaran penuh, supaya bisa dilanjutkan
  const TEMPAT = 'bentang-alam-pelajaran';
  Web.bacaTempat = () => {
    try {
      const t = JSON.parse(localStorage.getItem(TEMPAT));
      return t && Web.PELAJARAN.includes(t.id) ? t : null;
    } catch {
      return null;
    }
  };
  Web.tujuanPelajaran = () => {
    const t = Web.bacaTempat();
    return t ? `pelajaran-${t.id}@${t.detik}` : 'pelajaran-pembuka';
  };
  Web.tulisTempat = (t) => {
    try {
      if (t) localStorage.setItem(TEMPAT, JSON.stringify(t));
      else localStorage.removeItem(TEMPAT);
    } catch {
      // penyimpanan dilarang browser: pelajaran dimulai dari awal lagi
    }
  };
})();
