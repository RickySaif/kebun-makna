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
  kebun: { orang2an: ['Orang-orangan sawah. Tugasnya menakuti burung.', 'Kelihatannya burung-burung sudah kenal dengan orang-orangan ini. Tidak ada yang takut!', 'Topinya miring. Kamu membetulkannya sedikit.'] },
  lahan: { orang2an: ['Orang-orangan sawah. Sendirian di sini, tetapi tetap berjaga.', 'Angin bertiup. Tangannya bergoyang seperti menyapamu.'], banana: 'Pohon pisang. Daunnya lebar, cukup untuk payung kalau hujan.' },
  kades: { terasering: 'Sawah bertingkat. Airnya mengalir dari petak yang atas ke petak yang bawah.', banana: 'Pohon pisang milik Pak Kades.', palm: 'Pohon kelapa. Ada tupai di atas sana!' },
  hutan: { batu: ['Batu besar yang berlumut. Rasanya dingin.', 'Ada semut berbaris di atas batu ini. Mereka membawa remah-remah.'], tebing: 'Tebing batu dan air terjun kecil. Suara airnya terdengar dari jauh.' },
  desa: { terasering: 'Sawah bertingkat. Dari sini kelihatan hijau semuanya.', rumahA: 'Rumah warga. Dari dalam tercium bau masakan.', rumahB: 'Rumah warga. Ada suara orang menyapu di dalam.', rumahC: 'Rumah warga. Jendelanya dibuka supaya angin masuk.', beringin: ['Pohon beringin besar. Tempat paling teduh di Desa.', 'Ada sarang burung di atas sana. Kamu mendengar anak-anaknya bercicit.'], pot: ['Pot bunga di pinggir jalan. Tanahnya masih basah.', 'Seekor kupu-kupu hinggap di bunga ini, lalu terbang lagi.'], banana: 'Pohon pisang. Sebentar lagi berbuah.', palm: 'Pohon kelapa. Jangan berdiri tepat di bawahnya!' },
  kampung: { sawah: ['Sawah warga. Padinya mulai menguning.', 'Ada katak melompat ke dalam air. Plung!'], gapura: 'Gapura Kampung. Warga membuatnya bersama-sama.', kambing: ['Embeeek! Kambing ini sedang mengunyah rumput.', 'Kambing itu melihatmu, lalu melihat sakumu. Tidak ada makanan, ya.', 'Kamu mengelus kepalanya. Bulunya kasar, tetapi hangat.'], bambu: 'Rumpun bambu. Kalau angin bertiup, bunyinya kresek, kresek.', gentong: ['Gentong berisi air. Siapa pun yang haus boleh minum.', 'Wajahmu kelihatan di permukaan air. Kamu tersenyum.'], banana: 'Pohon pisang. Pisang goreng di warung berasal dari sini.', palm: 'Pohon kelapa. Airnya segar sekali kalau siang.', pos: 'Pos ronda. Malam hari, warga bergantian menjaga kampung dari sini.', rumahumar: 'Rumah Pak Umar. Beliau lahir dan besar di kampung ini.', warung: 'Warung kopi Bu Rahma. Paling ramai sesudah Isya.', beringin: 'Pohon besar yang teduh. Enak untuk duduk-duduk.', jungkit: 'Papan jungkat-jungkit. Mainnya harus berdua.', engklek: 'Garis engklek di tanah. Lempar batunya, lalu lompat dengan satu kaki!', balebale: 'Bale-bale bambu. Sore hari, orang dewasa duduk dan mengobrol di sini.' },
  sungai: { sawah: 'Sawah di tepi sungai. Airnya datang dari kincir.', kambing: ['Kambing ini minum di sungai. Pelan-pelan, ya, nanti tersedak.', 'Embeeek! Kambing itu menjawab sapaanmu.'], batu: 'Batu sungai yang licin. Ada ikan kecil bersembunyi di bawahnya.', bambu: 'Rumpun bambu. Kincir air dibuat dari bambu seperti ini.', tangga: 'Tangga batu menuju Mata Air.', banana: 'Pohon pisang di tepi sungai.', palm: 'Pohon kelapa. Batangnya condong ke arah sungai.', kincir: 'Kincir air dari bambu. Arus sungai memutarnya, dan tabung-tabungnya mengangkat air.', curug: 'Curug kecil. Airnya turun dari Mata Air di atas.', saung: 'Saung untuk beristirahat sesudah bekerja di kebun.', lumbung: 'Lumbung padi. Kakinya tinggi supaya padi tetap kering.', padi: 'Bibit padi. Sebentar lagi dipindahkan ke sawah.', plang: 'Kiri: Kampung. Naik tangga batu di samping curug: Mata Air.' },
  mataair: { batu: 'Batu berlumut. Lumutnya tumbuh karena udara di sini lembap.', batuseberang: 'Batu pijakan untuk menyeberang. Hati-hati, licin!', sumber: 'Mata air. Airnya jernih dan dingin. Dari sinilah sungai bermula.', beringin: 'Beringin tua. Dulu Ayah sering mengajar warga di bawahnya.', batududuk: 'Batu-batu tempat duduk. Yang paling besar dulu tempat Ayah.', pohonkenangan: 'Pohon mangga yang ditanam Ayah dan Ibu waktu baru datang. Sekarang sudah berbuah.', ceruk: 'Ceruk batu. Di dalamnya kering, walaupun di luar hujan.' }
};
export const LIHAT = {
  kamar: { kasurara: 'Tempat tidur Ara. Selimutnya kuning, warna kesukaannya.', ikankayu: 'Ikan kayu milik Ara. Satu besar, satu kecil. Katanya, itu kamu dan dia.', mejamakan: 'Meja makan kecil dengan dua piring. Satu untukmu, satu untuk Ara.' },
  warung: { gentong: 'Gentong air minum. Siapa pun yang haus boleh mengambil.', tungku: 'Tungku Bu Rahma. Air kopi di kiri, pisang goreng di kanan.', toples: 'Stoples kerupuk, kacang, dan kopi. Cangkirnya berjajar rapi di atas.', mejakopi: 'Meja panjang. Setiap malam warga duduk di sini dan bertukar kabar.', karung: 'Biji kopi dari kebun di lereng bukit.', sajadah: 'Sajadah Bu Rahma. Kalau waktu salat tiba, warung berhenti sebentar.', ...UMUM },
  rumahsari: { mejabunga: 'Meja bunga Nenek Sari. Pagi-pagi bunganya diikat, lalu dijual di Kampung.' },
  rumahumar: { kunci: 'Kunci mushola. Lima tahun Pak Umar menjaganya.', tungku: 'Tungku kecil Pak Umar. Airnya sudah mendidih untuk teh.', ...UMUM,
    kasur: 'Tempat tidur Pak Umar. Selimutnya terlipat rapi.',
    rehal: 'Al-Qur\'an di atas rehal. Pak Umar membacanya setiap habis Subuh.',
    kursi: 'Kursi goyang Pak Umar. Bunyinya kriet, kriet.',
    alat: 'Cangkul dan caping Pak Umar. Sudah tua, tetapi masih kuat.',
    surat: 'Surat-suratmu dan Ara dari pesantren. Pak Umar menyimpan semuanya.' },
  rumahbima: { bengkel: 'Meja tempat Bima membuat layang-layang. Yang ini belum selesai.', ...UMUM,
    kasur: 'Tempat tidur Bima. Selimutnya belum dirapikan.',
    layangan: 'Layang-layang buatan Bima. Ekornya dari kain bekas.',
    pancing: 'Alat pancing Bima. Katanya, ikan di sungai pintar-pintar.',
    wortel: 'Wortel dari kebun Bima. Masih ada tanahnya!' },
  rumahdodi: { kasurdodi: 'Tempat tidur Dodi. Rapi sekali.', ...UMUM,
    kasur: 'Tempat tidur ibu Dodi. Selimutnya terlipat rapi.',
    melati: 'Bunga melati Dodi. Wanginya memenuhi seluruh rumah.',
    gasing: 'Tiga gasing kayu. Dodi suka mengadu gasing dengan teman-temannya.',
    rak: 'Beberapa buku tua milik Dodi. Di desa ini, buku jarang sekali.' },
  rumahtono: { bukukas: 'Buku catatan dagang Juragan Tono. Setiap timbangan ditulis apa adanya.', dagangan: 'Rak dagangan: beras, kain, dan stoples gula. Semuanya tersusun rapi.', ...UMUM,
    kasur: 'Tempat tidur Juragan Tono dan Bu Tono. Besar sekali!',
    timbangan: 'Timbangan dagang Juragan Tono.',
    peti: 'Peti harta Juragan Tono. Dulu ia membanggakannya kepada semua orang.',
    cabai: 'Cabai yang sedang dikeringkan. Mencium baunya saja sudah pedas!',
    hadiah: 'Tiga keranjang buah untuk dibagikan kepada warga. Tidak ada yang perlu membayar.' },
  rumahkades: { kursikades: 'Kursi kerja Pak Kades. Dari sini beliau mendengarkan warga satu per satu.', arsip: 'Rak arsip desa: catatan panen, tanah, dan nama semua warga.', bangkutamu: 'Bangku untuk tamu. Siapa pun boleh duduk dan menyampaikan masalahnya.', penyekat: 'Penyekat kayu berukir. Di baliknya tempat tidur Pak Kades.', ...UMUM, tiang: 'Tiang ukir pendopo. Kuat, karena menahan atap bersama-sama.', gong: 'Gong kecil. Dibunyikan untuk mengumpulkan warga kalau ada musyawarah.',
    kasur: 'Tempat tidur Pak Kades.',
    peta: 'Peta desa. Ada sungai, jalan, dan sawah.',
    meja: 'Meja kerja Pak Kades. Surat-surat warga tersusun rapi.',
    piala: 'Piala lomba panen. Semua warga ikut membantu waktu itu.',
    labu: 'Labu dari kebun Pak Kades. Yang paling besar berat sekali!' },
  rumahraka: { congklak: 'Papan congklak. Harus dimainkan berdua, jadi Raka selalu mencari teman.', ...UMUM,
    kasur: 'Tempat tidur Raka.',
    teh: 'Teh hangat dan dua cangkir. Raka selalu siap menerima teman.',
    bola: 'Bola rotan. Sudah penyok karena sering dimainkan.',
    tomat: 'Tomat dari kebun Raka. Merah dan segar.' },
  rumahlaila: { tenun: 'Alat tenun Laila. Kainnya sudah jadi separuh.', ...UMUM,
    kasur: 'Tempat tidur Laila.',
    sulaman: 'Sulaman bunga buatan Laila. Benangnya warna-warni.',
    stroberi: 'Kebun stroberi kecil milik Laila. Kecil, tapi buahnya manis.',
    laci: 'Vas bunga di atas laci. Bunganya dipetik pagi ini.' },
  rumahdarto: { rakmangkuk: 'Mangkuk untuk banyak orang. Dulu Pak Darto hanya punya satu.', tikaranak: 'Tikar untuk anak-anak yang menginap. Pak Darto menyiapkannya setiap sore.', ...UMUM,
    kasur: 'Tempat tidur Pak Darto.',
    mejamakan: 'Meja makan panjang. Anak-anak yatim sekarang sering makan bersama Pak Darto di sini.',
    kuali: 'Kuali besar berisi bubur jagung. Cukup untuk semua orang!',
    jagung: 'Jagung yang digantung supaya kering.' },
  rumahhasan: { petajalan: 'Peta jalan dagang Pak Hasan, dari desa sampai ke kota.', petikayu: 'Peti-peti kayu. Tinggal dinaikkan ke gerobak.', ...UMUM,
    kasur: 'Tikar tidur Pak Hasan. Mudah digulung dan dibawa pergi.',
    kain: 'Gulungan kain dagangan Pak Hasan. Warnanya banyak sekali.',
    karung: 'Karung berisi beras dan rempah untuk dijual.',
    bekal: 'Tas perjalanan dan tongkat Pak Hasan. Sebentar lagi ia berangkat berdagang.',
    terong: 'Terong dari kebun Pak Hasan. Ungu mengilap.' },
  rumahrina: { mejagambar: 'Meja gambar Rina. Catnya masih basah, jangan disentuh dulu!', ...UMUM,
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
