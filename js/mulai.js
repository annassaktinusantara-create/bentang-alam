// Dijalankan terakhir: pasang latar tetap, tombol Mulai, lalu buka halaman sesuai alamat
(() => {
  const { el } = Web;
  document.querySelectorAll('[data-latar]').forEach((h) => Web.latar(h, h.dataset.latar));
  Web.daftarkan('depan');

  el('tombol-mulai').onclick = () => {
    Web.layarPenuhPapan();
    location.hash = 'peta';
  };

  Web.tampilkan();
  addEventListener('load', () => {
    new Image().src = 'gambar/peta.webp';
    Web.mulaiUnduh();
  });
})();
