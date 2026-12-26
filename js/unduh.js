// Unduh otomatis di belakang layar: semua gambar, lalu semua video, dimulai dari yang sedang ditonton
(() => {
  const bisa = location.protocol.startsWith('http') && 'serviceWorker' in navigator && 'caches' in window && self.SIMPAN;
  const { berkas, video, POTONGAN } = self.SIMPAN || { berkas: {}, video: {} };
  const punya = {};
  const pendengar = [];
  const diambil = new Set(); // potongan yang sedang diunduh
  const PEKERJA = 3; // potongan sekaligus; saat video ditonton cukup satu supaya videonya tidak tersendat
  const jumlah = (id) => Math.ceil(video[id].besar / POTONGAN);
  const total = Object.keys(video).reduce((n, id) => n + jumlah(id), 0);

  // keadaan: folder (dibuka dari flashdisk/laptop), daring (tidak bisa menyimpan), menyimpan, putus, penuh, siap
  Web.simpanan = { keadaan: bisa ? 'menyimpan' : 'folder', persen: 0 };
  Web.saatSimpanan = (f) => pendengar.push(f);
  Web.persenVideo = (id) => (punya[id] ? Math.floor((punya[id].size / jumlah(id)) * 100) : 0);

  const kabari = (keadaan) => {
    const ada = Object.values(punya).reduce((n, s) => n + s.size, 0);
    Web.simpanan = { keadaan, persen: Math.floor((ada / total) * 100) };
    pendengar.forEach((f) => f(Web.simpanan));
  };

  const perlu = (id, i) => !punya[id].has(i) && !diambil.has(`${id}/${i}`);

  // Potongan berikutnya: video yang sedang ditonton dari posisi sekarang, lalu urutan pelajaran
  const berikutnya = () => {
    const tonton = Web.sedangDitonton?.();
    const urutan = Web.PELAJARAN.filter((id) => video[id]);
    if (tonton && video[tonton.id]) {
      const n = jumlah(tonton.id);
      for (let i = Math.floor(tonton.bagian * n); i < n; i++) if (perlu(tonton.id, i)) return [tonton.id, i];
      const k = urutan.indexOf(tonton.id);
      urutan.push(...urutan.splice(0, k));
    }
    for (const id of urutan) for (let i = 0; i < jumlah(id); i++) if (perlu(id, i)) return [id, i];
    return null;
  };

  const tunggu = (ms) =>
    new Promise((r) => {
      const jam = setTimeout(r, ms);
      addEventListener(
        'online',
        () => {
          clearTimeout(jam);
          r();
        },
        { once: true },
      );
    });

  // Mengulang satu permintaan sampai berhasil; berhenti hanya kalau ruang papan penuh
  const sampaiDapat = async (alamat) => {
    for (let jeda = 2000; ; jeda = Math.min(jeda * 1.5, 15000)) {
      const r = await fetch(alamat, { headers: { 'x-simpan': '1' } }).catch(() => null);
      if (r && (r.ok || r.status === 507)) return r.status !== 507;
      kabari('putus');
      await tunggu(jeda);
    }
  };

  const bacaSimpanan = async () => {
    const peti = await caches.open('bentang-alam-video');
    for (const id of Object.keys(video)) punya[id] = new Set();
    for (const k of await peti.keys()) {
      const m = k.url.match(/simpanan\/([a-z0-9-]+)-([0-9a-f]+)\/(\d+)$/);
      if (m && video[m[1]] && video[m[1]].sidik === m[2]) punya[m[1]].add(Number(m[3]));
    }
  };

  // Kalau internet putus saat pemasangan pertama, dicoba lagi sampai berhasil
  const pasangPenjaga = async () => {
    for (;;) {
      const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => null);
      // Internet ada tetapi browsernya melarang simpanan: web tetap dipakai secara daring
      if (!r && (await fetch('sw.js', { cache: 'no-store' }).then((j) => j.ok, () => false))) throw new Error('simpanan dilarang');
      if (r?.active) {
        r.update().catch(() => {}); // cari versi baru; tanpa internet, versi tersimpan tetap dipakai
        return;
      }
      const calon = r?.installing || r?.waiting;
      const jadi =
        calon &&
        (await new Promise((selesai) => {
          const lihat = () => {
            if (calon.state === 'activated') selesai(true);
            if (calon.state === 'redundant') selesai(false);
          };
          calon.addEventListener('statechange', lihat);
          lihat();
        }));
      if (jadi) return;
      kabari('putus');
      await tunggu(8000);
    }
  };

  const pekerja = async (no) => {
    for (let p = berikutnya(); p; p = berikutnya()) {
      const [id, i] = p;
      const kunci = `${id}/${i}`;
      diambil.add(kunci);
      const tersimpan = await sampaiDapat(`simpanan/ambil/${kunci}`);
      diambil.delete(kunci);
      if (!tersimpan) return 'penuh';
      punya[id].add(i);
      kabari('menyimpan');
      while (no > 0 && Web.sedangDitonton()) await tunggu(2000);
    }
    return 'habis';
  };

  const jalankan = async () => {
    kabari('menyimpan');
    await pasangPenjaga();
    if (!navigator.serviceWorker.controller) {
      await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    }
    navigator.storage?.persist?.().catch(() => {});
    await bacaSimpanan();
    kabari('menyimpan');
    for (const nama of Object.keys(berkas)) await sampaiDapat(nama);
    const hasil = await Promise.all(Array.from({ length: PEKERJA }, (_, no) => pekerja(no)));
    if (hasil.includes('penuh')) {
      kabari('penuh');
      return;
    }
    kabari('siap');
  };

  Web.mulaiUnduh = () => {
    if (!bisa) return;
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', () => Web.versiBaru());
    }
    jalankan().catch(() => {
      Web.simpanan = { keadaan: 'daring', persen: 0 };
      pendengar.forEach((f) => f(Web.simpanan));
    });
  };
})();
