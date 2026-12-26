// Penjaga simpanan: membuat web dan videonya tetap jalan tanpa internet.
// Video disimpan per potongan kecil, jadi kalau internet putus cukup melanjutkan potongan yang kurang.
importScripts('js/daftar-simpan.js');

const { berkas, video, POTONGAN } = self.SIMPAN;
const RUMAH = 'bentang-alam-rumah';
const VIDEO = 'bentang-alam-video';
const AKAR = new URL('./', self.location).pathname;
const sedangJalan = new Map();

const alamatRumah = (nama) => `${nama}?v=${berkas[nama].sidik}`;
const alamatPotongan = (id, i) => `simpanan/${id}-${video[id].sidik}/${i}`;
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// Sesaat setelah web diperbarui, server bisa masih mengirim berkas lama; yang seperti itu tidak disimpan
const cocok = async (nama, r) => {
  const sidik = await crypto.subtle.digest('SHA-256', await r.arrayBuffer());
  const heksa = [...new Uint8Array(sidik)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return heksa.startsWith(berkas[nama].sidik);
};

const ambilRumah = async (nama, wajibTersimpan = false) => {
  const peti = await caches.open(RUMAH);
  const ada = await peti.match(alamatRumah(nama));
  if (ada) return ada;
  const r = await fetch(alamatRumah(nama), { cache: 'no-cache' });
  const baru = r.ok && (nama === 'js/daftar-simpan.js' || (await cocok(nama, r.clone())));
  if (baru) await peti.put(alamatRumah(nama), r.clone()).catch(() => {});
  else if (wajibTersimpan) return new Response(null, { status: 503 });
  return r;
};

const unduhPotongan = async (id, i) => {
  const peti = await caches.open(VIDEO);
  const ada = await peti.match(alamatPotongan(id, i));
  if (ada) return { isi: await ada.arrayBuffer(), tersimpan: true };
  const a = i * POTONGAN;
  const b = Math.min(video[id].besar, a + POTONGAN) - 1;
  const r = await fetch(`video/${id}.mp4?v=${video[id].sidik}`, { headers: { Range: `bytes=${a}-${b}` }, cache: 'no-store' });
  const total = r.headers.get('content-range')?.split('/')[1];
  if (!r.ok || (total && Number(total) !== video[id].besar)) throw new Error(`video ${id}: ${r.status}`);
  let isi = await r.arrayBuffer();
  if (r.status === 200) isi = isi.slice(a, b + 1);
  if (isi.byteLength !== b - a + 1) throw new Error(`video ${id}: potongan ${i} tidak utuh`);
  const tersimpan = await peti.put(alamatPotongan(id, i), new Response(isi)).then(
    () => true,
    () => false,
  );
  return { isi, tersimpan };
};

// Pemutar dan unduhan otomatis bisa meminta potongan yang sama; cukup diunduh sekali
const potongan = (id, i) => {
  const kunci = `${id}/${i}`;
  if (!sedangJalan.has(kunci)) {
    sedangJalan.set(
      kunci,
      unduhPotongan(id, i).finally(() => sedangJalan.delete(kunci)),
    );
  }
  return sedangJalan.get(kunci);
};

// Pemutar video selalu meminta sebagian; dijawab satu potongan, lalu pemutar meminta sambungannya sendiri
const jawabVideo = async (id, a) => {
  const { besar } = video[id];
  if (a >= besar) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${besar}` } });
  const i = Math.floor(a / POTONGAN);
  for (let coba = 1; ; coba++) {
    try {
      const { isi } = await potongan(id, i);
      return new Response(isi.slice(a - i * POTONGAN), {
        status: 206,
        headers: {
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
          'Content-Length': String(i * POTONGAN + isi.byteLength - a),
          'Content-Range': `bytes ${a}-${i * POTONGAN + isi.byteLength - 1}/${besar}`,
        },
      });
    } catch (salah) {
      if (coba === 120) throw salah; // sekitar 4 menit; sesudahnya halaman mencoba lagi sendiri
      await tunggu(2000);
    }
  }
};

self.addEventListener('install', (e) => {
  self.skipWaiting();
  const inti = Object.keys(berkas).filter((n) => berkas[n].inti);
  e.waitUntil(
    Promise.all(
      inti.map(async (n) => {
        if (!(await ambilRumah(n, true)).ok) throw new Error(`gagal menyimpan ${n}`);
      }),
    ),
  );
});

self.addEventListener('activate', (e) => {
  const buangLama = async (peti, dipakai) => {
    const c = await caches.open(peti);
    for (const k of await c.keys()) if (!dipakai(k.url)) await c.delete(k);
  };
  const rumah = new Set(Object.keys(berkas).map((n) => new URL(alamatRumah(n), self.location).href));
  const seri = Object.keys(video).map((id) => `/simpanan/${id}-${video[id].sidik}/`);
  e.waitUntil(
    Promise.all([
      buangLama(RUMAH, (u) => rumah.has(u)),
      buangLama(VIDEO, (u) => seri.some((s) => u.includes(s))),
      self.clients.claim(),
    ]),
  );
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(AKAR)) return;
  const nama = decodeURIComponent(u.pathname.slice(AKAR.length)) || 'index.html';
  const minta = nama.match(/^simpanan\/ambil\/([a-z0-9-]+)\/(\d+)$/);
  const film = nama.match(/^video\/([a-z0-9-]+)\.mp4$/);
  if (minta && video[minta[1]]) {
    e.respondWith(
      potongan(minta[1], Number(minta[2])).then(
        (h) => new Response(null, { status: h.tersimpan ? 204 : 507 }),
        () => new Response(null, { status: 503 }),
      ),
    );
    return;
  }
  const awal = /^bytes=(\d+)-/.exec(e.request.headers.get('range') || '');
  if (film && video[film[1]] && awal) e.respondWith(jawabVideo(film[1], Number(awal[1])));
  else if (berkas[nama]) e.respondWith(ambilRumah(nama, e.request.headers.has('x-simpan')));
});
