// rumah.js — the villagers' homes in Kampung (pictures: tools/scenes/inside.js). NAMA: the name of each place; LIHAT: one line for
// each thing in it that can be tapped (the key is the object's name in the picture). Nenek Sari's home changes with her
// stories and is described in js/farm.js. A home opens when its owner has moved to Kampung (exits with need:'huni').
export const NAMA = {
  rumahumar: 'Rumah Pak Umar',
  rumahbima: 'Rumah Bima',
  rumahdodi: 'Rumah Dodi',
  rumahtono: 'Rumah Juragan Tono',
  rumahkades: 'Rumah Pak Kades',
  rumahraka: 'Rumah Raka',
  rumahlaila: 'Rumah Laila',
  rumahdarto: 'Rumah Pak Darto',
  rumahhasan: 'Rumah Pak Hasan',
  rumahrina: 'Rumah Rina',
  warung: 'Warung Kopi'
};
const UMUM = { pelita: 'Lampu minyak. Malam di desa gelap, jadi setiap rumah punya satu.', jendela: 'Dari jendela ini kelihatan jalan di Kampung.' };
/** the countryside: Sungai and Mata Air (tools/scenes/alam.js), and what stands outdoors in Kampung */
export const ALAM = {
  kampung: { rumahumar: 'Rumah Pak Umar. Beliau lahir dan besar di kampung ini.', warung: 'Warung kopi Bu Rahma. Paling ramai sesudah Isya.', ronda: 'Pos ronda. Malam hari, warga bergantian menjaga kampung dari sini.', beringin: 'Pohon besar yang teduh. Enak untuk duduk-duduk.', ayunan: 'Ayunan dari bambu dan tali. Bergantian, ya!', jungkit: 'Papan jungkat-jungkit. Mainnya harus berdua.', engklek: 'Garis engklek di tanah. Lempar batunya, lalu lompat dengan satu kaki!', balebale: 'Bale-bale bambu. Sore hari, orang dewasa duduk dan mengobrol di sini.' },
  sungai: { kincir: 'Kincir air dari bambu. Arus sungai memutarnya, dan tabung-tabungnya mengangkat air.', curug: 'Curug kecil. Airnya turun dari Mata Air di atas.', saung: 'Saung untuk beristirahat sesudah bekerja di kebun.', lumbung: 'Lumbung padi. Kakinya tinggi supaya padi tetap kering.', padi: 'Bibit padi. Sebentar lagi dipindahkan ke sawah.', plang: 'Kiri: Kampung. Naik tangga batu di samping curug: Mata Air.' },
  mataair: { sumber: 'Mata air. Airnya jernih dan dingin. Dari sinilah sungai bermula.', beringin: 'Beringin tua. Dulu Ayah sering mengajar warga di bawahnya.', batududuk: 'Batu-batu tempat duduk. Yang paling besar dulu tempat Ayah.', pohonkenangan: 'Pohon mangga yang ditanam Ayah dan Ibu waktu baru datang. Sekarang sudah berbuah.', ceruk: 'Ceruk batu. Di dalamnya kering, walaupun di luar hujan.' }
};
export const LIHAT = {
  warung: { tungku: 'Tungku Bu Rahma. Air kopi di kiri, pisang goreng di kanan.', toples: 'Stoples kerupuk, kacang, dan kopi. Cangkirnya berjajar rapi di atas.', mejakopi: 'Meja panjang. Setiap malam warga duduk di sini dan bertukar kabar.', karung: 'Biji kopi dari kebun di lereng bukit.', sajadah: 'Sajadah Bu Rahma. Kalau waktu salat tiba, warung berhenti sebentar.', ...UMUM },
  rumahumar: { ...UMUM,
    kasur: 'Tempat tidur Pak Umar. Selimutnya terlipat rapi.',
    rehal: 'Al-Qur\'an di atas rehal. Pak Umar membacanya setiap habis Subuh.',
    kursi: 'Kursi goyang Pak Umar. Bunyinya kriet, kriet.',
    alat: 'Cangkul dan caping Pak Umar. Sudah tua, tetapi masih kuat.',
    surat: 'Surat-suratmu dan Ara dari pesantren. Pak Umar menyimpan semuanya.' },
  rumahbima: { ...UMUM,
    kasur: 'Tempat tidur Bima. Selimutnya belum dirapikan.',
    layangan: 'Layang-layang buatan Bima. Ekornya dari kain bekas.',
    pancing: 'Alat pancing Bima. Katanya, ikan di sungai pintar-pintar.',
    wortel: 'Wortel dari kebun Bima. Masih ada tanahnya!' },
  rumahdodi: { ...UMUM,
    kasur: 'Tempat tidur Dodi. Rapi sekali.',
    melati: 'Bunga melati Dodi. Wanginya memenuhi seluruh rumah.',
    gasing: 'Tiga gasing kayu. Dodi suka mengadu gasing dengan teman-temannya.',
    rak: 'Beberapa buku tua milik Dodi. Di desa ini, buku jarang sekali.' },
  rumahtono: { ...UMUM,
    kasur: 'Tempat tidur Juragan Tono dan Bu Tono. Besar sekali!',
    timbangan: 'Timbangan dagang Juragan Tono.',
    peti: 'Peti harta Juragan Tono. Dulu ia membanggakannya kepada semua orang.',
    cabai: 'Cabai yang sedang dikeringkan. Mencium baunya saja sudah pedas!',
    hadiah: 'Tiga keranjang buah untuk dibagikan kepada warga. Tidak ada yang perlu membayar.' },
  rumahkades: { ...UMUM, tiang: 'Tiang ukir pendopo. Kuat, karena menahan atap bersama-sama.', gong: 'Gong kecil. Dibunyikan untuk mengumpulkan warga kalau ada musyawarah.',
    kasur: 'Tempat tidur Pak Kades.',
    peta: 'Peta desa. Ada sungai, jalan, dan sawah.',
    meja: 'Meja kerja Pak Kades. Surat-surat warga tersusun rapi.',
    piala: 'Piala lomba panen. Semua warga ikut membantu waktu itu.',
    labu: 'Labu dari kebun Pak Kades. Yang paling besar berat sekali!' },
  rumahraka: { ...UMUM,
    kasur: 'Tempat tidur Raka.',
    teh: 'Teh hangat dan dua cangkir. Raka selalu siap menerima teman.',
    bola: 'Bola rotan. Sudah penyok karena sering dimainkan.',
    tomat: 'Tomat dari kebun Raka. Merah dan segar.' },
  rumahlaila: { ...UMUM,
    kasur: 'Tempat tidur Laila.',
    sulaman: 'Sulaman bunga buatan Laila. Benangnya warna-warni.',
    stroberi: 'Kebun stroberi kecil milik Laila. Kecil, tapi buahnya manis.',
    laci: 'Vas bunga di atas laci. Bunganya dipetik pagi ini.' },
  rumahdarto: { ...UMUM,
    kasur: 'Tempat tidur Pak Darto.',
    mejamakan: 'Meja makan panjang. Anak-anak yatim sekarang sering makan bersama Pak Darto di sini.',
    kuali: 'Kuali besar berisi bubur jagung. Cukup untuk semua orang!',
    jagung: 'Jagung yang digantung supaya kering.' },
  rumahhasan: { ...UMUM,
    kasur: 'Tikar tidur Pak Hasan. Mudah digulung dan dibawa pergi.',
    kain: 'Gulungan kain dagangan Pak Hasan. Warnanya banyak sekali.',
    karung: 'Karung berisi beras dan rempah untuk dijual.',
    bekal: 'Tas perjalanan dan tongkat Pak Hasan. Sebentar lagi ia berangkat berdagang.',
    terong: 'Terong dari kebun Pak Hasan. Ungu mengilap.' },
  rumahrina: { ...UMUM,
    kasur: 'Tempat tidur Rina.',
    boneka: 'Boneka kain kesayangan Rina. Dijahit oleh ibunya.',
    gambar: 'Gambar rumah buatan Rina. Ia menggambar semua rumah di Kampung.',
    semangka: 'Semangka dari kebun Rina. Satu sudah dipotong untuk tamu.' }
};
/** Dodi's mother is ill until the first Al-Ikhlas story is finished */
export const IBU_SAKIT = 'Ibu Dodi sedang sakit dan beristirahat. Jangan berisik, ya.';
/** the graves in Desa: we pray for the dead, to Allah (story 112-1) */
export const MAKAM = 'Makam Ayah dan Ibu. Kamu berdoa: ya Allah, ampunilah dan sayangilah mereka.';
/** Jati's house in the forest, with the roof broken by the wind (109-2) and whole */
export const RUMAH_JATI = ['Atap rumah Jati rusak kena angin. Hujan bisa masuk.', 'Ini rumah Jati dan keluarganya.'];
