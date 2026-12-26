// Halaman peta: nama di atas petak, bintang, dan kamera yang mendekat ke petak yang diklik
(() => {
  const { el } = Web;
  const BINTANG =
    '<svg width="28" height="28" viewBox="0 0 24 24" fill="#ffd866"><path d="M12 1.6l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2L12 18.1l-6.4 3.4 1.2-7.2L1.6 9.2l7.2-1z"/></svg>';

  Web.labelTopik = (t, i, tambahan = '') => {
    const tamat = Web.punyaBintang(t.id);
    const kelas = ['topik', t.video ? '' : 'nanti', tamat ? 'tamat' : '', tambahan].join(' ');
    const ket = tamat ? ', sudah ditonton' : t.video ? '' : ', video segera hadir';
    return `class="${kelas}" aria-label="${t.nama}${ket}"><span class="no">${tamat ? BINTANG : i + 1}</span>${t.nama}`;
  };

  const mendekat = (t) => {
    const [x, y] = t.area;
    const latar = el('peta-latar');
    Web.bunyi('lipat');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      location.hash = `petak-${t.id}`;
      return;
    }
    latar.style.transformOrigin = `${x}px ${y}px`;
    latar.style.transform = `translate(${(700 - x) * 0.6}px, ${(560 - y) * 0.6}px) scale(2.5)`;
    el('peta').classList.add('mendekat');
    setTimeout(() => (location.hash = `petak-${t.id}`), 620);
  };

  const buka = () => {
    el('peta').classList.remove('mendekat');
    el('peta-latar').style.transform = '';
    const lanjut = Web.TOPIK.find((t) => t.video && !Web.punyaBintang(t.id));
    el('jumlah-bintang').textContent = Web.jumlahBintang();
    el('peta-lanjut').href = `#${Web.tujuanPelajaran()}`;
    el('peta-lanjut').innerHTML = `${Web.bacaTempat() ? 'Lanjutkan' : 'Pelajaran'}<br />${Web.bacaTempat() ? 'pelajaran' : 'penuh'}`;
    el('peta-topik').innerHTML = Web.TOPIK.map(
      (t, i) => `<button class="daerah" data-topik="${i}" tabindex="-1" aria-hidden="true" style="left:${t.area[0]}px;top:${t.area[1]}px"></button>
      <button data-topik="${i}" style="left:${t.x}px;top:${t.y}px" ${Web.labelTopik(t, i, t === lanjut ? 'lanjut' : '')}</button>`,
    ).join('');
  };

  const sorot = (e) => {
    const i = e.target.closest?.('[data-topik]')?.dataset.topik;
    el('peta-topik')
      .querySelectorAll('.topik')
      .forEach((b) => b.classList.toggle('disorot', b.dataset.topik === i));
  };
  el('peta-topik').addEventListener('pointerover', sorot);
  el('peta-topik').addEventListener('pointerleave', sorot);
  el('peta-topik').addEventListener('click', (e) => {
    const b = e.target.closest('[data-topik]');
    if (b && !el('peta').classList.contains('mendekat')) mendekat(Web.TOPIK[b.dataset.topik]);
  });

  // Keterangan kecil: sejauh mana web sudah tersimpan di papan
  const KATA = {
    menyimpan: (p) => `Menyimpan ke papan... ${p}%`,
    putus: (p) => `Internet putus. Tersimpan ${p}%, nanti dilanjutkan sendiri.`,
    penuh: (p) => `Ruang papan penuh. Tersimpan ${p}%.`,
    siap: () => 'Siap dipakai tanpa internet',
  };
  const simpanan = ({ keadaan, persen }) => {
    el('simpanan').hidden = !KATA[keadaan];
    el('simpanan').className = `kartu simpanan ${keadaan}`;
    if (KATA[keadaan]) el('simpanan').textContent = KATA[keadaan](persen);
  };
  Web.saatSimpanan(simpanan);
  simpanan(Web.simpanan);

  Web.daftarkan('peta', buka);
})();
