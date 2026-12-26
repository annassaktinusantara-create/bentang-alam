// Judul di halaman depan: tiap huruf bergantung pada talinya sendiri dan berayun ringan
(() => {
  const PUSAT = -260; // titik gantung di atas layar; makin jauh, makin landai ayunannya

  Web.el('judul').innerHTML = Web.JUDUL.map(
    (h, i) =>
      `<img class="gantung" src="gambar/huruf/${h.gambar}.webp" alt="" width="${h.lebar}" height="${h.tinggi}"
        style="left:${h.x}px;top:${h.y}px;transform-origin:${h.pusat}px ${PUSAT}px;animation-delay:${-i * 0.42}s" />`,
  ).join('');
})();
