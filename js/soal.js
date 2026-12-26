// Sepuluh soal: boleh mencoba lagi sampai benar, lalu alasannya muncul
(() => {
  const { el } = Web;
  let nomor = 1;
  let salah = 0;
  let sekaliBenar = new Set();
  let dijawab = new Set();

  const pertanyaan = (s, belum) =>
    `${belum ? '<strong class="belum">Belum tepat. Coba lagi, ya!</strong>' : s.cerita ? `${s.cerita}<br />` : ''}<span class="merah">${s.tanya}</span>`;

  const benar = (s, tombol) => {
    Web.bunyi('benar');
    dijawab.add(nomor);
    if (salah === 0) sekaliBenar.add(nomor);
    tombol.classList.add('betul');
    el('soal-pilihan')
      .querySelectorAll('.pilih')
      .forEach((b) => (b === tombol ? b.setAttribute('aria-disabled', 'true') : b.remove()));
    el('soal-kartu').innerHTML = `<strong>Benar!</strong><span class="alasan">${s.alasan}</span>`;
    const lanjut = nomor < Web.SOAL.length ? [`#soal-${nomor + 1}`, 'Soal berikutnya'] : ['#soal-hasil', 'Lihat hasilnya'];
    el('soal-pilihan').insertAdjacentHTML('beforeend', `<a class="utama" href="${lanjut[0]}">${lanjut[1]}</a>`);
  };

  const jawab = (e) => {
    const b = e.target.closest('.pilih');
    if (!b || b.classList.contains('betul')) return;
    const s = Web.SOAL[nomor - 1];
    if (Number(b.dataset.i) === s.benar) {
      benar(s, b);
      return;
    }
    salah++;
    Web.bunyi('belum');
    b.disabled = true;
    b.classList.add('geleng');
    el('soal-kartu').innerHTML = pertanyaan(s, true);
  };

  const hasil = () => {
    Web.latar(el('soal-latar'), 'soal');
    el('soal-nomor').textContent = 'Selesai';
    const semua = dijawab.size === Web.SOAL.length;
    el('soal-kartu').innerHTML = `<strong>${semua ? 'Hebat! Semua soal sudah dijawab.' : `Kamu sudah menjawab ${dijawab.size} dari ${Web.SOAL.length} soal.`}</strong>
      Langsung benar: <span class="merah">${sekaliBenar.size}</span> soal`;
    el('soal-pilihan').innerHTML = '<button class="utama" id="soal-ulang">Ulangi soal</button><a class="utama" href="#peta">Kembali ke peta</a>';
    el('soal-ulang').onclick = () => {
      sekaliBenar = new Set();
      dijawab = new Set();
      location.hash = 'soal-1';
    };
  };

  const buka = (isi) => {
    if (isi === 'hasil') {
      hasil();
      return;
    }
    nomor = Math.min(Web.SOAL.length, Math.max(1, Number.parseInt(isi, 10) || 1));
    salah = 0;
    const s = Web.SOAL[nomor - 1];
    Web.latar(el('soal-latar'), s.latar);
    el('soal-nomor').innerHTML = `Soal <span class="merah">${nomor}</span> dari ${Web.SOAL.length}`;
    el('soal-kartu').innerHTML = pertanyaan(s, false);
    el('soal-pilihan').innerHTML = s.pilihan
      .map((p, i) => `<button class="pilih" data-i="${i}"><span class="no">${'ABC'[i]}</span>${p}</button>`)
      .join('');
  };

  el('soal-pilihan').addEventListener('click', jawab);
  Web.daftarkan('soal', buka);
})();
