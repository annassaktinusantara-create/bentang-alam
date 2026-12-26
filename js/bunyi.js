// Bunyi kertas yang sama dengan di video
(() => {
  const daftar = {};
  for (const n of ['lipat', 'klik', 'benar', 'belum']) daftar[n] = new Audio(`bunyi/${n}.wav`);

  Web.bunyi = (nama) => {
    const a = daftar[nama];
    a.currentTime = 0;
    a.play().catch(() => {});
  };
})();
