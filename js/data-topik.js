// Semua isi web. Menambah video baru: isi `video` di topiknya, taruh berkasnya di folder video, lalu tambahkan ke VIDEO.
window.Web = {};

// nama = letak tulisan di peta; area = tengah petak yang bisa diklik; soal = nomor soal yang cocok
Web.TOPIK = [
  { id: 'gunung', nama: 'Gunung', x: 868, y: 60, area: [868, 225], video: 'gunung', soal: 1 },
  { id: 'lembah', nama: 'Lembah', x: 742, y: 418, area: [760, 345], video: 'lembah', soal: 2 },
  { id: 'dataran-tinggi', nama: 'Dataran tinggi', x: 1100, y: 158, area: [1060, 255], video: 'dataran-tinggi', soal: 9 },
  { id: 'bukit', nama: 'Bukit', x: 1168, y: 412, area: [1160, 335], video: 'bukit', soal: 1 },
  { id: 'dataran-rendah', nama: 'Dataran rendah', x: 1112, y: 530, area: [1070, 470], soal: 3 },
  { id: 'pantai', nama: 'Pantai', x: 1010, y: 684, area: [985, 600], soal: 10 },
  { id: 'tanjung', nama: 'Tanjung', x: 1446, y: 690, area: [1420, 590], soal: 4 },
  { id: 'sungai', nama: 'Sungai', x: 836, y: 544, area: [835, 480], soal: 5 },
  { id: 'danau', nama: 'Danau', x: 596, y: 540, area: [645, 470], soal: 5 },
  { id: 'rawa', nama: 'Rawa', x: 690, y: 684, area: [735, 610] },
  { id: 'teluk', nama: 'Teluk', x: 1204, y: 690, area: [1190, 615], soal: 7 },
  { id: 'selat', nama: 'Selat', x: 574, y: 806, area: [590, 745], soal: 8 },
  { id: 'laut', nama: 'Laut', x: 1090, y: 838, area: [1080, 760] },
];

// Kalimatnya sama dengan naskah video yang sudah dicek. label = [tulisan, x tulisan, y tulisan, x titik, y titik]
Web.ISI = {
  gunung: {
    kalimat: 'Bagian bumi yang <b>menjulang tinggi</b>. Bentuknya seperti kerucut.',
    label: [
      ['Puncak', 402, 232, 692, 196],
      ['Lereng', 394, 420, 604, 400],
      ['Kaki gunung', 374, 640, 522, 604],
    ],
    kerja: [
      ['penjaga-hutan', 'Penjaga hutan', 'Merawat hutan yang membantu menyimpan air.'],
      ['pemandu', 'Pemandu wisata', 'Menemani orang yang datang berkunjung.'],
    ],
    mulaiKerja: 7,
  },
  lembah: {
    kalimat: '<b>Tanah rendah</b> di antara gunung atau bukit. Bentuknya seperti huruf V.',
    label: [
      ['Sungai', 262, 560, 452, 590],
      ['Dasar lembah', 400, 870, 590, 850],
    ],
    kerja: [
      ['petani-padi', 'Petani padi', 'Sawah di dasar lembah mudah mendapat air.'],
      ['peternak-ikan', 'Peternak ikan', 'Kolamnya diisi air dari sungai.'],
    ],
    mulaiKerja: 25.3,
  },
  'dataran-tinggi': {
    kalimat: 'Tanah yang <b>datar dan luas</b>, letaknya jauh di atas permukaan laut.',
    label: [['Tanah datar', 300, 905, 600, 905]],
    kerja: [
      ['petani-sayur', 'Petani sayur', 'Kentang dan kubis cocok tumbuh di tempat sejuk.'],
      ['peternak-susu', 'Peternak sapi perah', 'Sapi perah juga cocok di tempat sejuk.'],
    ],
    mulaiKerja: 41.3,
  },
  bukit: {
    kalimat: 'Tanah yang menonjol ke atas, tetapi <b>lebih rendah daripada gunung</b>.',
    label: [['Puncak bukit', 262, 470, 560, 352]],
    kerja: [
      ['pemetik-teh', 'Pemetik teh', 'Memetik daun teh di lereng bukit yang sejuk.'],
      ['petani-kopi', 'Petani kopi', 'Menanam kopi di lereng bukit.'],
    ],
    mulaiKerja: 62,
  },
};

// Urutan satu pelajaran penuh; sesudahnya masuk ke soal
Web.PELAJARAN = ['pembuka', 'gunung', 'lembah', 'dataran-tinggi', 'bukit', 'pekerjaan-1'];

// bab = [judul, detik mulai]
Web.VIDEO = {
  pembuka: {
    judul: 'Pembuka',
    lama: 54.3,
    lanjut: { ke: '#peta', kata: 'Buka peta' },
    bab: [
      ['Halo dari Topo', 0],
      ['Apa itu bentang alam?', 8],
      ['Daratan dan perairan', 26.2],
      ['Mencari Indonesia', 36.8],
    ],
  },
  gunung: {
    judul: 'Gunung',
    lama: 163.5,
    lanjut: { ke: '#nonton-lembah', kata: 'Lanjut ke lembah' },
    bab: [
      ['Amati bentuknya', 0],
      ['Ciri-ciri gunung', 19.4],
      ['Cara terbentuknya', 50],
      ['Gunung berapi', 81.2],
      ['Gunung Merapi', 111.2],
      ['Pegunungan', 122.8],
    ],
  },
  lembah: {
    judul: 'Lembah',
    lama: 157.1,
    lanjut: { ke: '#nonton-dataran-tinggi', kata: 'Lanjut ke dataran tinggi' },
    bab: [
      ['Amati bentuknya', 0],
      ['Lembah dengan tangan', 21.4],
      ['Cara terbentuknya', 54],
      ['Coba dengan pasir', 84.5],
      ['Ngarai Sianok', 109.1],
    ],
  },
  'dataran-tinggi': {
    judul: 'Dataran tinggi',
    lama: 121.2,
    lanjut: { ke: '#nonton-bukit', kata: 'Lanjut ke bukit' },
    bab: [
      ['Apa itu dataran?', 0],
      ['Mengukur tingginya', 16.9],
      ['Dataran Tinggi Dieng', 47.8],
      ['Cara terbentuknya', 74.4],
    ],
  },
  bukit: {
    judul: 'Bukit',
    lama: 56.2,
    lanjut: { ke: '#nonton-pekerjaan-1', kata: 'Siapa bekerja di sana?' },
    bab: [
      ['Bukit dan gunung', 0],
      ['Gunung menjadi bukit', 19.2],
      ['Bukit Wairinding', 36.8],
    ],
  },
  'pekerjaan-1': {
    judul: 'Pekerjaan',
    sampai: 1170, // garis perjalanan hijau sampai bukit
    lama: 85.3,
    lanjut: { ke: '#soal-1', kata: 'Jawab soal' },
    bab: [
      ['Topo masuk ke lubang', 0],
      ['Di gunung', 7],
      ['Di lembah', 25.3],
      ['Di dataran tinggi', 41.3],
      ['Di bukit', 62],
    ],
  },
};
