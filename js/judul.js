// Judul di halaman depan: tiap huruf bergantung pada talinya sendiri dan berayun ringan
(() => {
  const PUSAT = -260; // titik gantung di atas layar; makin jauh, makin landai ayunannya

  Web.el('judul').innerHTML = Web.JUDUL.map((h, i) => {
    const tali = h.tali
      .map(([x, y]) => `<i class="tali" style="left:${x - h.x}px;height:${y + 12}px"></i>`)
      .join('');
    const pusat = `${h.lebar / 2}px ${PUSAT}px`;
    return `<div class="gantung" style="left:${h.x}px;width:${h.lebar}px;transform-origin:${pusat};animation-delay:${-i * 0.42}s">
      <img src="gambar/huruf/${h.gambar}.webp" alt="" style="top:${h.y}px;width:${h.lebar}px" />${tali}</div>`;
  }).join('');
})();
