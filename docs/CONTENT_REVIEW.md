# Daftar sumber konten cerita (untuk ustaz)

Ustaz meninjau seluruh versi beta (https://rickysaif.github.io/kebun-makna/beta/) sebelum Ricky memindahkannya ke versi utama. Dokumen ini hanya daftar: setiap cerita baru dan sumber (`sources.id`) yang dikutipnya.

- Teks Arab dan terjemahan di game **disalin apa adanya** dari pustaka `sources` ke `source_rows` di tiap file cerita (`content/tools/snapshot-sources.mjs`). Tes `beta/tests/phase8-akhlak.mjs` memastikan salinannya sama persis dengan pustaka.
- Kalimat cerita dan dialog ditulis oleh Claude. Kalimat yang merangkum hadis/ayat telah ditinjau kesesuaiannya dengan teks sumber.
- Catatan penomoran hadis: nomor Bukhari/Muslim memakai **penomoran Lidwa Pusaka**, yang bisa berbeda dari penomoran sunnah.com / Fuad Abdul Baqi. Periksa teksnya, bukan hanya nomornya.

## Bab "Akhlak Seorang Muslim" (dihapus 2026-12-28)
Bab ini sudah tidak ada di game. Tema dan sumbernya dipakai lagi di cerita-cerita warga (lihat bagian terakhir). Tabel ini disimpan sebagai catatan.

Bab ini terbuka setelah pemain menyelesaikan 10 surat dan game boss ke-4 (Serangan Hama Ulat). Di setiap kisah, seorang warga punya masalah; pemain memilih hadis/ayat yang tepat dari tiga pilihan, lalu sumbernya ditampilkan lengkap dan warga menceritakan apa yang akan ia lakukan.

| # | cerita | file | sumber yang dikutip | kalimat di cerita yang merangkum sumber |
|---|---|---|---|---|
| 1 | Pot Bunga yang Pecah (jujur) | `content/akhlak/jujur.json` | `muslim:4719` (HR. Muslim no. 4719) | "Kejujuran membimbing kepada kebaikan, dan kebaikan membimbing ke surga… Dusta mengantarkan kepada kejahatan." |
| 2 | Disuruh Ibu Lagi (berbakti kepada ibu) | `content/akhlak/ibu.json` | `bukhari:5514` (HR. Bukhari no. 5514) | "Seseorang bertanya kepada Rasulullah ﷺ siapa yang paling berhak ia perlakukan dengan baik. Beliau menjawab: ibumu, ibumu, ibumu, kemudian ayahmu." |
| 3 | Kebaikan yang Kecil (wajah ramah) | `content/akhlak/wajah.json` | `muslim:4760` (HR. Muslim no. 4760) | "Nabi ﷺ berpesan: jangan menganggap remeh kebaikan sedikit pun, walaupun hanya bermanis muka kepada saudaramu ketika bertemu." |
| 4 | Ranting Berduri di Jalan | `content/akhlak/jalan.json` | `bukhari:2292` (HR. Bukhari no. 2292) | "Rasulullah ﷺ menceritakan seorang laki-laki yang menemukan potongan duri di jalan, lalu mengambilnya. Allah bersyukur kepadanya dan mengampuninya." |
| 5 | Sumur Desa Hampir Kering (hemat air) | `content/akhlak/air.json` | `quran:7:31` (QS. Al-A'raf 7:31), `bukhari:194` (HR. Bukhari no. 194) | "Allah berfirman: makan dan minumlah, tetapi jangan berlebihan…" · "Anas meriwayatkan bahwa Nabi ﷺ berwudu dengan satu mud, takaran yang kecil." |
| 6 | Anak Baru di Desa (salam) | `content/akhlak/salam.json` | `muslim:81` (HR. Muslim no. 81) | "Rasulullah ﷺ bersabda bahwa kita tidak beriman sampai saling menyayangi, dan beliau menunjukkan caranya: sebarkanlah salam di antara kalian." |
| 7 | Sayur Bu Rahma (berbagi dengan tetangga) | `content/akhlak/tetangga.json` | `muslim:4758` (HR. Muslim no. 4758) | "Rasulullah ﷺ berpesan kepada Abu Dzar: kalau memasak kuah sayur, perbanyaklah airnya, dan berikan sebagiannya kepada tetanggamu." |
| 8 | Pertandingan Bola (menahan marah) | `content/akhlak/marah.json` | `bukhari:5649` (HR. Bukhari no. 5649) | "Rasulullah ﷺ bersabda: orang yang kuat bukanlah yang pandai bergulat, tetapi orang yang dapat menahan dirinya ketika marah." |

## Cerita warga setelah surat (2026-12-28, disetujui ustaz, tayang)
Setelah satu surat dipelajari, dua atau tiga masalah antarwarga muncul di desa, dan sebagian surat diajarkan lagi di dalamnya. File: `content/cerita/1.json`, `114.json`, `111.json`. Teks sumber di `content/cerita/sumber.json` disalin apa adanya dari pustaka `sources` (`content/tools/snapshot-cerita.mjs`). Makna per ayat mengikuti riset Nurul (Google Doc "Link Video - Al-Quran Project"). Semua dialog adalah karangan.

| cerita | ayat yang diulang | sumber yang ditampilkan | kalimat yang perlu diperiksa |
|---|---|---|---|
| 1-1 Siapa yang Menjaga Kita? | Al-Fatihah 2–3 | `muslim:598` | "Rabb itu yang merawat dan menumbuhkan sedikit demi sedikit." (sudah dipakai di cerita padi, ar-Rāghib) · "Waktu kita membaca ini dalam salat, Allah menjawab." |
| 1-2 Sedih, tapi Tidak Tahu Kenapa | Al-Fatihah 5 | — | "Di ayat ini kita hanya bilang mohon pertolongan. Kita tidak diminta menjelaskan panjang-panjang." (penjelasan Nouman Ali Khan dalam riset) · "Allah Maha Mengetahui isi hatimu." |
| 114-1 Pot Bunga Bu Wati | An-Nas 4–5 | `quran:14:22`, `muslim:4719` | "Setan hanya mengajak. Yang menurutinya atau tidak, kita sendiri." |
| 114-2 Tidak Ada yang Tahu, Kok | An-Nas 6 | — | "Bisikan bisa datang dari teman, dengan suara yang biasa saja." |
| 111-1 Orang Sombong dan Tanah | Al-Lahab 1, 3 | `quran:7:12`, `muslim:131` | "Abu Lahab menolak Nabi karena merasa dirinya lebih hebat." · perbandingan ucapan Tono dengan ucapan Iblis |
| 111-2 Kayu yang Basah | Al-Lahab 4 | `quran:49:12` | "Kata Al-Qurthubi, kayu yang basah itu banyak asapnya. Begitu juga omongan yang dibawa ke sana kemari." (ringkasan tafsir 111:4: kayu basah dalam syair Arab menunjuk asap, yaitu tambahan keburukan; bukan kutipan terjemahan) |
| 111-3 Maaf yang Dititipkan | Al-Lahab 2 | — | "Jadi ada yang tidak bisa kubayar?" |

Catatan: cerita Al-Lahab tidak menyebut kematian Abu Lahab dan tidak menyebut Tono celaka; ia tetangga yang masih bisa berubah. Tafsir yang dibuka: Ibnu Katsir (ringkasan Inggris dan teks Arab) dan Al-Qurthubi (Arab) lewat api.quran.com.

### Kalimat di dalam mushola dan rumah (2026-12-28, tanpa sumber, disetujui ustaz)
- "Ini mihrab, tempat imam berdiri saat memimpin salat. Hiasannya sudah banyak yang lepas." (setelah diperbaiki: "Sekarang hiasannya sudah lengkap lagi.")
- "Sajadah keluarga, terlipat rapi. Siap dipakai untuk salat."

## Bagian lain yang memakai sumber
- **Beranda (kiriman anak/orang tua):** setiap kiriman wajib mengutip satu baris dari `sources` (dipilih dari pustaka, tidak diketik). Untuk hadis, kartu menampilkan *matan* (teks dalam kutipan setelah rantai perawi) jika bisa dipisahkan dengan pasti, dan teks lengkap beserta sanad di balik "Lihat lengkap".
- **Lomba arti kata:** hanya memakai arti per kata dari blok `DATA` yang sudah ditinjau di game lama.

## Bab "Perjalanan Dagang" (2026-11-16, usulan Ricky)
Bab ini terbuka bersamaan dengan Akhlak (setelah 10 surat dan boss ke-4). Amtar berdagang sayur di sepanjang jalan, menjawab pertanyaan pembeli tentang surat-surat sebelumnya, dan belajar surat baru untuk melewati orang yang menghalangi jalan. Surat panjang dipelajari per **bagian** (3–5 ayat). Semua teks cerita ada di `content/dagang/story.json`; teks dan terjemah ayat berasal dari `content/dagang/surah-<no>.json` (terjemah Kemenag, sama persis dengan tabel `sources`), dan kutipan di cerita diambil otomatis dari file itu (`{tr:SSS:a-b}`), bukan diketik ulang.

**Catatan struktur & isi cerita:**
- **Pembagian bagian tiap surat:** Al-Humazah 1–4 | 5–9, At-Takatsur 1–4 | 5–8, Al-Qari'ah 1–5 | 6–11, Al-'Adiyat 1–5 | 6–11, Al-Fatihah 1–4 | 5–7, Al-'Asr 1–3 (satu bagian). Al-Fatihah mengikuti pembagian pujian dan permohonan seperti dalam hadis di bawah (Bismillah dihitung ayat 1, sesuai penomoran Kemenag).
- **Jalan cerita** (suami istri pada Al-Humazah, gerombolan pada Al-'Asr, dua saudagar pada At-Takatsur, dst.) adalah karangan untuk anak, mengikuti ide Ricky. Cerita tidak mengaitkan ayat dengan sebab turun tertentu dan tidak menyatakan nasib seseorang; tokoh hanya membaca terjemah ayat lalu berubah.
- **Renungan tokoh:** Al-'Adiyat, Pak Haris: *"Kudaku berlari kencang sampai terengah-engah untukku. Tapi aku, yang diberi Allah kuda, harta, dan kesehatan, hampir tidak pernah berterima kasih."* (selaras dengan hikmah sumpah Allah dengan kuda perang dalam tafsir); Al-Qari'ah, Bu Marni mengaitkan "timbangan" dengan amal kecil dan tasbih.
- **Hadis yang dikutip:** kartu hadis menampilkan teks persis dari `sources` (`story.json` → `source_rows`, diambil dengan `content/tools/snapshot-dagang.mjs`).

| tempat / tokoh | surat (bagian) | sumber yang dikutip | kalimat di cerita yang merangkum sumber |
|---|---|---|---|
| Kota Ramai: Pak RT, Pak Burhan, Bu Lastri | Al-Humazah (1–4, 5–9) | `quran:104:1`–`104:9`; hadis `muslim:4690` | Pak Burhan: "Aku hanya membicarakan hal yang benar… kenapa disebut mengumpat?" lalu kartu hadis tentang ghibah dibuka; ia menyimpulkan "menyebut yang benar pun, kalau saudara kita tidak suka dibicarakan, itu ghibah. Dan kalau tidak benar, itu dusta" |
| Warung Bu Warti, gerombolan Ujang | Al-'Asr (1–3) | `quran:103:1`–`103:3`; hadis `bukhari:5933` | Ujang: "Kesehatan dan waktu luang… Kami punya dua-duanya" (dua nikmat yang sering dilupakan) |
| Desa: Kakek Umar, Juragan Karto dan Basri | At-Takatsur (1–4, 5–8) | `quran:102:1`–`102:8`; hadis `muslim:5258` | Juragan Karto: "Yang benar-benar menjadi hartaku hanyalah yang kumakan, kukenakan, dan kusedekahkan" |
| Lembah Timbangan: Pak Timbang, Bu Marni | Al-Qari'ah (1–5, 6–11) | `quran:101:1`–`101:11`; hadis `bukhari:6188` | Bu Marni: "Ringan di lisan, berat di timbangan" (dua kalimat tasbih) |
| Padang Kuda: Bu Ratna, Pak Haris | Al-'Adiyat (1–5, 6–11) | `quran:100:1`–`100:11`; `quran:14:7` | Pak Haris mulai bersyukur setelah kartu ayat tentang syukur dibuka |
| Persimpangan Tiga Jalan: Pak Ustaz, Pak Saleh | Al-Fatihah (1–4, 5–7) | `quran:1:1`–`1:7`; hadis `muslim:598` | Pak Ustaz: Rasulullah ﷺ menyampaikan firman Allah tentang pembagian salat antara Allah dan hamba-Nya (kartu hadis dibuka) |

Pembeli di jalan (Bu Sinta, Pak Jajang, Pak Anto, Bu Ratna) hanya menguji arti kata dan ayat dari surat yang sudah dipelajari pemain (soal yang sama dengan penyiraman dan boss), tanpa sumber baru.

## Versi bahasa Inggris (English, beta) — 2026-12-07
Permainan sekarang bisa dimainkan dalam bahasa Inggris (pilih **EN** di layar awal atau di ⚙ Pengaturan). Bahasa Indonesia tetap bahasa utama dan tidak berubah.
- **Arti per kata (bahasa Inggris):** terjemah per kata Quran.com (`api.quran.com`, `words.translation`, bahasa `en`), dicocokkan per posisi kata. Semua 381 kata di 16 surat cocok jumlahnya dengan data game. File: `js/i18n/quran-en.js` (dibuat oleh `content/tools/quran-en.mjs`, tidak diketik tangan).
- **Terjemahan ayat (bahasa Inggris):** Saheeh International (Quran.com, id 20). Nama arti surat: `translated_name` dari Quran.com.
- **Teks sumber hadis/ayat di kartu sumber** (Akhlak, Perjalanan Dagang, Beranda): untuk hadis masih menampilkan teks Indonesia dari pustaka `sources` (dengan catatan terjemahan Inggris belum tersedia), sedangkan untuk ayat Al-Qur'an memakai terjemahan Saheeh International (sudah diterapkan 2026-12-08; termasuk QS. 7:31 dan 14:7, diambil dari Quran.com).
- **Kalimat cerita dan dialog** diterjemahkan dari teks Indonesia yang sudah ada (file `js/i18n/en.js`). Untuk ayat, terjemahan mengikuti kata-kata Saheeh International. *(Catatan pembaruan: Item #19 diperjelas menjadi "backbite and mock others", dan Item #71 diseragamkan tense-nya dengan Item #101).*

| # | sumber | kalimat Indonesia (sudah ada di game) | terjemahan Inggris (final) |
|---|---|---|---|
| 1 | quran:7:31 | Allah berfirman: makan dan minumlah, tetapi jangan berlebihan. Allah tidak menyukai orang yang berlebih-lebihan. | Allah says: eat and drink, but do not be excessive. Indeed, He does not like those who commit excess. |
| 2 | hadith bukhari:194 | Anas meriwayatkan bahwa Nabi ﷺ berwudu dengan satu mud, takaran yang kecil. | Anas reported that the Prophet ﷺ made wudu with one mudd, a small measure. |
| 3 | hadith bukhari:194 | Kalau Nabi ﷺ saja berwudu dengan air sedikit, kita juga bisa. Aku akan menulis pengumuman di dekat sumur. | If even the Prophet ﷺ made wudu with a little water, we can too. I'll write a notice by the well. |
| 4 | hadith bukhari:5514 | Seseorang bertanya kepada Rasulullah ﷺ siapa yang paling berhak ia perlakukan dengan baik. | A man asked the Messenger of Allah ﷺ who most deserved his good treatment. |
| 5 | hadith bukhari:5514 | Beliau menjawab: ibumu, ibumu, ibumu, kemudian ayahmu. | He answered: your mother, your mother, your mother, then your father. |
| 6 | hadith bukhari:5514 | Ibu disebut sampai tiga kali… Ibu juga capek mengurus rumah. Aku bantu Ibu dulu, mainnya nanti. | Mother is mentioned three times… Mom gets tired looking after the house too. I'll help Mom first and play later. |
| 7 | hadith bukhari:2292 | Rasulullah ﷺ menceritakan seorang laki-laki yang menemukan potongan duri di jalan, lalu mengambilnya. | The Messenger of Allah ﷺ told of a man who found a thorny branch on the road and moved it away. |
| 8 | hadith bukhari:2292 | Allah bersyukur kepadanya dan mengampuninya. | Allah thanked him and forgave him. |
| 9 | hadith muslim:4719 | Kejujuran membimbing kepada kebaikan, dan kebaikan membimbing ke surga… | Honesty leads to goodness, and goodness leads to Paradise… |
| 10 | hadith muslim:4719 | Kalau aku menyalahkan kucing, berarti aku berdusta. Dusta mengantarkan kepada kejahatan. | If I blame the cat, that means I'm lying. Lying leads to wrongdoing. |
| 11 | hadith bukhari:5649 | Rasulullah ﷺ bersabda: orang yang kuat bukanlah yang pandai bergulat… | The Messenger of Allah ﷺ said: the strong person is not the one who is good at wrestling… |
| 12 | hadith bukhari:5649 | …tetapi orang yang dapat menahan dirinya ketika marah. | …but the one who can control himself when he is angry. |
| 13 | hadith muslim:81 | Rasulullah ﷺ bersabda bahwa kita tidak beriman sampai saling menyayangi… | The Messenger of Allah ﷺ said that we do not truly believe until we love one another… |
| 14 | hadith muslim:81 | …dan beliau menunjukkan caranya: sebarkanlah salam di antara kalian. | …and he showed us how: spread salam among yourselves. |
| 15 | hadith muslim:4758 | Rasulullah ﷺ berpesan kepada Abu Dzar: kalau memasak kuah sayur, perbanyaklah airnya… | The Messenger of Allah ﷺ advised Abu Dharr: when you cook a broth, add more water… |
| 16 | hadith muslim:4758 | …dan berikan sebagiannya kepada tetanggamu. | …and give some of it to your neighbors. |
| 17 | hadith muslim:4760 | Nabi ﷺ berpesan: jangan menganggap remeh kebaikan sedikit pun… | The Prophet ﷺ advised: do not look down on any good deed, however small… |
| 18 | hadith muslim:4760 | …walaupun hanya bermanis muka kepada saudaramu ketika bertemu. | …even meeting your brother with a cheerful face. |
| 19 | quran:104:1 | Ayat mana yang menyebut orang yang suka mengumpat dan mencela? | Which ayah talks about people who backbite and mock others? |
| 20 | hadith muslim:4690 | Jadi menyebut yang benar pun, kalau saudara kita tidak suka dibicarakan, itu ghibah. Dan kalau tidak benar, itu dusta… | So even saying something true is ghibah (backbiting) if our brother doesn't like being talked about. And if it isn't true, that's a lie… |
| 21 | quran:104:4-5 | Tunggu! Jangan mau dinasihati anak kecil, Pak! Harta kita yang membuat kita aman dan dihormati. Neraka apa? Memangnya Huthamah itu apa? | Wait! Don't let a little kid tell you what to do! Our wealth keeps us safe and respected. What Hellfire? What is this Huthamah anyway? |
| 22 | quran:104:3 | Ayat mana yang menunjukkan bahwa harta tidak bisa mengekalkan manusia? | Which ayah shows that wealth cannot make a person live forever? |
| 23 | quran:104:3-4 | Benar. Dia mengira hartanya dapat mengekalkannya, tetapi Allah berfirman: sekali-kali tidak! | Right. He thinks his wealth will make him immortal, but Allah says: No! |
| 24 | quran:104:5-6 | Bu Lastri bertanya: apakah Huthamah itu? Ayat mana yang menjawabnya? | Mrs. Lastri asks: what is Huthamah? Which ayah answers it? |
| 25 | quran:104:7-9 | …Api yang membakar sampai ke hati. Ditutup rapat, diikat pada tiang-tiang panjang. Ya Allah… | …A fire that rises up to the hearts. Closed in over them, in long columns. Ya Allah… |
| 26 | quran:103:3 | Ayat mana yang menyebut siapa yang tidak rugi? | Which ayah tells us who is not at a loss? |
| 27 | quran:103:3 | Betul. Orang yang beriman, mengerjakan kebajikan, dan saling menasihati. | Right. Those who believe, do good deeds, and advise each other. |
| 28 | quran:103:2 | Ayat mana yang menunjukkan bahwa manusia benar-benar berada dalam kerugian? | Which ayah shows that people are truly at a loss? |
| 29 | quran:103:2 | Hah? Rugi? Aku? Memangnya hari-hariku sia-sia? | Huh? Losing? Me? Are you saying my days are wasted? |
| 30 | hadith bukhari:5933 | Kesehatan dan waktu luang… Kami punya dua-duanya, dan kami pakai untuk mengganggu orang. | Health and free time… We have both, and we use them to bother people. |
| 31 | quran:102:1 | Surat At-Takatsur mengingatkan kita saat kita sibuk bermegah-megahan: siapa yang hartanya paling banyak, siapa yang pengikutnya paling banyak. | Surah At-Takathur reminds us when we are busy competing for more: who has the most wealth, who has the most followers. |
| 32 | quran:102:1 | Ayat mana yang menyebut bahwa bermegah-megahan telah melalaikan? | Which ayah says that competing for more has distracted us? |
| 33 | quran:102:5 | Ayat mana yang berbunyi: sekiranya kamu mengetahui dengan pasti? | Which ayah says: if you only knew with certainty? |
| 34 | quran:102:5 | Benar. Kalau kita tahu dengan pasti, kita tidak akan lalai. | Right. If we knew for certain, we would not be careless. |
| 35 | quran:102:8 | Ayat mana yang menyebut bahwa pada hari itu kita akan ditanya tentang kenikmatan? | Which ayah says that on that Day we will be asked about the pleasures we were given? |
| 36 | quran:102:8 | …Ditanya tentang kenikmatan. Kami tidak pernah berpikir sejauh itu. | …Asked about the pleasures. We never thought that far ahead. |
| 37 | hadith muslim:5258 | Yang benar-benar menjadi hartaku hanyalah yang kumakan, kukenakan, dan kusedekahkan. Selebihnya kutinggalkan. Lalu buat apa kami saling pamer? | What is truly my wealth is only what I eat, what I wear, and what I give in charity. The rest I leave behind. So why do we show off to each other? |
| 38 | quran:101:4 | Ayat mana yang menggambarkan keadaan manusia pada hari Kiamat? | Which ayah describes how people will be on the Day of Judgment? |
| 39 | quran:101:4 | Betul. Seperti laron yang beterbangan. | Right. Like moths scattered about. |
| 40 | quran:101:5 | …Gunung-gunung seperti bulu yang dihambur-hamburkan. Menakutkan sekali. | …The mountains like fluffed-up wool. That's so scary. |
| 41 | quran:101:6-9 | Tapi kalau hari itu sebesar itu, apa gunanya amal kecilku? Memangnya apa yang diperhitungkan pada hari itu? | But if that Day is so huge, what good are my small deeds? What is counted on that Day, anyway? |
| 42 | quran:101:8 | Ayat mana yang menyebut orang yang ringan timbangan (kebaikan)nya? | Which ayah talks about the one whose scales (of good deeds) are light? |
| 43 | quran:101:6-7 | Ayat mana yang menyebut kehidupan yang memuaskan bagi orang yang berat timbangannya? | Which ayah talks about a pleasant life for the one whose scales are heavy? |
| 44 | quran:101:6-7 | Betul. Berat timbangan kebaikannya, hidupnya memuaskan. | Right. The one whose scales of good deeds are heavy will have a pleasant life. |
| 45 | quran:101:6-7 | Timbangan kebaikan… Aku selalu bilang kebaikan kecil tak ada artinya. Padahal itu yang ditimbang? | Good deeds on the scales… I always said small kind deeds don't mean anything. But those are what get weighed? |
| 46 | hadith bukhari:6188 | Kata Pak Timbang, Nabi ﷺ pernah menyebut dua kalimat yang ringan diucapkan, tetapi berat di timbangan: | Mr. Timbang said the Prophet ﷺ once mentioned two phrases that are light on the tongue but heavy on the scales: |
| 47 | hadith bukhari:6188 | Ringan di lisan, berat di timbangan. Aku bisa mengucapkannya sambil melayani pembeli! Mulai hari ini aku tidak meremehkan kebaikan kecil lagi. | Light on the tongue, heavy on the scales. I can say them while I serve customers! From today I won't look down on small kind deeds anymore. |
| 48 | hadith bukhari:6188 | Kabar baik dari Lembah Timbangan sampai ke desa, {n}. Bu Marni sekarang suka bertasbih sambil menimbang kain. | Good news from Scales Valley has reached the village, {n}. Mrs. Marni now loves saying SubhanAllah while she weighs cloth. |
| 49 | quran:100:4 | Ayat mana yang menyebut kuda yang menerbangkan debu? | Which ayah mentions horses stirring up dust? |
| 50 | quran:100:1-3 | Kuda yang berlari kencang terengah-engah, memercikkan api, menyerang waktu pagi… Itu seperti kudaku! Tapi kenapa surat itu membahas kuda? | Horses racing fast and panting, striking sparks, charging at dawn… That's like my horses! But why does the surah talk about horses? |
| 51 | quran:100:8 | Ayat mana yang menyebut cinta kepada harta yang berlebihan? | Which ayah mentions loving wealth too much? |
| 52 | quran:100:6 | Ayat mana yang menyebut bahwa manusia sangat ingkar kepada Tuhannya? | Which ayah says that mankind is very ungrateful to his Lord? |
| 53 | quran:100:6-10 | …Sangat ingkar kepada Tuhannya. Cintanya kepada harta berlebihan. Apa yang tersimpan di dalam dada dikeluarkan… | …Very ungrateful to his Lord. His love of wealth is too strong. What is hidden in the chests is brought out… |
| 54 | quran:14:7 | Allah berfirman tentang bersyukur dalam ayat ini, Pak: | Allah speaks about being grateful in this ayah, sir: |
| 55 | quran:1 | {n}, kali ini Kakek mau kamu belajar satu surat yang paling penting. Kamu membacanya di setiap rakaat salat. | {n}, this time Grandpa wants you to learn one very important surah. You read it in every rak'ah of your prayer. |
| 56 | quran:1:4 | Ayat mana yang menyebut Allah sebagai Pemilik hari pembalasan? | Which ayah calls Allah the Sovereign of the Day of Recompense? |
| 57 | quran:1:4 | Betul. Allah Pemilik hari pembalasan. | Right. Allah is the Sovereign of the Day of Recompense. |
| 58 | quran:1:5 | Ayat mana yang berbunyi: hanya kepada Engkaulah kami menyembah dan memohon pertolongan? | Which ayah says: It is You we worship and You we ask for help? |
| 59 | quran:1:6 | Ayat mana yang berisi permohonan: tunjukilah kami jalan yang lurus? | Which ayah has the request: Guide us to the straight path? |
| 60 | quran:1:6 | Tunjukilah kami jalan yang lurus… Itulah yang kami butuhkan. Mari kita berdoa bersama. | Guide us to the straight path… That's what we need. Let's make dua together. |
| 61 | hadith muslim:598 | Rasulullah ﷺ bersabda tentang salat tanpa Al-Fatihah, lalu menyampaikan firman Allah tentang pembagian salat antara Allah dan hamba-Nya. Ketuk 'Lihat lengkap' untuk membaca seluruhnya: | The Messenger of Allah ﷺ spoke about a prayer without Al-Fatihah, then told us what Allah said about dividing the prayer between Allah and His servant. Tap 'See full text' to read all of it: |
| 62 | quran:113:1-2 | Ingat Al-Falaq: kita berlindung kepada Allah dari kejahatan. Sekarang Juragan Tono sedang mencarimu! | Remember Al-Falaq: we seek refuge in Allah from evil. Now Boss Tono is looking for you! |
| 63 | quran:110:3 | Hebat! Ingat An-Nasr: saat menang, kita bertasbih memuji Allah dan memohon ampun. Jangan sombong, ya! | Great job! Remember An-Nasr: when we win, we glorify Allah with praise and ask Him for forgiveness. Don't be proud, okay? |
| 64 | quran:107:2-3 | Ingat Al-Ma'un: jangan menghardik anak yatim, dan ajak orang memberi makan orang miskin. | Remember Al-Ma'un: don't push orphans away, and encourage people to feed the poor. |
| 65 | quran:114:1-3 | Jadi kita berlindung kepada Tuhan manusia, Raja manusia, sembahan manusia… | So we seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind… |
| 66 | quran:114:4-6 | …dari kejahatan bisikan setan yang bersembunyi, yang membisikkan ke dalam dada manusia, dari golongan jin dan manusia! | …from the evil of the whispering of Satan who hides away, who whispers into the chests of mankind, from among the jinn and mankind! |
| 67 | quran:113:1 | MasyaAllah. Kita berlindung kepada Tuhan yang menguasai waktu subuh… | MashaAllah. We seek refuge in the Lord of daybreak… |
| 68 | quran:113:2-5 | …dari kejahatan makhluk-Nya, dari malam yang gelap gulita, dari penyihir yang meniup buhul-buhul, dan dari orang yang dengki. | …from the evil of what He created, from the night when it is pitch dark, from the witches who blow on knots, and from the one who envies. |
| 69 | quran:112:1-2 | Sekarang aku tahu! Allah itu Esa, tempat bergantung segala sesuatu. | Now I know! Allah is One, the Eternal Refuge that everything depends on. |
| 70 | quran:112:3-4 | Allah tidak beranak dan tidak diperanakkan, dan tidak ada seorang pun yang setara dengan-Nya. | Allah has no child and was not born, and there is no one equal to Him. |
| 71 | quran:111:1-2 | Abu Lahab memusuhi Nabi yang mengajak kepada kebaikan. Hartanya dan apa yang ia usahakan tidak berguna baginya. | Abu Lahab was an enemy of the Prophet, who called people to goodness. His wealth and what he gained did not help him. |
| 72 | quran:111:3-4 | Kelak ia masuk ke dalam api yang bergejolak. Begitu pula istrinya, si pembawa kayu bakar, yaitu penyebar fitnah. | He will enter a blazing Fire. So will his wife, the carrier of firewood, meaning the one who spread slander. |
| 73 | none | Sekarang aku ikut mengaji bersama Pak Ustaz setiap malam Jumat. | Now I join the Qur'an study with the Ustaz every Thursday night (the eve of Friday). |
| 74 | quran:110:1-2 | Saat datang pertolongan Allah dan kemenangan, dan orang-orang berbondong-bondong masuk agama Allah… | When the victory of Allah and the conquest come, and people enter the religion of Allah in crowds… |
| 75 | quran:110:3 | …kita bertasbih dengan memuji Tuhan dan memohon ampun kepada-Nya. Dia Maha Penerima tobat. | …we exalt Him with praise of our Lord and ask His forgiveness. Indeed, He is ever Accepting of repentance. |
| 76 | quran:110:3 | Ingat ya, saat menang kita bertasbih dan beristighfar. | Remember, when we win, we glorify Allah and ask His forgiveness. |
| 77 | quran:110:3 | Benar! Bertasbih, memuji Allah, dan memohon ampun. | Right! Exalt Allah, praise Him, and ask His forgiveness. |
| 78 | quran:109:2-5 | Jadi kita katakan: aku tidak akan menyembah apa yang kamu sembah, dan kamu bukan penyembah apa yang aku sembah. | So we say: I will not worship what you worship, and you are not worshippers of what I worship. |
| 79 | quran:109:6 | Untukmu agamamu, dan untukku agamaku. Kita tetap bersikap baik kepada semua orang, tapi ibadah kita hanya untuk Allah. | For you is your religion, and for me is my religion. We are still kind to everyone, but our worship is only for Allah. |
| 80 | quran:109:6 | Untukmu agamamu, untukku agamaku. Tapi kita tetap berteman baik! | For you is your religion, and for me is my religion. But we're still good friends! |
| 81 | quran:109:6 | Iya: untukmu agamamu, untukku agamaku. | Yes: for you is your religion, and for me is my religion. |
| 82 | quran:108:1 | Sesungguhnya Allah telah memberi nikmat yang banyak! | Indeed, Allah has given so many blessings (al-Kawthar)! |
| 83 | quran:108:1 | Benar! Allah sudah memberi nikmat yang banyak. | Right! Allah has given so many blessings. |
| 84 | quran:108:1 | Ayat mana yang mengingatkanku bahwa Allah sudah memberi banyak nikmat? | Which ayah reminds me that Allah has already given so many blessings? |
| 85 | quran:108:2-3 | Maka kita laksanakan salat karena Allah dan berkurban. Dan orang yang membenci Nabi, dialah yang terputus. | So we pray to our Lord for Allah alone and offer a sacrifice. And the one who hates the Prophet, he is the one cut off. |
| 86 | quran:108:1-2 | Nikmat Allah itu banyak sekali. Aku bersyukur dengan salat. | Allah's blessings are so many. I give thanks by praying. |
| 87 | quran:107:1-3 | Hmm… jadi orang yang mendustakan agama itu adalah yang menghardik anak yatim, dan tidak mengajak memberi makan orang miskin. | Hmm… so the one who denies the Recompense is the one who drives away the orphan, and does not encourage feeding the poor. |
| 88 | quran:107:4-7 | Dan celakalah orang yang salat tapi lalai terhadap salatnya, yang berbuat riya, dan enggan memberi bantuan. | And woe to those who pray but are heedless of their prayer, who show off, and who hold back simple help. |
| 89 | quran:107:2 | Ayat mana yang membahas orang yang menghardik anak yatim, seperti yang kulakukan? | Which ayah talks about people who drive away orphans, like I did? |
| 90 | quran:107:7 | Satu lagi, {n}. Ayo kita jangan enggan membantu sesama. Mulai sekarang kamu bisa membantu memperbaiki rumah warga di kampung, kalau kamu sudah paham surat mereka. Cari tanda BANTU di atas rumah! | One more thing, {n}. Let's never hold back from helping others. From now on you can help fix up villagers' houses, once you understand their surah. Look for the HELP sign above the houses! |
| 91 | quran:106:1-2 | Dulu suku Quraisy biasa berdagang dengan perjalanan di musim dingin dan musim panas. | Long ago, the Quraysh tribe used to trade on journeys in winter and summer. |
| 92 | quran:106:3-4 | Maka hendaklah mereka menyembah Tuhan pemilik rumah ini, Ka'bah: Dia yang memberi mereka makan dari kelaparan dan mengamankan mereka dari ketakutan. | So let them worship the Lord of this House, the Ka'bah: He who fed them, saving them from hunger, and made them safe, saving them from fear. |
| 93 | quran:106:4 | Benar. Allah yang memberi makan dari kelaparan dan rasa aman dari ketakutan. | Right. Allah feeds us, saving us from hunger, and makes us safe from fear. |
| 94 | quran:105:1-2 | Dulu pasukan bergajah datang untuk menghancurkan Ka'bah. Tapi Allah menjadikan tipu daya mereka sia-sia. | Long ago, an army with elephants came to destroy the Ka'bah. But Allah made their plan come to nothing. |
| 95 | quran:105:2 | Ya! Allah menjadikan tipu daya mereka sia-sia. | Yes! Allah made their plan come to nothing. |
| 96 | quran:105:3-5 | Allah mengirim burung yang berbondong-bondong, melempari mereka dengan batu dari tanah liat yang dibakar, sampai mereka seperti daun yang dimakan ulat. | Allah sent birds in flocks, striking them with stones of hard baked clay, until they were like eaten straw. |
| 97 | quran:105:5 | Daun-daun bisa habis seperti daun yang dimakan ulat, persis di akhir Surat Al-Fil. | Our leaves could end up like eaten straw, just like at the end of Surah Al-Fil! |
| 98 | quran:114:4 | Iya! Bisikan itu dari setan yang bersembunyi. Aku berlindung kepada Allah darinya. | Yes! That whisper comes from the whisperer who hides away, the devil. I seek refuge in Allah from it. |
| 99 | quran:113:3 | Benar. Kita berlindung kepada Allah dari kejahatan malam yang gelap gulita. | Right. We seek refuge in Allah from the evil of the darkness when it settles. |
| 100 | quran:112:3 | Tepat! Allah tidak beranak dan tidak diperanakkan. | Exactly! Allah neither begets nor is born. |
| 101 | quran:111:2 | Ya… harta dan usaha Abu Lahab tidak berguna baginya. | Yes… Abu Lahab's wealth and what he gained did not help him. |
| 102 | quran:108 | Kata Ibu, Allah menghibur Nabi Muhammad saat beliau diejek, dengan Surat Al-Kautsar. Ayo kita pelajari! | Mom says that when Prophet Muhammad was mocked, Allah comforted him with Surah Al-Kautsar. Let's learn it! |
| 103 | sources | terjemah per kata Bahasa Indonesia dari Quran.com (dataset ihzaa/quran-json-indopak-tajweed), dicek silang dengan basis data quranterjemah.com. Pada 109:5 dan 107:3 pemenggalan kata di sumber bergeser, sudah diperbaiki manual. Kata yang dirapikan ditandai di tab Cek arti. | Indonesian word-by-word translation from Quran.com (dataset ihzaa/quran-json-indopak-tajweed), cross-checked with the quranterjemah.com database. At 109:5 and 107:3 the word split in the source was shifted; we fixed it by hand. Tidied words are marked in the Check meanings tab. |
| 104 | sources | Kementerian Agama RI, melalui Quran.com. | Ministry of Religious Affairs of the Republic of Indonesia, via Quran.com. |

## Hadis dalam bahasa Inggris (2026-12-08)
Dalam mode bahasa Inggris, kartu hadis dan pilihan jawaban di cerita Akhlak dan Perjalanan Dagang menampilkan terjemahan Inggris. Sumber: **fawazahmed0/hadith-api** (domain publik), edisi `eng-bukhari` / `eng-muslim`. Penomoran Lidwa berbeda dari edisi Inggris, jadi setiap hadis **dicocokkan lewat teks Arabnya** (bukan nomornya): teks Arab Lidwa dibandingkan dengan edisi Arab `ara-bukhari1` / `ara-muslim1` yang bernomor sama dengan edisi Inggris; nilai kecocokan (Jaccard kata) ada di tabel. Isi matan Inggris sudah dibandingkan dengan matan Indonesia, semuanya sama maknanya. Disimpan di tabel `sources` (kolom `english`, `english_ref`, `english_attribution`, `english_note`; migrasi `20261208090000_sources_english.sql`) dan disalin ke `source_rows`.
- **Bukhari 201:** catatan penerjemah "(1 Sa` = [??] Mudds)" rusak di sumber dan bukan bagian hadis, jadi dihilangkan (dicatat di `english_note`).
- **muslim:5258:** dua kandidat berdekatan (Book 55 no. 4 dan 5); dipilih no. 4 karena memuat matan lengkap (no. 5 hanya "seperti hadis Hammam").
- Rujukan Muslim memakai *book & hadith* (sama dengan in-book reference sunnah.com); rujukan Bukhari memakai nomor sunnah.com.

| # | Lidwa | edisi Inggris | cocok | teks Inggris (awal) |
|---|---|---|---|---|
| 1 | `bukhari:194` | Sahih al-Bukhari 201 | 0.926 | Narrated Anas:The Prophet (ﷺ) used to take a bath with one Sa` up to five Mudds of water and used to perform ablution with one Mudd of water… |
| 2 | `bukhari:5514` | Sahih al-Bukhari 5971 | 0.854 | Narrated Abu Huraira:A man came to Allah's Messenger (ﷺ) and said, "O Allah's Messenger (ﷺ)! Who is more entitled to be treated with the bes… |
| 3 | `bukhari:2292` | Sahih al-Bukhari 2472 | 0.794 | Narrated Abu Huraira:Allah's Messenger (ﷺ) said, "While a man was on the way, he found a thorny branch of a tree there on the way and remove… |
| 4 | `bukhari:5649` | Sahih al-Bukhari 6114 | 0.906 | Narrated Abu Huraira:Allah's Messenger (ﷺ) said, "The strong is not the one who overcomes the people by his strength, but the strong is the … |
| 5 | `bukhari:5933` | Sahih al-Bukhari 6412 | 0.892 | Narrated Ibn `Abbas:The Prophet (ﷺ) said: "There are two blessings that many people are deceived into losing: health and free time… |
| 6 | `bukhari:6188` | Sahih al-Bukhari 6682 | 0.938 | Narrated Abu Huraira:Allah's Messenger (ﷺ) said, "(The following are) two words (sentences or utterances) that are very easy for the tongue … |
| 7 | `muslim:4719` | Sahih Muslim, Book 45, Hadith 134 | 0.822 | Abdullah reported Allah's Messenger (ﷺ) as saying:Truth leads one to Paradise and virtue leads one to Paradise and the person tells the trut… |
| 8 | `muslim:81` | Sahih Muslim, Book 1, Hadith 101 | 0.66 | Abu Huraira reported:The Messenger of Allah (may peace and blessing be upon him) observed: You shall not enter Paradise so long as you do no… |
| 9 | `muslim:4758` | Sahih Muslim, Book 45, Hadith 185 | 0.805 | Abu Dharr reported Allah's Messenger (ﷺ) as saying:Abu Dharr, when you prepare the broth, add water to that and give that (as a present) to … |
| 10 | `muslim:4760` | Sahih Muslim, Book 45, Hadith 187 | 0.895 | Abu Dharr reported:Allah's Apostle (ﷺ) said to me: Don't consider anything insignificant out of good things even if it is that you meet your… |
| 11 | `muslim:4690` | Sahih Muslim, Book 45, Hadith 91 | 0.913 | Abu Huraira reported Allah's Messenger (ﷺ) as saying:Do you know what is backbiting? They (the Companions) said: Allah and His Messenger kno… |
| 12 | `muslim:5258` | Sahih Muslim, Book 55, Hadith 4 | 0.6 | Mutarrif reported on the authority of his father:I came to Allah's Apostle (ﷺ) as he was reciting:" Abundance diverts you" (cii. 1). He said… |
| 13 | `muslim:598` | Sahih Muslim, Book 4, Hadith 41 | 0.671 | Abu Huraira reported:The Apostle of Allah (ﷺ) said: If anyone observes prayer in which he does not recite Umm al-Qur'an, It is deficient [he… |

## Al-Fatihah sebagai quest pertama (2026-12-08)
Pemain baru sekarang memulai dengan Al-Fatihah, sebelum An-Nas.
- **Ceritanya:** Adik (adik pemain, yang sama dengan Adik di kejadian menyiram) bertanya mengapa Al-Fatihah dibaca di setiap rakaat. Pemain belajar artinya kata per kata. Di akhir, Kakek Umar mengutip hadis dan menjelaskan kata *rabb*, lalu memberi benih pertama (padi). **Sejak 2026-12-28** kalimat 5–8 dan 10 diucapkan pemain, bukan Kakek (lihat bagian terakhir).
- **Data surat:** `js/fatihah.js`, salinan persis `content/dagang/surah-1.json` (terjemah Kemenag, arti per kata Quran.com, sudah ditinjau). Pembagian 1–4 | 5–7 mengikuti hadis `muslim:598`.

| # | tokoh | kalimat | sumber / catatan |
|---|---|---|---|
| 1 | Adik | "…aku membaca Al-Fatihah cepat-cepat." · "Memangnya artinya apa sih, Kak?" | cerita, tanpa sumber |
| 2 | Adik | "Oh, jadi di awal kita memuji Allah: segala puji bagi Allah, Tuhan seluruh alam, Yang Maha Pengasih, Maha Penyayang, Pemilik hari pembalasan." | merangkum terjemah Kemenag QS 1:2–4 |
| 3 | Adik | "Lalu kita berjanji: hanya kepada-Mu kami menyembah, dan hanya kepada-Mu kami mohon pertolongan. Terakhir kita meminta ditunjukkan jalan yang lurus." | merangkum terjemah Kemenag QS 1:5–6 |
| 4 | Adik | "Berarti aku tidak boleh membacanya cepat-cepat lagi. Aku kan sedang berbicara kepada Allah!" | **mohon dicek:** kesimpulan anak dari hadis `muslim:598` |
| 5 | Kakek | "Rasulullah ﷺ mengabarkan bahwa saat kita membaca Al-Fatihah dalam salat, Allah menjawab." | merangkum `muslim:598` (HR. Muslim no. 598 Lidwa = Sahih Muslim 395) |
| 6 | Kakek | "Apabila seorang hamba berkata, 'Segala puji bagi Allah Rabb semesta alam.' Maka Allah berkata, 'HambaKu memujiKu.'" | **kutipan persis** terjemah Lidwa `muslim:598` |
| 7a | Kakek | "Di ayat itu ada dua kata yang kita ucapkan di setiap rakaat: al-ḥamdu dan Rabb. Kakek ceritakan Rabb dulu, ya." (2026-12-09) | pengantar, merujuk QS 1:2 |
| 7 | Kakek | "Ulama bahasa Al-Qur'an, ar-Rāghib al-Aṣfahānī, menjelaskan bahwa asal kata Rabb adalah tarbiyah: menumbuhkan sesuatu sedikit demi sedikit, sampai sempurna." | ar-Rāghib, *al-Mufradāt fī Gharīb al-Qur'ān*: الرَّبُّ في الأصل: التربية، وهو إنشاء الشيء حالًا فحالًا إلى حدّ التمام. Dikutip sama oleh beberapa sumber, tapi **halaman edisi cetaknya mohon dicek**. |
| 8 | Kakek | "…Padi juga tumbuh sedikit demi sedikit. Begitulah Allah, Rabb seluruh alam, merawat dan menumbuhkan kita, tahap demi tahap." | **mohon dicek:** renungan dari makna *rabb* di atas (bukan tafsir atas kejadian tertentu) |
| 9 | soal | "Ayat mana yang berisi permintaan kita kepada Allah?" → ayat 6 "Tunjukilah kami jalan yang lurus." | terjemah Kemenag QS 1:6 |

**Bahasa Inggris:** ayat memakai Saheeh International. Kalimat 6 memakai edisi Inggris hadis yang sama (Sahih Muslim, Book 4, Hadith 41).

### Panen padi pertama: Rabb dan al-ḥamdu (2026-12-09)
**Disetujui ustaz (2026-12-09, disampaikan Ricky)**, termasuk kalimat 7a dan 10–16.
Ricky: cerita Al-Fatihah memuat pesan dua video promo (*rabb* dan *ḥamd*), keduanya dari QS 1:2. Kakek menjanjikan "teka-teki al-ḥamdu" saat memberi benih (kalimat 10). Selama padi tumbuh, pagi hari mengingatkan makna *Rabb* (11). Sebelum panen padi pertama, muncul pelajaran singkat tiga langkah (`hamdHarvest` di `js/lesson.js`, teks di `HAMD_HARVEST` di `js/data.js`), sekali saja, bisa maju-mundur.

| # | tempat | kalimat | sumber / catatan |
|---|---|---|---|
| 10 | Kakek (benih) | "Al-ḥamdu? Kakek ceritakan saat padimu dipanen nanti. Ada teka-tekinya!" | cerita |
| 11 | pagi hari | "Lihat, padimu tumbuh sedikit lagi. Begitulah makna Rabb: menumbuhkan sedikit demi sedikit." · "Padimu sudah menguning! … Kakek mau menceritakan al-ḥamdu." | mengulang ar-Rāghib (kalimat 7) |
| 12 | soal Rabb | "Jadi Rabb artinya…?" Benar: "Yang menumbuhkan dan merawat, sedikit demi sedikit, sampai sempurna". Salah: "…jadi sekaligus, dalam sekejap" · "Yang menanam, lalu meninggalkannya". Setelah benar: "Begitulah Allah, Rabb seluruh alam: menumbuhkan padimu, dan menumbuhkan kita, sedikit demi sedikit." | ar-Rāghib (kalimat 7). **Mohon dicek:** pilihan salah sengaja dibuat jelas salah dan **tidak** memakai makna *rabb* lain yang sahih (pemilik, tuan, pengatur), supaya tidak ada makna benar yang dinilai salah. Kalimat "Rabb itu terus merawat, tidak meninggalkan" juga mohon dicek. |
| 13 | soal ḥamd | "Ḥamd itu pujian. Tapi pujian bisa bohong, lho! Mana yang paling mirip ḥamd?" Benar: memeluk Ibu, "Enak sekali, Bu. Terima kasih!" Salah: memuji masakan supaya tidak dimarahi ("pujian basa-basi, ada maunya"); memuji mobil lewat ("pujian saja (madḥ) … tidak ada terima kasihnya"). | Perumpamaan buatan kami untuk makna kata: ḥamd = pujian yang disertai cinta (Ibnul Qayyim) dan sekaligus terima kasih (Ibnu Katsir, tafsir QS 1:2). **Mohon dicek:** apakah wajar memakai pujian kepada Ibu sebagai contoh makna kata *ḥamd* (lalu kalimat 15 menegaskan bahwa *al*-ḥamdu, segala pujian, milik Allah). |
| 14 | tiga kartu | MADḤ = pujian saja. Mobil bagus pun bisa dipuji. · SYUKUR = tindakanmu setelah menerima sesuatu. · ḤAMD = pujian dengan cinta, sekaligus terima kasih. · "Ibnu Katsir, tafsir QS. Al-Fatihah ayat 2 · Ibnul Qayyim" | Sama dengan video `docs/promo/hikma-hamd-short.md` (sumber dan status di sana). Ibnul Qayyim: فالإخبار عن محاسن الغير إما أن يكون إخبارًا مجردًا من حبٍّ وإرادة، أو مقرونًا بحبه وإرادته (dikutip *Mawsū'at al-Akhlāq*, **halaman kitab mohon dicek**). Syukur disederhanakan sesuai keputusan Ricky. |
| 15 | Kakek | "Al-ḥamdu lillāh: segala pujian seperti itu milik Allah, Rabb seluruh alam, yang menumbuhkan padimu sedikit demi sedikit." · "Jadi alḥamdulillāh bukan basa-basi. Ucapkan dengan cinta, sambil berterima kasih kepada Allah." | renungan dari QS 1:2 dan kalimat 13–14 |
| 16 | hadis | Rasulullah ﷺ bersabda: "…alhamdulillah memenuhi timbangan…" HR. Muslim no. 328 (penomoran Lidwa) | **kutipan persis** dari `muslim:328` di `sources` (dicek oleh `tests/fatihah-hamd.mjs`). Inggris: "…al-Hamdu Lillah (all praise and gratitude is for Allah alone) fills the scale…", Sahih Muslim 223 (edisi Inggris fawazahmed0/hadith-api, cocok dengan teks Arab). |

## Pembuka baru, Kakek Umar, dan cerita Al-Falaq (2026-12-28) — BELUM ditinjau ustaz
Latar (Ricky): sebelum ada TV, radio, dan internet. Desa jauh dari kota, jadi warga tidak bisa belajar Islam sendiri. Ayah dan ibu pemain, yang mengenalkan Islam ke desa, meninggal karena kecelakaan lima tahun sebelum permainan mulai. Selama itu pemain dan adiknya (**Ara**) belajar di pesantren, dan mushola tidak terawat.

**Kakek Umar** bukan kakek kandung. Ia orang desa yang dulu membantu pekerjaan ayah dan ibu, dan baru sedikit belajar agama. Penjelasan agama yang dulu ia ucapkan sekarang datang dari pemain, dari Buku Makna, atau dari ingatan warga tentang ayah dan ibu ("Dulu ayahmu pernah bilang…"). Isi hadis dan makna *Rabb* tidak berubah, hanya pengucapnya. Contoh "mobil bagus" di pelajaran *ḥamd* menjadi "kuda bagus".

| tempat | kalimat | sumber / catatan |
|---|---|---|
| Pesantren, 5 tahun lalu | Ustaz Hamid: "Innā lillāhi wa innā ilaihi rāji'ūn. Sesungguhnya kami milik Allah dan kepada-Nyalah kami kembali." | dari terjemah Kemenag `quran:2:156` |
| Mushola, halaman pertama Buku Makna | "InsyaAllah Mushola ini, dan anak-anak kami [nama] & Ara, jadi amal jariyah kami. Amin..." | teks Ricky; kartu `muslim:3084` |
| Mushola | "Amal yang pahalanya terus mengalir, walaupun orangnya sudah meninggal." · "Kita jadi anak yang saleh, dan selalu mendoakan mereka." | penjelasan anak-anak untuk `muslim:3084`. **Mohon dicek:** catatan itu menyebut *anak* sebagai amal jariyah, sedangkan hadis menyebut sedekah jariyah dan anak saleh sebagai dua hal terpisah |
| Mushola | "Apa kita bisa berkumpul lagi dengan Ayah dan Ibu?" → "Semoga Allah mengumpulkan kita semua di surga, Dik. Kita berusaha dan terus berdoa, ya." | kartu `quran:52:21`; sengaja "semoga", bukan janji pasti |
| Mushola | Janji pemain: "berusaha jadi orang baik yang suka menolong" dan "selalu dekat dengan Ara, supaya Ara bisa mencontoh yang baik dariku" | cerita |

| cerita | ayat yang diulang | kartu | **mohon dicek** |
|---|---|---|---|
| 113-1 Suara di Balik Jendela | Al-Falaq 1 dan 3 | `bukhari:4630` | "Malamnya memang tetap gelap. Tapi kita berlindung kepada Allah, Tuhan yang menguasai subuh. Jadi kita tidak menghadapinya sendirian." dan hubungannya dengan subuh di akhir cerita (renungan dari ayat 1 dan 3) |
| 113-2 Bunga yang Paling Tinggi | Al-Falaq 5 | `quran:4:32`, `bukhari:12` | "Rasa iri bisa datang kepada siapa saja. Tapi jangan diikuti sampai merugikan orang lain. Kalau rasa itu datang, mintalah kepada Allah." (bacaan tingkat anak untuk *apabila dia dengki*) |

Ayat 4 (sihir) sengaja tidak diberi cerita; artinya tetap diajarkan di pelajaran suratnya.

## Cerita Al-Ikhlas (2026-12-28) — BELUM ditinjau ustaz
Gagasan 112-1 dari Ricky: Mira putus asa karena ibunya sakit, lalu ingin berdoa kepada ayah dan ibu pemain di makam mereka.

| cerita | ayat yang diulang | kartu | **mohon dicek** |
|---|---|---|---|
| 112-1 Hanya kepada Allah | Al-Ikhlas 1–2 | `muslim:1620`, `muslim:4084`, `muslim:4062` | (a) "Islam melarang kita berdoa kepada orang yang sudah meninggal, walaupun mereka orang baik." (b) "Kita yang mendoakan mereka, bukan meminta kepada mereka." (c) Ziarah kubur boleh, dan doanya tetap kepada Allah. (d) "Dokter dan obat hanya jalan. Yang menyembuhkan itu Allah." (e) Ibu sembuh di akhir cerita. Supaya anak tidak mengira doa pasti langsung dikabulkan, sebelumnya ada: "Kita terus berobat dan terus berdoa, Dodi. Apa pun yang terjadi, Allah tempat kita berharap." |
| 112-2 Pertanyaan Anton | Al-Ikhlas 3 dan 4 | `quran:42:11`, `bukhari:3034`, `bukhari:6827` | (a) "Allah tidak diciptakan. Allah yang menciptakan segala sesuatu." (b) Apakah `bukhari:3034` cocok untuk anak kecil? (c) "Tentang Allah, kita hanya mengatakan apa yang Allah dan Rasul-Nya ajarkan." |

Di Desa sekarang ada makam ayah dan ibu (tanpa tulisan). Kalau diketuk: "Makam Ayah dan Ibu. Kamu berdoa: ya Allah, ampunilah dan sayangilah mereka." Doa ini kalimat kami sendiri, bukan kutipan. **Mohon dicek** juga bentuk makam dan bunga di atasnya.

## Cerita An-Nasr sampai Al-Fil, dan perubahan Al-Fatihah (2026-12-28) — BELUM ditinjau ustaz
Daftar cerita disetujui Ricky. Semua kartu disalin persis dari `sources` (`content/cerita/sumber.json`). Kalau sanadnya panjang, kartu mulai dari isi hadis (`mulai`, `sampai` di berkas cerita); teks lengkap ada di "Lihat lengkap". Bab "Akhlak Seorang Muslim" dihapus karena temanya sudah masuk ke cerita-cerita ini.

| cerita | ayat yang diulang | kartu | **mohon dicek** |
|---|---|---|---|
| 1-1 Siapa yang Menjaga Kita? | Al-Fatihah 2–3 | `muslim:598` | (a) ar-Rāghib al-Aṣfahānī "ulama bahasa sekitar seribu tahun yang lalu" (wafat sekitar awal abad ke-5 atau ke-6 H; ulama berbeda pendapat). (b) "Rabb: ra-ba-ba. Tarbiyah: ra-ba-wa, yang dekat dengan arti tumbuh." Akar katanya memang berbeda; ar-Rāghib menghubungkan maknanya. (c) Renungan Ricky: "waktu kita sedang susah, Allah juga sedang menumbuhkan kita". Pemain menjawab "Kakak percaya begitu", bukan tafsir atas kejadian tertentu |
| 1-2 Sedih, tapi Tidak Tahu Kenapa | Al-Fatihah 5, 6–7 | `muslim:4816` | "Kita minta ditunjukkan jalan orang-orang yang diberi nikmat. Jadi waktu sedih pun, kita tetap melangkah ke hal yang baik untuk kita." (bergerak, menolong, belajar, salat) |
| 110-1 Desa yang Kalah | An-Nasr 1–2 | `quran:31:18` | An-Nasr tentang kemenangan yang Allah berikan kepada Rasulullah ﷺ; di sini dipakai untuk kemenangan kecil: "Allah yang menolong kita" |
| 110-2 Nama di Piala | An-Nasr 3 | `bukhari:775` | "Waktu menang, kita mudah lupa bahwa semuanya dari Allah." |
| 109-1 Kalau Kamu Temanku | Al-Kafirun 2 dan 4 | – | Teman beda agama (Jati), agamanya tidak disebut. Ayat 1 sengaja tidak dibacakan di depan Jati. "Ibadah bukan mainan yang bisa ditukar. Kita hanya menyembah Allah." |
| 109-2 Atap Rumah Jati | Al-Kafirun 6 | `quran:60:8`, `bukhari:2427` | "Ibadah kita tidak dicampur. Tapi berbuat baik kepada Jati tetap boleh." Hadis Asma' tentang ibunya dipakai untuk teman (**mohon dicek** kesesuaiannya) |
| 108-1 Kebun yang Kecil | Al-Kautsar 1 | `quran:16:18`, `muslim:1741` | "Ayat ini untuk Nabi Muhammad ﷺ. Kita juga diberi Allah banyak nikmat." Ayat 3 sengaja tidak dipakai untuk anak yang mengejek |
| 108-2 Disuruh Ibu Lagi | Al-Kautsar 2 | `bukhari:5514` | "Kita salat karena Allah, bukan supaya cepat selesai." |
| 107-1 Wajah Pak Darto | Al-Ma'un 1–2 | `muslim:4760`, `bukhari:5546` | Pemain berkata "Aku dan Ara juga yatim" (disetujui Ricky) |
| 107-2 Kalau Ada yang Melihat | Al-Ma'un 4–7 | `bukhari:2292` | (a) "Kalau supaya dilihat orang, itu namanya riya." (b) Terjemah Lidwa: "Kemudian dia bersyukur kepada Allah", sedangkan teks Arabnya فَشَكَرَ اللَّهُ لَهُ. Teks tidak kami ubah |
| 107-3 Sop Bu Rahma | Al-Ma'un 3 | `muslim:4758` | "Kita diajak saling mengingatkan untuk memberi makan orang miskin." |
| 106-1 Beras yang Basah | Quraisy 1–2 | `quran:28:78`, `muslim:147` | Budi dibandingkan dengan Karun: "Ia juga berkata begitu." |
| 106-2 Sumur yang Hampir Kering | Quraisy 3–4 | `quran:7:31`, `bukhari:194` | "Makanan, air, dan rasa aman itu dari Allah. Kita menyembah-Nya, dan kita jaga pemberian-Nya." |
| 106-3 Sekar Belum Pulang (2026-12-29) | Quraisy 4 | `bukhari:2262` | "Betul. Allah yang memberi rasa aman." · "Rasulullah ﷺ mengajarkan kita membantu kebutuhan saudara kita." Kartu mulai dari "Seorang muslim adalah saudara" |
| 105-1 Siapa yang Paling Kuat? | Al-Fil 1–2 | `bukhari:5649` | "Mereka kuat, tapi memakai kekuatannya untuk merusak. Akhirnya sia-sia." |
| 105-2 Salam untuk Bondan | Al-Fil 3–5 | `muslim:81` | "Pasukan itu datang untuk menghancurkan Ka'bah. Bondan bukan mereka. Dia masih bisa berubah." |

## Pembuka: tahun-tahun bahagia bersama Ayah dan Ibu (2026-12-29) — BELUM ditinjau ustaz
Adegan kenangan sebelum surat dari Pak Umar (`js/prolog.js`). Kakek Umar sekarang dipanggil **Pak Umar**; dia menyebut dirinya "Bapak".

| Adegan | Kalimat | Sumber |
|---|---|---|
| Mata Air, menanam mangga | "Kata Rasulullah ﷺ, tanaman kita yang dimakan orang, burung, atau hewan menjadi sedekah bagi kita." | menceritakan kembali `bukhari:2152` (juga `muslim:2901`, `muslim:2903`); tidak ada kartu sumber di adegan ini. **Mohon dicek** kalimatnya |
| Rumah di kota | "…belum ada yang mengajarkan Al-Qur'an" di kampung itu | cerita, tanpa sumber |
| Mushola | "Satu ayat sehari, pelan-pelan. Saya juga masih terus belajar." | cerita, tanpa sumber |

## Adab di pintu rumah orang, dan jalan harian warga (2026-12-29) — BELUM ditinjau ustaz
- **Di pintu:** pemain mengetuk, memberi salam, dan dijawab sebelum masuk, sekali sehari untuk setiap rumah (`js/farm.js`, `enterDoor()`). Dasarnya `quran:24:27`; ayatnya tidak ditampilkan.
- **Azan Magrib:** warga berjalan ke mushola dan salat bersama (`js/jadwal.js`). Kalimat warga di jalan dan di warung kopi adalah cerita, tanpa sumber.

## Mengaji di mushola setiap 7 hari (2026-12-30, belum ditinjau ustaz)
File: `js/mengaji.js`. Pemain mengajar anak-anak desa, satu huruf setiap pertemuan, dari "catatan Ustaz Hamid". Tidak ada ayat atau hadis yang diterjemahkan sendiri; semua kata yang dibaca diambil dari 11 surat di game. **Mohon ustaz memeriksa penjelasan cara membaca huruf (makhraj dan sifat) di bawah ini**, karena ditulis tanpa kutipan sumber.

| huruf | penjelasan di game |
|---|---|
| ح (ḥa) | Ḥa keluar dari tengah tenggorokan. Napasnya terasa hangat dan bersih, seperti waktu kita meniup kaca supaya berembun. Ha yang biasa (ه) keluar dari tempat yang lebih dalam. |
| ع ('ain) | 'Ain keluar dari tengah tenggorokan, tempat yang sama dengan ḥa, tetapi bersuara. Hamzah (ء) keluar dari pangkal tenggorokan, seperti a di awal kata "ayam". |
| ص (ṣad) | Ṣad dan sin (س) sama-sama mendesis. Bedanya, waktu membaca ṣad pangkal lidah terangkat, jadi bunyinya tebal. Sin dibaca tipis. |
| ق (qaf) | Qaf keluar dari pangkal lidah yang paling belakang, dan bunyinya tebal. Kaf (ك) sedikit lebih ke depan, dan bunyinya tipis. |
| ط (ṭa) | Ṭa dan ta (ت) keluar dari tempat yang sama: ujung lidah menyentuh pangkal gigi depan atas. Waktu membaca ṭa pangkal lidah terangkat, jadi bunyinya tebal. |
| ذ (dzal) | Waktu membaca dzal, ujung lidah menyentuh ujung gigi depan atas, dan udaranya tetap mengalir. Kalau lidahnya di belakang gigi, bunyinya jadi zai (ز). Kalau udaranya tertahan, jadi dal (د). |
| خ (kha) | Kha keluar dari ujung tenggorokan, bagian yang paling dekat dengan mulut. Bunyinya sedikit berdesir. Ghain (غ) keluar dari tempat yang sama, tetapi bersuara. |
| ض (ḍad) | Waktu membaca ḍad, tepi lidah menempel pada gigi geraham atas, dan bunyinya tebal. Dal (د) memakai ujung lidah, dan bunyinya tipis. |

Kalimat lain yang perlu diperiksa: "Dalam bahasa Arab, qalb artinya hati. Kalau qaf-nya dibaca kaf, jadi kalb. Artinya anjing." · "Kalau terasa geli, biasanya tempatnya sudah benar." (dzal)

## Salat lima waktu di mushola (2026-12-30, belum ditinjau ustaz)
File: `js/salat.js`. Tidak ada ayat atau hadis yang dikutip. **Mohon ustaz memeriksa cara salat ditampilkan:**
- Teks di layar waktu azan hanya "Allahu Akbar… Allahu Akbar…", tanpa suara.
- Salat hanya ditampilkan sekilas (2 detik, Ricky 2026-12-31): berdiri bersedekap, lalu sujud. Bukan satu rakaat yang dipercepat. Tidak ada keterangan jumlah rakaat atau bacaan, dan wudu tidak ditampilkan.
- Pak Umar menjadi imam. Laki-laki di depan, anak laki-laki di belakangnya, perempuan di belakang sekat dengan mukena putih.
- Sesudah Magrib, warga (laki-laki dan perempuan) duduk melingkar dan mengobrol sampai Isya. Obrolannya cerita, tanpa sumber:

| obrolan | kalimat |
|---|---|
| bertiga | "Dulu, habis Magrib begini, mushola ini penuh. Ada yang mengaji, ada yang cuma numpang mengobrol." · "Memangnya boleh, Pak, numpang mengobrol?" · "Boleh. Asal suaranya jangan lebih keras daripada azan." · "Sekarang yang datang masih sedikit…" · "Sedikit itu cukup untuk mulai. Besok kita ajak satu orang lagi." |
| perut | "Kak, tadi waktu salat perutku bunyi. Keras sekali." · "Oh, itu perutmu? Bapak kira petir." · "Aduh, malu aku…" · "Tidak usah malu. Besok makan dulu sedikit sebelum berangkat, supaya perutmu tenang." · "Dan supaya Pak Umar tidak mencari payung." |
| nyamuk | "Pak, tadi ada nyamuk di hidungku waktu salat." · "Lalu?" · "Kutahan. Lama sekali." · "Hebat. Bapak tadi juga digigit." · "Nyamuk yang sama?" · "Mungkin. Kenyang betul dia malam ini." |
| suara | "Pak Umar, kalau Bapak sakit, siapa yang azan?" · "Nah, itu yang Bapak pikirkan setiap hari." · "Aku mau belajar! Tapi suaraku kecil." · "Dulu suara Bapak juga kecil. Ayam saja tidak bangun." · "Besok kita latihan di sawah, Dik. Burung-burung jadi pendengar pertamamu." |
| sandal | "Pak Umar, kemarin Bapak pulang memakai sandal siapa?" · "Sandal Bapak sendiri. Kanan dan kiri." · "Yang kanan itu sandal saya." · "Pantas jalan Bapak miring terus!" · "Mata kita sudah sama-sama tua. Besok sandal saya diberi pita merah saja." · "Hahaha! Nanti Pak Umar pulang memakai sandal berpita!" |
| kambing | "sari" · "Semalam saya mengejar bayangan hitam di dekat pos ronda. Larinya cepat sekali." · "Astaghfirullah. Pencuri, Pak Wiryo?" · "Kambing." · "Kambingnya tertangkap?" · "Saya yang tertangkap. Ditanduk sampai masuk parit." · "Yang penting kampung kita aman." · "Aman, Nek. Sekarang kambingnya ikut ronda." |
| kopi | "rahma" · "Pak Wiryo, kopi yang tiga hari lalu belum dibayar, lho." · "Kan sudah saya bayar dengan doa, Bu." · "Doanya saya terima. Tapi gulanya tetap harus dibeli, Pak." · "Hehe. Baik, besok pagi saya lunasi. Punya utang memang bikin tidur tidak enak." · "Nah. Menjaga janji sendiri itu juga ronda." |
| padi | "rahma" · "Padi saya lambat sekali tumbuhnya. Sampai saya ajak bicara setiap pagi." · "Padinya menjawab, Pak Joko?" · "Tidak. Tapi rumputnya tumbuh subur. Mungkin yang mendengarkan malah rumputnya." · "Hahaha!" · "Sabar, Joko. Padi tidak bisa ditarik supaya cepat tinggi. Mendidik anak juga begitu." · "Betul, Pak. Besok saya cabut rumputnya, tanpa pamit." |
| ngorok | "dodi" · "Pak Umar, tadi sore aku ketiduran di mushola." · "Bapak tahu. Ngoroknya terdengar sampai sumur." · "Itu bukan aku. Aku bangun justru karena suara itu!" · "Ehem. Orang ronda juga perlu istirahat…" · "Jadi yang menjaga kampung tadi siapa?" · "Kambingnya, Pak!" |
| kain | "joko" · "Tadi di pasar ada yang menawar kain saya setengah harga." · "Pak Hasan kasih?" · "Saya kasih. Setengah kainnya." · "Hahaha! Pembelinya marah?" · "Malah tertawa. Akhirnya ia membeli satu helai penuh." · "Berdagang itu enak kalau dua-duanya pulang dengan senang." |
| uang | "rahma" · "Dulu saya menghitung uang sampai lupa makan." · "Kalau sekarang, Juragan?" · "Sekarang saya makan dulu, baru menghitung." · "Wah, itu kemajuan." · "Masalahnya, habis makan saya mengantuk. Uangnya tidak pernah selesai dihitung." · "Berarti cukup, Juragan. Yang bisa tidur nyenyak itu yang merasa cukup." |
| meja | "rahma" · "Pak Darto, meja di rumah Bapak panjang sekali. Ujungnya masih di kampung kita, kan?" · "Dulu saya buat panjang supaya tamu kagum, Pak Kades." · "Kalau sekarang?" · "Sekarang supaya semua kebagian tempat duduk. Ternyata makannya jadi lebih enak." · "Kalau begitu, besok saya periksa mejanya. Sekitar jam makan siang." |

## Tugas dari Pak Umar di antara bagian Al-Fatihah (2027-01-02, mohon ditinjau ustaz)
Setiap tugas ditutup satu pertanyaan tentang ayat yang sudah dipelajari.

| tugas | pertanyaan | jawaban |
|---|---|---|
| Kambing Pak Joko | "Tadi Bapak langsung bilang alhamdulillah. Di Al-Fatihah, ayat mana yang memuji Allah seperti itu?" | ayat 2 |
| Kayu bakar Bu Rahma | "Tadi Ibu bingung sekali, lalu Ibu berdoa minta tolong kepada Allah. Di Al-Fatihah, ayat mana yang berisi itu?" | ayat 5 |
| Anak ayam Sekar | "Kalau kita, minta ditunjukkan jalan yang lurus di ayat mana, Kak?" | ayat 6 |
| Angsa di saluran air | "Air, sawah, angsa, semuanya dirawat Allah. Di Al-Fatihah, ayat mana yang menyebut Allah Tuhan seluruh alam?" | ayat 2 |
| Jemuran ibunya Laila | "Ayat yang paling kusuka di Al-Fatihah menyebut Allah Maha Pengasih, Maha Penyayang." | ayat 3 |

## Kutipan pendek di cerita (2027-01-02, mohon ditinjau ustaz)
Kartu sumber satu halaman diganti satu kalimat di percakapan. Setiap kutipan dipotong persis dari teks di `sources`. **Mohon dicek:** apakah potongan ini masih adil terhadap makna lengkapnya?

| sumber | kutipan |
|---|---|
| `bukhari:12` | Tidaklah beriman seseorang dari kalian sehingga dia mencintai untuk saudaranya sebagaimana dia mencintai untuk dirinya sendiri |
| `bukhari:194` | berwudlu dengan satu mud |
| `bukhari:2262` | Siapa yang membantu kebutuhan saudaranya maka Allah akan membantu kebutuhannya. |
| `bukhari:2292` | Ada seorang laki-laki yang sedang berjalan lalu menemuklan potongan duri di jalan lalu diambilnya. Kemudian dia bersyukur kepada Allah maka Allah mengampuninya |
| `bukhari:2427` | Ya, sambunglah silaturrahim dengan ibumu |
| `bukhari:3034` | hendaklah dia meminta perlindungan kepada Allah dan menghentikannya |
| `bukhari:4630` | beliau menyatukan kedua telapak tangannya, lalu meniupnya |
| `bukhari:5514` | "Wahai Rasulullah, siapakah orang yang paling berhak aku berbakti kepadanya?" beliau menjawab: "Ibumu." |
| `bukhari:5546` | Aku dan orang yang menanggung anak yatim berada di surga seperti ini. |
| `bukhari:5649` | orang yang kuat adalah orang yang dapat menahan nafsunya ketika ia marah. |
| `bukhari:6827` | Beritahukanlah kepadanya bahwa Allah menyukainya. |
| `bukhari:775` | ya Allah ampunilah aku |
| `muslim:131` | kesombongan itu menolak kebenaran dan meremehkan manusia. |
| `muslim:147` | Barangsiapa menipu maka dia bukan dari golongan kami. |
| `muslim:1620` | Saya memohon kepada Allah bagi kami dan bagi kalian Al 'Afiyah (keselamatan). |
| `muslim:1741` | Bukanlah kekayaan itu dengan banyaknya harta dunia, akan tetapi kekayaan yang hakiki itu adalah kaya akan jiwa. |
| `muslim:3084` | Apabila salah seorang manusia meninggal dunia, maka terputuslah segala amalannya kecuali tiga perkara; sedekah jariyah, ilmu yang bermanfa'at baginya dan anak shalih yang selalu mendoakannya. |
| `muslim:4062` | Wahai Rabb manusia, singkirkanlah penyakit ini dan sembuhkanlah ia |
| `muslim:4084` | Setiap penyakit ada obatnya. Apabila ditemukan obat yang tepat untuk suatu penyakit, maka akan sembuhlah penyakit itu dengan izin Allah |
| `muslim:4719` | Sesungguhnya kejujuran itu akan membimbing pada kebaikan. Dan kebaikan itu akan membimbing ke surga. |
| `muslim:4758` | Apabila kamu memasak kuah sayur, maka perbanyaklah airnya, dan berikanlah sebagiannya kepada tetanggamu. |
| `muslim:4760` | Janganlah kamu menganggap remeh sedikitpun terhadap kebaikan, walaupun kamu hanya bermanis muka kepada saudaramu |
| `muslim:4816` | Orang mukmin yang kuat lebih baik dan lebih dicintai oleh Allah Subhanahu wa Ta 'ala daripada orang mukmin yang lemah. |
| `muslim:598` | Apabila seorang hamba berkata, 'Segala puji bagi Allah Rabb semesta alam.' Maka Allah berkata, 'HambaKu memujiKu.' |
| `muslim:81` | Sebarkanlah salam di antara kalian. |
| `quran:14:22` | aku menyeru kamu lalu kamu mematuhi seruanku, oleh sebab itu janganlah kamu mencerca aku, tetapi cercalah dirimu sendiri. |
| `quran:16:18` | jika kamu menghitung nikmat Allah, niscaya kamu tidak akan mampu menghitungnya. |
| `quran:17:24` | Wahai Tuhanku! Sayangilah keduanya sebagaimana mereka berdua telah mendidik aku pada waktu kecil. |
| `quran:28:78` | Dia (Karun) berkata, "Sesungguhnya aku diberi (harta itu), semata-mata karena ilmu yang ada padaku." |
| `quran:31:18` | janganlah berjalan di bumi dengan angkuh. |
| `quran:42:11` | Tidak ada sesuatu pun yang serupa dengan Dia. |
| `quran:49:12` | Jauhilah banyak dari prasangka, sesungguhnya sebagian prasangka itu dosa |
| `quran:4:32` | Mohonlah kepada Allah sebagian dari karunia-Nya. |
| `quran:52:21` | orang-orang yang beriman, beserta anak cucu mereka yang mengikuti mereka dalam keimanan, Kami pertemukan mereka dengan anak cucu mereka (di dalam surga) |
| `quran:5:2` | Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa |
| `quran:60:8` | Allah tidak melarang kamu berbuat baik dan berlaku adil terhadap orang-orang yang tidak memerangimu dalam urusan agama |
| `quran:7:12` | (Iblis) menjawab, "Aku lebih baik daripada dia. Engkau ciptakan aku dari api, sedangkan dia Engkau ciptakan dari tanah." |
| `quran:7:31` | makan dan minumlah, tetapi jangan berlebihan! |

## Terjemahan Inggris untuk 16 hadis cerita (2027-01-02)
Sebelumnya kartu ini masih berbahasa Indonesia dalam mode Inggris. Sumber dan caranya sama dengan tabel hadis Inggris di atas: fawazahmed0/hadith-api, dicocokkan lewat teks Arab (kolom "cocok" = bagian teks Arab Lidwa yang sama).

| Lidwa | edisi Inggris | cocok | teks Inggris (awal) |
|---|---|---|---|
| `bukhari:12` | Sahih al-Bukhari 13 | 0.92 | Narrated Anas: The Prophet (ﷺ) said, "None of you will have faith till he wishes for his (Muslim) brother what… |
| `bukhari:2262` | Sahih al-Bukhari 2442 | 0.95 | Narrated `Abdullah bin `Umar:Allah's Messenger (ﷺ) said, "A Muslim is a brother of another Muslim, so he shoul… |
| `bukhari:2427` | Sahih al-Bukhari 2620 | 0.88 | Narrated Asma' bint Abu Bakr:My mother came to me during the lifetime of Allah's Messenger (ﷺ) and she was a p… |
| `bukhari:3034` | Sahih al-Bukhari 3276 | 0.84 | Narrated Abu Huraira:Allah's Messenger (ﷺ) said, "Satan comes to one of you and says, 'Who created so-and-so?… |
| `bukhari:4630` | Sahih al-Bukhari 5017 | 0.89 | Narrated 'Aisha: Whenever the Prophet (ﷺ) went to bed every night, he used to cup his hands together and blow… |
| `bukhari:5546` | Sahih al-Bukhari 6005 | 0.91 | Narrated Sahl bin Sa`d:The Prophet (ﷺ) said, "I and the person who looks after an orphan and provides for him,… |
| `bukhari:6827` | Sahih al-Bukhari 7375 | 0.9 | Narrated `Aisha:The Prophet (ﷺ) sent (an army unit) under the command of a man who used to lead his companions… |
| `bukhari:775` | Sahih al-Bukhari 817 | 0.7 | Narrated `Aisha:The Prophet (ﷺ) used to say frequently in his bowing and prostrations "Subhanaka l-lahumma Rab… |
| `muslim:131` | Sahih Muslim, Book 1, Hadith 171 | 0.94 | It Is narrated on the authority of Abdullah b. Mas'ud that the Messenger of Allah (ﷺ), observed:He who has in… |
| `muslim:147` | Sahih Muslim, Book 1, Hadith 190 | 0.83 | It is narrated on the authority of Abu Huraira that the Messenger of Allah (ﷺ) happened to pass by a heap of e… |
| `muslim:1620` | Sahih Muslim, Book 11, Hadith 133 | 0.96 | Sulaiman b. Buraida narrated on the authority of his father that the Messenger of Allah (ﷺ) used to teach them… |
| `muslim:1741` | Sahih Muslim, Book 12, Hadith 157 | 0.91 | Abu Huraira reported that the Messenger of Allah (ﷺ) had said:Richness does not lie in the abundance of (world… |
| `muslim:3084` | Sahih Muslim, Book 25, Hadith 20 | 0.88 | Abu Huraira (Allah be pleased with him) reported Allah's Messenger (ﷺ) as saying:When a man dies, his acts com… |
| `muslim:4062` | Sahih Muslim, Book 39, Hadith 63 | 0.88 | A'isha reported Allah's Messenger (ﷺ) as saying:When Allah's Messenger (ﷺ) visited the sick he would say: Lord… |
| `muslim:4084` | Sahih Muslim, Book 39, Hadith 95 | 0.93 | Jabir reported Allah's Messenger (ﷺ) as saying:There is a remedy for every malady, and when the remedy is appl… |
| `muslim:4816` | Sahih Muslim, Book 46, Hadith 52 | 0.96 | Abu Huraira reported Allah's Messenger (ﷺ) as saying:A strong believer is better and is more lovable to Allah… |

## Pertanyaan Ara tentang ayat 5, dan urutan bab pertama (2027-01-01, isi dari Ricky, mohon ditinjau ustaz)
Urutan: pertanyaan Ara → Al-Fatihah 5 → penjelasan → keliling kampung → Ara sedih (6–7) → surat utuh → cerita di kolam (2–3).

| tempat | kalimat | sumber / catatan |
|---|---|---|
| Kebun | Pemain: "Ayat ini melarang kita memohon kepada tuhan buatan manusia, misalnya patung. Memohon kepada kuburan leluhur juga tidak boleh." | penjelasan `quran:1:5` untuk anak, teks Ricky |
| Kebun | Pemain: "Itu boleh. Buktinya, Allah malah menyuruh kita saling menolong." | kartu `quran:5:2`, potongan: "Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa" (terjemah Kemenag di `sources`; ayat lengkap di "Lihat lengkap") |
| Kebun | Ara: "Jadi kita berdoa hanya kepada Allah, dan dengan sesama manusia kita saling menolong." | kesimpulan cerita |
| 1-2 Sedih, tapi Tidak Tahu Kenapa | sekarang mengajarkan ayat 6 dan 7; ayat 5 hanya diingatkan | `muslim:4816` tetap |

## Urutan baru pembuka (2026-12-31, sesudah tinjauan ustaz; urutannya permintaan Ricky, kalimat barunya belum ditinjau)
Pemain langsung berada di kebun, lalu cerita datang sedikit demi sedikit (`js/mula.js`, `js/prolog.js`). Hadis dan ayatnya tetap: `bukhari:2152` (pohon mangga), `muslim:3084` dan `quran:52:21` (mushola). Percakapan "saleh" sekarang muncul di mushola sebagai kenangan, sesudah catatan di Buku Makna. Teks Ayah tidak diubah.

| tempat | kalimat | sumber / catatan |
|---|---|---|
| Kebun | Pak Umar: "Di kebun ini, kita menyiram sambil membaca Al-Qur'an. Bapak mau ikut. Bapak hafal bunyi Al-Fatihah, tetapi belum tahu artinya." | cerita; pemain lalu mengajarkan arti Al-Fatihah 1–4 dari data surat yang sudah ada |
| Kebun | Pak Umar: "Alhamdulillah! Bapak membacanya setiap hari, baru sekarang tahu artinya." | cerita |
| Mushola | Pemain: "Ayah belum sempat menceritakannya, Dik. Tapi harapannya tertulis di buku ini." | mengulang catatan di halaman pertama. **Mohon dicek** bersama catatan tentang *anak* sebagai amal jariyah di bagian 2026-12-28 |

## Percakapan Ayah tentang "saleh", dan lukisan keluarga di rumah (2026-12-30, belum ditinjau ustaz)
Percakapan di pembuka ditulis oleh Ricky. Lukisan keluarga tergantung di rumah pemain (`potret()` di `js/prolog.js`).

| tempat | kalimat | sumber / catatan |
|---|---|---|
| Kebun, sehari sebelum berangkat ke pesantren | Ayah: "Saleh itu juga berarti terus memperbaiki. Akar kata saleh itu S-L-H, sama dengan 'islah'." · "Namanya juga manusia. Yang penting, terus memperbaiki diri." | penjelasan bahasa (ص ل ح), teks Ricky, tidak ada baris di `sources`. **Mohon dicek:** cukup tepatkah penjelasan ini untuk anak? |
| Kebun | Ayah: "Semoga Ayah dan kamu jadi orang saleh, ya. InsyaAllah kita bisa ketemu lagi di surga." | harapan, bukan janji pasti; sejalan dengan `quran:52:21` di mushola |
| Kebun | Ayah: "Pulang dari pesantren, Ayah akan cerita kenapa Allah suka dengan orang tua yang mendidik anak mereka jadi orang saleh." | teks Ricky (2026-12-31). Ayah tidak sempat menceritakannya; jawabannya datang lewat kartu `muslim:3084` di mushola. **Mohon dicek:** ungkapan "Allah suka dengan orang tua yang mendidik anak…", karena belum ada baris `sources` yang menyatakannya persis |
| Rumah, depan lukisan | "Ya Allah, ampunilah Ayah dan Ibu. Sayangilah mereka, seperti mereka menyayangi dan mendidikku waktu aku kecil. Aamiin." | kartu `quran:17:24`; doa anak dengan kata sendiri. Permohonan ampun untuk orang tua: bandingkan `quran:14:41` |
| Rumah | "Aku ingin Allah rida. Semoga semua yang Ayah dan Ibu ajarkan kepadaku juga jadi amal jariyah untuk mereka." | bersandar pada `muslim:3084` (ilmu yang bermanfaat, anak saleh yang mendoakan), yang kartunya tampil di pembuka |
| Rumah | "Semoga nanti kita berkumpul lagi di surga, ya, Yah, Bu." | `quran:52:21`; "semoga" |
| Rumah, hari-hari berikutnya | "Ya Allah, ampunilah Ayah dan Ibu, dan sayangilah mereka. Aamiin." dan satu pikiran pendek (`INGAT`) | doa pendek |

Lukisan orang di dinding rumah juga **mohon dicek**: apakah ustaz keberatan dengan gambar wajah yang dipajang.
