# Progress

Live: https://km.generasimerdeka.com/ · (old address https://rickysaif.github.io/kebun-makna/ redirects)




## 2027-01-02 (6): the goat by the rice fields, sleep only at 21:00 (live on main since 2027-01-02, approved by Ricky)
- The goat errand is in Kampung instead of Mata Air (Ricky: save Mata Air for later).
- Ricky: "Call for sleep is only at 9 PM." No text or button asks the player to sleep before 21:00 any more; the bed still works when the child goes there. The welcome beside the mushola can happen until Magrib (was 17:00).

## 2027-01-02 (5): Pak Umar's errands between the pieces of the first chapter (live on main since 2027-01-02, approved by Ricky)
- Ricky: help a family between the parts of Al-Fatihah, as an introduction and to recall the surah; earn coins or seeds. Nobody waits or has to sleep any more (this replaces "one piece a day" and the breather, which was never live).
- `js/misi.js`, order and gate in `misiKini()` (`js/state.js`): goat of Pak Joko (by the rice fields in Kampung, not in Desa: the parents' graves are beside those; follows the player; Ricky: Mata Air is kept for later) · firewood of Bu Rahma · three chicks of Sekar and Nenek Sari · the goose Pak Wiryo is afraid of (Sungai) · washing of Laila's mother. Each ends with one question about an ayah that is already learned.
- Animals run away a few times, then get tired, so every child can catch them. Pictures `img/world/misi*.webp` (`tools/scenes/props.js`). `tests/misi.mjs`.
- The other families are met in their own surah stories.

## 2027-01-02 (4): one gathering instead of the village tour (live on main since 2027-01-02, approved by Ricky)
- Ricky: the tour (29 lines, five places) was too long, and nobody has to introduce themselves: the two lived here for three years and came home now and then. Now the whole village welcomes them beside the mushola in 10 lines (`KELILING` in `js/prolog.js`).

## 2027-01-02 (3): sources are one short line in the stories (live on main since 2027-01-02, approved by Ricky)
- Ricky: a whole page for a hadith or an extra ayah is too much for children. In the opening, the village stories and at the family portrait the source is now said in the conversation: a short quote, word for word, with its reference (`js/petik.js`, `tests/petik.mjs`). The full texts stay in the library. Not changed: the feed and Perjalanan Dagang.

## 2027-01-02: hadith cards in English (live on main since 2027-01-02, approved by Ricky)
- 16 story hadith and `quran:17:24` had no English and showed Indonesian in English mode. Added from the same public edition, matched by the Arabic text (`content/cerita/sumber.json`, CONTENT_REVIEW).
- **Needs applying:** `supabase/migrations/20270102090000_sources_english_cerita.sql` (the game already uses the copy in `sumber.json`).

## 2027-01-01: language by country (live on main since 2027-01-02, approved by Ricky)
- First visit: Indonesian in Indonesia, English elsewhere; the ID | EN switch always wins (`js/i18n.js`, `tests/negara.mjs`, `privasi.html`). Players from before stay in Indonesian until they switch.

## 2026-12-31 (2): the first morning, play first (live on main since 2027-01-01, approved by Ricky)
Ricky, after the review with the ustaz: quick joy, story in small pieces, control back often. `js/mula.js` (`S.mula` = the step) replaces the long opening.
1. Straight onto the field, Pak Umar greets, a gift chest is in sight. Ara sleeps in his bed in the house.
2. At the way out (or after 70 s) Pak Umar calls the player back.
3–4. He tells the past, then the happy years and the letter (`LALU`, without the talk about saleh and amal jariyah).
4a. He gives the first rice seed. 4b. The player teaches him Al-Fatihah 1–4 (three steps an ayah: no ordering, no reading aloud), then waters with ayat 1–4.
5. The player looks for the mushola alone: no arrow, no "Jalan ke sana". Pak Umar repeats the hint; after 2 minutes the usual guide comes back.
6–7. The note, the tears, Ara asks why, the memory of Father, "amal jariyah itu apa?", the two cards, the promise.
Then Ara asks about Al-Fatihah and the lesson goes on at ayah 5. The first seed is given once (`FATIHAH_TUMBUH` instead of `FATIHAH_BENIH`).
- Players who already started keep their place; someone between the old opening and the book still gets the old guide to the mushola.
- Pak Umar is younger in the memories (`UMAR_DULU`, sculpture `kakekmuda`): black hair going grey, a shorter beard, fewer lines.
- Cocokkan arti uses the ayah's own words; only an ayah of one or two words borrows, up to three (`poolFor`).
- Lesson order (Ricky, 2027-01-01): listen, words, **put in order, then match the meanings**. "Soleh" is now "saleh" everywhere.
- **Reading aloud (Ricky, 2027-01-01):** words turn green while they are heard, in lessons and watering too (`hijaukan` in `js/recite.js`; `S.setor` 2 = a parent agreed, asked once before the first reading, `S.tanyaHijau`). A big bar shows the child's voice; after "Selesai membaca" a bar runs from 0% to 100%. The reading is still judged on the device; words that turned green are never taken back. Tried by Ricky on 2027-01-01: it works. `tests/hijau.mjs`.
- عليهم in Al-Fatihah 7 (twice) is now "kepada mereka" (the ustaz).
- Zuhur and Asar also on the first day before the Buku Makna is found (Ricky); Magrib with its talks still waits for the book. Ara gets up by 11:00.
- **First chapter in a new order (Ricky, 2027-01-01):** Ara's question (we are new here, may we ask people for help?) → ayah 5 → what it means with `quran:5:2` (`tolong()` in `js/prolog.js`, `S.bantu`) → the walk to the neighbours → Ara is sad and learns 6 and 7 (story step `ajar`) → the whole surah → the pond (1-1) → Bima. `babSatu()` in `js/state.js`. Between the pieces Pak Umar has an errand, see 2027-01-02 (5).
- Fixed on the way: the farm stayed night-dark after a story that ended at night.
- Tests: `opening` (rewritten), `bima-intro` (tapping around, reload at every step, a night before the book), `whole-path` plays it all; the others use `lewatiMula()` in `tests/lib.mjs`.

## 2026-12-31 — Homes that fit their owner; things on the wall can be reached (live on main since 2026-12-31, approved by Ricky)
- **The player's house** is wider in all five levels: Ara has a bed, two wooden fish and a place at a small dining table. The family portrait has a clear piece of wall; the bookshelf and the desk moved to the right.
- **Every villager's home** is wider than deep, like the houses outside, with the door on the same side (`pintuX`) and something of the owner: Pak Kades (the largest: pendopo with carved pillars and seats for guests, an office with desk, chair, records, map and guest bench, his bed behind a screen), Juragan Tono (trade book, goods), Pak Darto (bowls and mats for the children), Bima (kite workshop), Raka (congklak), Laila (loom), Pak Hasan (trade map, crates), Rina (painting table), Dodi (his own bed beside his mother's), Pak Umar (key of the mushola, stove), Nenek Sari (flower table), the warung (water jars, one more table). `room()` in `tools/scenes/inside.js` takes `size`, `pintu`, `rugAt`, `lampu`.
- **Action button (`didinding()` in `js/farm.js`):** it only looked at knee height, so nothing on a wall could be chosen with the stick or the keyboard, and the shelf beside the portrait was taken instead. Now a thing on the wall in front of the player is chosen. `tests/dinding.mjs` checks every one of them.
- **Firebase storage:** the deploy of 518002e first failed with "exceeded the Hosting storage quota"; after Ricky was asked to limit the releases kept, the rerun succeeded (2026-12-31). If it happens again: Firebase console, Hosting, release storage settings, then run the workflow again.
- **Not tested:** a real iPhone or Android phone, a signed-in account.

## 2026-12-30 (midnight) — Prayers of the day, running, keyboard, a bigger Kampung (live on main since 2026-12-31, approved by Ricky)
- **Prayers (`js/salat.js`, `tests/salat.mjs`):** the azan covers the screen ("Allahu Akbar… Allahu Akbar…") and the player is in the mushola praying with the others. Zuhur 12:00 and Asar 15:15: a short prayer, then back to the same spot. Magrib 18:00: nobody leaves, everybody sits in a circle and talks until Isya (12 talks, `OBROLAN`), then all walk out of the mushola (19:13). Subuh is the start of every day (not day 1, which starts at home); then all walk out together. Bedtime is 21:00 (was 22:00). The news about the plants, the gift chest and the house is told when the player first reaches the Kebun that morning.
- **Who comes:** at first only Pak Umar and Ara; one more person with every lamp (`JAMAAH` in `js/jadwal.js`). One talk an evening while few come, two and then three when the mushola fills. Women and girls pray in a white mukena behind a screen (props `sekat`, `sajadah`) that is only there in these scenes.
- The prayer itself is a glimpse of 2 seconds: standing, then sujud (Ricky, 2026-12-31).
- A prayer waits while the player is in a lesson, a talk or a story. In tests `window.__salatCepat` (tests/lib.mjs) skips the waiting.
- **Walking and running:** walking is slower (2.3 instead of 3.9); after 2 seconds in one direction the player runs (3.9) with its own running pictures and keeps running through turns until they stop. A tapped place counts as one direction. `langkah()` in `js/farm.js`, `tests/lari.mjs`.
- **Keyboard:** arrows or WASD walk; Shift or Space talk, use, and go on in a conversation. Explained in ⚙ on a computer.
- **Kampung** is bigger (2640×1920) with diagonal lanes, a playground (hopscotch, see-saw; the swing was removed on 2026-12-31, Ricky) and two bale-bale where Pak Joko and Pak Darto sit in the afternoon. A place can now have its own size (`ukuran()` in `js/world.js`).
- **Also:** the stick can be moved (hold 2 s), doors are entered only by walking into them, recitations show that they are loading and are loaded ahead for the session, the announcer speaks only in the games, a thinner bottom bar. In stories, a quick tap while the place changes no longer walks the story back.
- **Father's talk** about being "saleh" (Ricky's words) is in the opening, the afternoon before the two leave for the pesantren.
- **Family portrait** on the wall of the player's house, in all five houses (`potret()` in `js/prolog.js`): the first time the player misses them, prays (card `quran:17:24`) and promises to keep improving; later visits are three short lines (`S.potret`).
- **More things to look at:** scarecrow, goats, pots, water jars, houses, fields, bamboo, rocks … (`ALAM` in `js/rumah.js`; a list = another line each time). A close-up of the thing stands above the words (`W.foto()`, cut from the village picture, nothing extra to download). `tests/potret.mjs`.
- **Support page** (`#/dukung`, Ricky, 2026-12-31): badges and Trakteer are replaced by projects (#1 done, #2 the first promotion, contact by WhatsApp, audited by Avenew Foundation). Existing badges stay visible; the username editor is still on this page. `syarat.html` (also: one kind of account, no family code or PIN) and `privasi.html` say the same; the refund rule (none) is kept from the old terms until Ricky decides otherwise. `tests/dukung.mjs`.
- **Question for the ustaz:** is a painted family portrait with faces on the wall all right?
- **Not tested:** a real iPhone or Android phone, a signed-in account.

## 2026-12-30 (late) — Control stick for phones, background sound (live on main since 2026-12-30; Ricky)
- **Stick** (`js/tuas.js`, touch screens only): see-through, above the text box. Drag = walk at any angle, slow or fast; tap = act on the person or thing in front (the knob says what: Bicara, Petak, Masuk …); in a conversation a tap is the only button, never a choice between several. A quick tap on its edge reaches the map. Right, left or off in ⚙. Also on the trade road and at a friend's farm. Tapping the map works as before.
- **Sound** (`js/suasana.js`, `js/audio.js`): "Musik dan suara alam" or "Suara alam saja". Asked once per device before the game, changeable in ⚙, kept in the save (`S.latar`). In "alam" the effects are wood, water and leaves too, no melodies. Birds, wind, water and crickets follow the place and hour. All computed in code: no downloads, no licences.
- **Always silent** while the qari is heard, in any panel (lesson, watering, class) and while recording.
- **Not known yet:** how it sounds to a person (only loudness was measured), the stick under a real thumb, sound on a real iPhone. If the birds or the music sound artificial, recordings can replace them.
- Tests: `tests/tuas.mjs`, `tests/suara.mjs` (`OUT=folder` writes the sound to files).

## 2026-12-30 (night) — Maps first, recognizer while playing (live on main since 2026-12-30, approved by Ricky; Ricky's idea)
- **Before the game:** Kebun, Desa, Kampung, Lahan Baru and Tanah Pak Kades (6.4 MB for a new player) behind a bar; it starts at sign-in. A failed download offers "Coba lagi" and "Main sekarang"; "Main sekarang" also appears after 45 s.
- **While playing:** house interiors and cut-outs, nature places, the midday and afternoon light, then the recognizer (90 MB). A reading page that comes earlier starts the recognizer at once and shows its progress; the child can listen or go on. Once it is on the device it is built before the game, as before.
- **Kept on the device** (`js/peta.js`, Cache Storage `km-peta`): no map is downloaded twice, also after the browser is closed. Safari may clear it after about a week without a visit.
- **After changing pictures:** `node tools/peta-daftar.mjs`. Test: `tests/peta.mjs`.
- **Not tried:** a real iPhone, a signed-in account.

## 2026-12-30 (evening) — stutter in Safari, slow Lahan Baru, bare green Jalan Dagang (live on main since 2026-12-30, approved by Ricky)
Found in Ricky's screen recording (Safari on macOS).
- **Stutter when starting to walk or turning:** a new figure took Safari 40–65 ms on the main thread. The pixels are now computed in `js/figur.js` inside a worker (`js/orang.js`); `js/sprite.js` keeps the pictures, shows the previous one meanwhile, and makes the player's walking pictures ahead of time. In WebKit: 22–24 freezes per test walk before, 0 in the final run after.
- **Slow places:** one place is about 1.1 MB, 2.5–3 s from the server on Ricky's wifi, and it waited behind the prefetch of the other places. Now a small picture (`img/world/kecil`, `img/niaga/kecil`, about 75 KB and 120–290 KB) shows first and the sharp one replaces it; the exit the player walks to is fetched first and other downloads stop; the recognizer's download pauses while a place opens. After a new render, make the small pictures again (command in `js/world.js` at `KECIL`).
- **Jalan Dagang** waits for its picture behind the fade (at most 12 s) instead of showing bare green.
- Simulated slow line (300 KB/s, 0.9 s delay), going to Lahan Baru right after opening: 7.1 s before, 4.5 s now.
- `model-boot` and `phase2-recite` fail at the same step on the live version too: the tests are out of date.

## Continue the painted village on another computer
- **Branch:** `desa-baru-lanjut` was merged into `main` on 2026-12-28, after Ricky and the ustaz approved. `main` is the live game: every push to it reaches players at once.
- **Get it:** `git clone https://github.com/RickySaif/kebun-makna`, then `git switch desa-baru-lanjut`.
- **Play it:** `node tools/serve.mjs` in the repo, then open `http://localhost:8765/#/tamu` (guest mode, no account; works only on localhost). Not `python3 -m http.server`: it drops connections when the many pictures load at once.
- **Tests and pictures** need Node and Google Chrome. In the repo: `npm i --no-save playwright@1.56.1 @supabase/supabase-js@2.45.4 three@0.170.0` (never commit `node_modules`). With the server running: `node tests/village-stories.mjs`. To render a place again: `DEPS=$PWD node tools/scenes/render.mjs place desa` (heavy: one render at a time, not beside tests).
- **Long test:** `tests/trade-route.mjs` can be split with `START=0 STOP=11`, `START=11 STOP=21`, `START=21 STOP=33`, run at the same time.
- **Next:** ustaz review of all new stories, a real iPhone, the signed-in tests, the boss games' scenery.

## 2026-12-30 — Setor Hafalan, and the Qur'an class with the letter game (live on main since 2026-12-30, approved by Ricky; the ustaz reviews it on 2026-12-31)
- **Setor Hafalan** (`js/setor.js`, `js/lacak.js`; Ricky approved): in Sumur Murajaah, under every finished surah. Words turn green while they are heard, the ayat can be hidden, a yellow word plays the qari. Uses the phone's own speech recognizer, so the voice may go to Apple or Google: **off until a parent agrees** in Pengaturan; no recognizer = no button. Practice only. Checks words and order, not letters. `tes-langsung.html` now runs on the same code. `tests/setor.mjs`.
- **Mengaji di mushola** (`js/mengaji.js`, Ricky's idea): on day 7, 14, 21 …, until 17:30, Ustaz Hamid (the teacher from the opening) and the children sit in the mushola. A short scene, then one letter: how to say it, three listening questions, two or three words to read. Never blocks a surah or story. 8 classes: ḥa, 'ain, ṣad, qaf, ṭa, dzal, kha/ghain, ḍad. A letter is finished only when every word was read right; otherwise it comes back.
- **The letter judge** (`js/huruf.js`, "needs to be sharp": Ricky) is a second model, HisnLabs Tajweed v2 (`models/tajweed-v2`, 23 MB, Apache-2.0), on the device. It compares the reading with the same word with every other letter in that spot. Clearly right = pass, clearly the alike letter = "terdengar seperti …", anything else = read again. After three tries the child may go on. No judge or no microphone: a parent decides.
- **Measured with the 23 words used:** the qari 23/23 passed (21/23 when raised to a child-like pitch, the other 2 "read again"); 56 synthetic readings with the letter swapped: 0 passed, 38 named as the wrong letter, 18 "read again"; 46 synthetic correct readings: 34 passed, 11 "read again", 1 wrongly called wrong (الذي); 504 other words: 1 passed (أحد for وانحر, which does hold a clear ḥa).
- **Not known yet:** a real child's voice (the model learned mostly from adult men), real people reading a letter wrong (the swapped readings came from the Mac's Arabic voice), and whether an iPhone 13 has memory for this model next to the reading model. Weak letters that are left out: ث, ظ, and س read as ث.
- **Left out on purpose:** single syllables (18–21 of 28 right in the test), so the game uses whole words.
- **Questions for Ricky:** (1) Amtar and Ricky on the iPhone before this goes live; (2) the ustaz checks the explanations of the letters (docs/CONTENT_REVIEW.md, last section); (3) privacy page: a private contact.

## 2026-12-30 — Smooth on a mid-range Android phone (live on main since 2026-12-30, approved by Ricky; the ustaz reviews it on 2026-12-31)
Ricky: "the game should be smooth enough for a mid level Android phone". Measured with `tests/smooth.mjs` (new): Chrome with the processor slowed 4 times. It does not slow the graphics chip and the Mac was busy, so **a real Android phone still has to confirm it**.
- **Before:** walking was near 60 fps, but entering a place froze the game for 0.3–1.1 s and took 2–3 s. **After:** the longest freeze in Desa and Kampung is 0.08–0.18 s and a place opens in 0.5–1 s. Still there: about 2–5% of frames are longer than 50 ms in the first seconds of a place, while new walking figures are being made.
- **What changed (`js/world.js`, `js/sprite.js`, `js/farm.js`):** signs are drawn once and then moved; a loaded picture no longer throws away all prepared cut-outs; backgrounds and cut-outs are unpacked beside the main thread and released when the player leaves; the object map of the last three places is kept; what hides somebody who stands still is kept; the "hides people" shapes are made without reading pixels back; a few new figures per frame (the old limit reset itself inside a long frame); the fade lifts when everybody is drawn.
- **Fixed on the way:** in the repaired mushola pictures the player lost their head beside the steps (outline in `desa1.json` and `desa2.json`: front edge -3.36, as in `desa.json`; **set it again if these are rendered anew**).
- **Follow-up the same day (Ricky: Lahan Baru and Kampung "take a very long time"):** the release above fetched a place's big picture again on every visit. Now downloaded files stay in memory, still packed (`ambil`, last 60); the places next door, with their houses, are fetched ahead while the player is still here (`siapkan`; not with the phone's data saver on); and loading starts during the fade. Measured at 3 Mbit and a 4 times slower processor: Kampung 0.9 s the first time, 0.6 s after that; Lahan Baru 0.8 s.
- **Tests:** run the browser tests one at a time. Two at once, or a test killed from outside, left a Chrome of several GB on this 8 GB Mac.

## 2026-12-30 — The player is the teacher, and a first-day walk to the neighbours (live on main since 2026-12-30, approved by Ricky; the ustaz reviews it on 2026-12-31)
- **The mushola class** (Ricky): the player teaches, the pupils are the village children (Ara, Bima, Dodi, Raka, Laila, Rina, Sekar). The player prepares from "Ustaz Hamid's notes", then says each word for the children, who copy it; a wrong letter is copied wrong. The letter judge itself is unchanged. All the children come from the first class on, not only those already helped.
- **Meeting the neighbours** (Ricky, "just like in Harvest Moon"): after Adik's two Al-Fatihah stories and before Bima, Pak Umar takes the player to 14 neighbours in six short scenes (`KELILING` in `js/prolog.js`, `S.keliling`, `perluKeliling()` in `js/state.js`). After 17:00 it waits for the morning. "Lewati" skips it. Players who already started An-Nas do not get it.
- **Who is who:** the first time somebody speaks, a short tag stands above their words (`sifat` in `js/data.js`).
- **After the walk** all neighbours and their houses are in the village from the start. Someone who is not helped yet says other things (`SEBELUM` in `js/jadwal.js`), and their home stays closed, because the things inside tell how their story ends. Their first question no longer introduces them again (`lagi`).
- **Tests:** `tests/keliling.mjs` (new), `tests/mengaji.mjs`, `tests/fatihah-first.mjs`.

## 2026-12-30 — The two players in white, and a sad Ustaz Hamid (live on main since 2026-12-30, approved by Ricky; the ustaz reviews it on 2026-12-31)
- **Players** (Ricky): the satchel strap and bag are gone, clothes are plain white (the embroidered bands went too), and the girl wears a pink hijab that covers the chest. Portraits and walking figures. The little girls in the village keep their hair.
- **Opening, the letter:** Ustaz Hamid now looks sad when he hands it over. The smile came from the greeting played the first time a person speaks; a person who is sad no longer greets that way (`js/farm.js`).

## 2026-12-30 — New faces for everyone, and two fixed players (live on main since 2026-12-30, approved by Ricky)
- **Portraits remodelled** (Ricky: the old ones looked scary; style reference: the film *Jumbo*, own designs): real eyeballs under lids, full U-shaped jaws, thick necks, shaped ears, fine hair, soft skin light, a slight head turn. Every sculpture has its own bones (`BONES` in `tools/scenes/bust.js`). Pictures are in `img/wajah` (720×756, sharper; `img/people` is gone).
- **The player is a boy or a girl, both fixed;** the start screen asks only that and the name. The look builder is removed. Looks made earlier become the boy or the girl (bit 0 of `S.avatar`).
- **Women's hijab covers the chest; little girls have their own hairstyles** (Ricky). Their old scarf colour is now `pita` (ribbon).
- **`js/wajah.js`** decides the face, skin, hairstyle and build of a person, for the portrait and the walking figure alike. A look can name its face with `raut`.
- **Walking figures redrawn** (Ricky): `js/sprite.js` now computes real 3D solids per pixel, so noses, ears, hair and arms are right from all 8 directions, and everybody has their portrait's jaw, neck and hair. A new picture takes about 12 ms on the Mac and is then kept; when many are needed at once, people keep their last picture for a moment (`km-orang`).
- **Tests:** all guest-mode tests pass (`fit-height` and `full-map` only when the Mac is calm). `practice-lock` fails the same way on the previous commit (it needs `word.wav` and the voice model). Not tested: a real iPhone, signed-in play.
- **Render again:** `DEPS=… node tools/scenes/render.mjs bust <name>` and `clip <name>` (about an hour for everybody).

## 2026-12-29 — km.generasimerdeka.com sends players to hikma.web.app (live on main since 2026-12-31, approved by Ricky after checking hikma.web.app on the iPhone)
- A small script at the top of `index.html` opens `hikma.web.app/?g=kebun-makna` and keeps the rest of the link. GitHub Pages must keep serving the old address (`CNAME` stays), and `monitor-km` is not affected.
- **Stays on the old address for now:** a device with progress not yet sent to the cloud, or an old save without an account. It moves on a later visit, once that is solved. `privasi.html` and `syarat.html` do not redirect.
- **Players notice:** sign in once more, choose the language again, and download the recitation recognizer (~90 MB) again, because a browser keeps these per address. An icon on the home screen still opens the old address first.
- **Tests:** `tests/pindah.mjs` (new). To undo: remove the script in `index.html`.

## 2026-12-29 — A living village (live on main since 2026-12-29, approved by Ricky)
- **New map:** Kampung, Sungai (river, small waterfall, water wheel, rice barn) and Mata Air. Pak Kades has a joglo, with carved pillars and a gong inside. Pak Umar has his own home.
- **Vanishing house:** fixed in the code. The bug was not reproduced on Ricky's phone, so please watch for it.
- **"Kakek" is now "Pak Umar"** and calls himself "Bapak". In the code he is still `kakek`.
- **Opening:** first the happy years with Ayah and Ibu (city, arrival in the village three years before their death, the mango tree at Mata Air, the mushola), then the letter at the pesantren. "Lewati" skips it.
- **Everybody has their own day** (`js/jadwal.js`): work, walking the roads, Magrib together in the mushola, Bu Rahma's warung kopi at night. Pak Wiryo is the hansip. People needed by a story wait in their place.
- **Adab bertamu:** knock and salam at a door, once a day for each home.
- **New story 106-3 "Sekar Belum Pulang"** after Quraisy: the player is a detective. Clues in any order in a notebook, things to find by tapping, a guess that is never punished. New story steps in `js/cerita.js`: `catatan` + `cabang`, `cari`, `tebak`; `malam:'sore'` = late afternoon; `hilang` = who must not be seen in the village while the story waits.
- **Players already past Quraisy** get 106-3 as an extra mission; one mushola lamp goes out until they finish it.
- **Tests:** new `jadwal`; `village-stories` also plays the detective steps. `phase0-playthrough` (old tile map) is deleted; `whole-path` replaces it. Not tested: a real iPhone, signed-in play, tests that need two accounts.
- **Questions for Ricky:** none. The ustaz has been asked to review the opening, 106-3 and the adab at the door (`docs/CONTENT_REVIEW.md`); no answer noted yet.

## 2026-12-29 — Glowing spots between places (live on main)
- **Why:** a child could not get to Kampung: the way on was a small invisible circle under the name sign. With a seed in the hand the text sent him to Kampung for another mission instead of to an empty plot.
- **What players see:** every open path to another place ends in a glowing circle on the ground, gold when it is the way to the next goal, pale blue otherwise. It works from farther away (`ZONA` in `js/farm.js`), and tapping it while standing on it works too. The name sign floats higher, so it no longer covers the player.
- **Seed in the hand:** planting comes first. Text, "!", arrow and the button "Jalan ke petak kosong" lead to an empty plot, which gets a gold outline. When every plot is taken the game no longer asks to tap an empty one.
- **Tests:** `tests/pusaran.mjs` (new). Not tested: a real iPhone.

## 2026-12-29 — Directed story scenes (live on main)
- **What players see:** in all 24 village stories, the pesantren opening and the Buku Makna scene people walk, turn to each other and react (a jump, "!", "!!!", "?", "…", hearts, sparkles, sweat, anger), and the camera moves to the speaker or to what a line is about, a little closer. In the window story the player lifts the lamp and walks to the window. The texts, ayat and cards are unchanged.
- **Kakek's morning recap:** the camera goes to each plant he mentions, the gift chest and a finished house, then back. It also shows a villager who arrives.
- **Code:** `js/adegan.js` (the format is explained at the top: `gerak`, `sorot`, `dekat` on a step in `content/cerita/*.json` or `js/prolog.js`; a line without directions gets a fitting reaction by itself), `stage()`/`kamera()` in `js/farm.js`, zoom in `js/world.js`, poses lampu/buku/doa/tunduk in `js/sprite.js`. Positions are worked out from the start of a scene, so going back is always right. With "reduce motion" on, nobody walks or jumps and the camera does not zoom.
- **Questions wait for the button:** an answered question in watering and with a Jalan Dagang customer stays until the player presses the button (it went on by itself before).
- **Tests:** `tests/adegan.mjs` (new); `village-stories` waits for each step. Not tested: a real iPhone, signed in.

## 2026-12-29 — Watering scenes, green flash, opening texts (live on main)
- **Watering you can see** (`js/menyiram.js`, poses in `js/sprite.js`): after the reading or the questions the plot is watered and saved, then one of the scenes plays (about 3–6 s, "Lewati" skips), then the reward. Four take turns (`S.siramN`): watering can along the plot, ladle and bucket, one big throw with a rainbow, together with Ara. When Penyiram Besar (level 2) waters more plots at once: the golden can, with rain on the others. Also on a friend's farm. Not shown to players whose phone asks for less motion.
- **Fixed:** the ground markings were not drawn since the painted village: dark soil on watered plots, + on empty plots, the outline of a chosen plot, the ring of a tap (`W.draw` ignored them).
- **Fixed:** short green flashes in the opening: a new canvas size wiped the map after it was drawn (`fit()` in `js/world.js` now paints again at once).
- **Opening (Ricky):** Kakek's letter says he will fetch the children for the funeral; Kakak's last line: five more years, then home to carry on the dakwah their parents began two years earlier.
- Tests: `tests/menyiram.mjs` (new); `tests/siram-ladder.mjs` skips the opening now.

## 2026-12-29 — "Sudah hafal surat pendek?" (live on main)
- **What players see:** a new player is asked whether they already know the short surahs by heart. "Sudah" + "Hafal sampai surat …" means: up to that surah no reading aloud and no ordering of words or ayat; watering asks meaning questions. Word meanings, village stories, crops and rewards stay. The surahs after it are as before. Always changeable in Pengaturan ("Latihan baca"), also for existing players.
- **Code:** `js/hafal.js` (the choice), `S.hafal`, `isHafal()` and `readsNext()` in `js/state.js`, used in `lesson.js`, `recite.js`, `siram.js`, `farm.js`. When the next surah is known, the start does not wait for the recognizer (~90 MB); it downloads in the background.
- **Tests:** `tests/hafal.mjs`; `HAFAL=114 node tests/whole-path.mjs`. Not tested: signed in, real iPhone.

## 2026-12-28 — New opening, Kakek's new role, Al-Falaq stories, Nenek Sari's home (merged to `main` 2026-12-29 at Ricky's request; the ustaz has not reviewed the new stories yet)
- **Period:** before TV, radio and the internet. News comes by letter.
- **Opening** (`js/prolog.js`): `prolog()` "Lima tahun yang lalu" at the pesantren (new place `pesantren`): the children open and read Kakek's letter about the accident themselves, then cry together. "Lewati" skips it. Plays once (`S.prolog`), only for new players. Then Kakek's welcome explains the five years, the neglected mushola and why villagers cannot learn alone.
- **Note and promise** (`janji()`, same file): in the mushola the two find the parents' note, see `muslim:3084` and `quran:52:21`, and the player promises to help people and stay close to their brother.
- **Names:** the brother is **Ara** (from Ricky's text of the note); he is still labelled "Adik". Nenek Sari's granddaughter is **Sekar**.
- **Kakek Umar** is a local who worked for the parents, not a relative and not a teacher. The player, the Buku Makna, or what villagers remember of the parents now carries the religious lines. Also changed in Perjalanan Dagang.
- **Al-Falaq stories** 113-1 and 113-2 (`content/cerita/113.json`). Players who already finished Al-Falaq get them as extra missions. New in the story engine: `malam:'subuh'` (dawn), `benda` (things on the stage) and `aku` (where the player stands).
- **Nenek Sari's home** (`rumahsari`, `rumahsari1` branch cut, `rumahsari2` with the sunflowers): the door opens after Al-Falaq.
- **Al-Ikhlas stories** (`content/cerita/112.json`): 112-1 "Hanya kepada Allah" (Ricky's idea: Mira wants to pray at the parents' grave for a sick mother) and 112-2 "Pertanyaan Anton". New: the parents' graves in Desa (prop `makam`, `GRAVE` in `js/farm.js`), Dodi's room with the ill mother until 112-1 is done (`rumahdodi1`), and Mira, Ibu Dodi and Anton in `CAST`. Not yet reviewed by the ustaz.
- **All 24 village stories are built** (list approved by Ricky): 13 new ones for An-Nasr to Al-Fil (`content/cerita/110.json` … `105.json`), and Al-Fatihah 1-1 (ar-Rāghib: *Rabb* and *tarbiyah*) and 1-2 (after asking for help, ask for the straight path and do what is truly good) extended. Twelve new people in `CAST`, story objects in `tools/scenes/props.js`, and Jati's house in the forest (`JATI` in `js/farm.js`, its roof is broken between 109-1 and 109-2). A story card can start and stop inside a long hadith (`mulai`, `sampai`). Not yet reviewed by the ustaz.
- **Tested (2026-12-28/29):** all 24 stories played with taps (`village-stories`), the whole game from first start to the last boss (`UNTIL=end whole-path`), and the other local tests. Not tested: a real iPhone, signed-in play.
- **The Akhlak chapter is retired:** button, stories (`content/akhlak/`) and its test are removed; `js/akhlak.js` only keeps the condition that opens Perjalanan Dagang.
- **Everyone's home:** nine more rooms (`rumahbima` … `rumahrina`, modelled in `tools/scenes/inside.js`, names and lines in `js/rumah.js`). A door opens when its owner has moved to Kampung. Rooms can change with later stories the way Nenek Sari's does (`W.setFiles` in `js/farm.js`).
- **All players' progress was reset** (Ricky ran `supabase/scripts/reset_progress.sql`; 24 saves backed up and 24 reset, from Ricky's memory). The old saves are in the schema `backup` (`game_saves_before_reset`, `farm_public_before_reset`); the undo steps are at the end of that file.
- **Tests:** new `homes`, `opening`, `sari-home`; updated `bima-intro`, `fatihah-first`, `fatihah-hamd`, `mushola-inside`.
- **Period fixes (approved by Ricky):** the boss 2 race is now "Lomba Gerobak Sapi" (ox carts; same rules, rewards and trophy), and Kakek's phone calls on Perjalanan Dagang are letters.

## 2026-12-28 — Walking, depth, and going inside the mushola (live since 2026-12-28)
From Ricky's first playtest of the painted village.
- **Loose coloured dots removed** from all six places. They were meant as flowers, looked like stones, and each one blocked a walking cell, so the player zigzagged. Bushes and pots keep their flowers. (Perjalanan Dagang still has such dots; they never blocked anything there.)
- **Mushola from outside looks neglected:** mossy roof with missing tiles, stained walls, bare bricks, boarded windows, weeds, dead leaves. Its door and steps moved right, clear of the banyan tree. The steps are their own object, so someone beside them is no longer drawn behind the building.
- **Mushola inside** is a new place (`tools/scenes/inside.js`, `img/world/mushola*`): enter by tapping the door or with the guide button, leave at the door mat. Dark and dusty until the Buku Makna is taken from the shelf; every resolved surah lights a lamp (five are drawn) and the room gets lighter. Shelf, mihrab, bucket, broom, mats and lamp can be tapped.
- **Another room:** add a place with `meta.inside` and `walk` in `inside.js`, an exit with `door: 1` and `out` in the place outside, and its name in `NAMES` and `LINKS` (`js/farm.js`).
- **Empty lot sign in Kampung:** hides what is behind it, and can be read.
- **Shadows** of houses and signs no longer make people behind them see-through (`body()` in `js/world.js`).
- **Test:** `tests/mushola-inside.mjs`.
- **Mushola repaired in two steps** (Ricky, 2026-12-28), outside and inside. Step 1 at 3 lamps: painted walls, open door and windows, swept floor. Step 2 at 6: new roof tiles and woodwork, carpets, a full bookshelf. One line tells the player the first time (`S.perbaikan`). Pictures: `desa1`, `desa2` (three lights each), `mushola1`, `mushola2`; `fixed()` in `js/farm.js` chooses, `setFiles()` in `js/world.js` maps a place to its picture. After a change to Desa, render `desa`, `desa1` and `desa2`.
- **The player's house can be entered** (place `kamar`; pictures `kamar`, `kamar1`–`kamar4`, one per house level). Tap the house. Bed: sleep. Desk: the old house panel (sleep, build, trophies, harvest). Bookshelf: Buku Kata. "Pulang tidur" after watering still opens the panel directly.
- **Portraits remodelled** (Ricky: they looked like possessed dolls): longer and narrower head, smaller eyes with softer highlights, a nose bridge, one even row of teeth, a neck, shoulders and arms. Children have their own proportions (rounder face, bigger eyes, small nose, narrow shoulders: `AGES.kid`), because the first version made them look grown up. All of `img/people` was rendered again from `tools/scenes/bust.js`. The small walking figures (`js/sprite.js`) did not change.
- **Arrow keys:** two keys together walk diagonally, holding walks smoothly, and along a wall the free direction goes on (`steer()` in `js/farm.js`). Not on Perjalanan Dagang, which walks tile by tile.
- **Tests:** `tests/house-inside.mjs`, `tests/arrow-keys.mjs`, `tests/world-sweep.mjs` (every place, house level and repair step can be loaded and walked), and `UNTIL=end node tests/whole-path.mjs` (a new child plays all 11 surahs, the village stories, the four boss games and the eight Akhlak stories; about 15 minutes; passed 2026-12-28).
- **Fixed:** leaving Kebun within half a second of arriving no longer makes a villager's arrival be announced in the next place.
- **Failing before this work too (same on the live `main`):** `practice-lock`, `model-boot`, `phase0-playthrough`, `v3-visuals`.
- **Question for Ricky:** which building next (the shop, villagers' homes)?
- **Proposal (done later on 2026-12-28, see above): retire the Akhlak chapter.** With village stories after every surah, a separate chapter at the end repeats the same idea. Only 3 of 11 surahs have village stories now, so the chapter stays; when the other eight get theirs, move each Akhlak story (and its hadith) to the surah it fits, then remove the chapter. Players who already finished some of them must keep `S.akhlak`.

## 2026-12-28 — The painted village and the human stories (live since 2026-12-28)
Direction from Nurul; design document: "Kebun Makna village design" (Claude doc). It changes rule 7 of CLAUDE.md (hadith and stories now come during the first 11 surahs) and some existing dialogue, **approved by Ricky and the ustaz before the merge (2026-12-28)**.
- **What players see:** six places instead of one tile map: Kebun, Desa (square, mushola, shop, well), Kampung (villagers' homes), Hutan, Lahan Baru, Tanah Pak Kades. One place at a time, with a short fade between them, so nothing is given away early. Closed ways are blocked by a thorny trunk. A round arrow and a button ("Temui Bima ▸") lead to whoever is waiting. Shadows move with the village clock.
- **Opening:** the player comes home to Adik and Kakek Umar. The parents, who brought Islam to the village, have passed away (one gentle sentence). Kakek is a learned man but old and often ill, so he asks the player to learn and to help. The Buku Makna waits in the dusty mushola. Every surah whose stories are resolved lights a lantern there (at most five are drawn).
- **Stories:** after a surah, two or three tensions between villagers, one at a time; each teaches a part of the surah again (choose the ayah, hear it, read it), then an ayah or hadith card. The next surah waits until they are resolved, also for players who are further along (extra missions). Written: Al-Fatihah (2), An-Nas (2), Al-Lahab (3). Surahs without a file in `content/cerita/` do not block.
- **Kakek instead of Pak Ustaz/Ustazah** in the village lines of Al-Ikhlas, Al-Lahab and Al-Kafirun. The reading helper is still called Pak Ustaz, and so is the man on the trade route.
- **Pictures:** everything is modelled and rendered by `tools/scenes` into `img/world` (places in three lights, id maps, houses, crops) and `img/people` (portraits: four moods, with and without eyes, patches for talking and blinking, a greeting for the first conversation). Player looks and most villagers are neutral busts recoloured in `js/faces.js`.
- **Code:** `js/world.js` (places, walking, camera, who stands in front), `js/sprite.js` (walking figures, 8 directions), `js/faces.js`, `js/cerita.js` + `content/cerita/*.json`; the map part of `js/farm.js` is new, shop, planting, watering, house and lessons are as before. `S.at` (place and position), `S.buku`, `S.cerita`, `S.kenal` are new in the save; `S.pos` is left alone, so the old game can still open the save.
- **Tests:** new `village-stories`, `whole-path`, `old-save`; updated `full-map`, `bima-intro`, `fatihah-first`, `i18n`. `phase0-playthrough` and `v3-visuals` describe the old map (`whole-path` replaces the first).
- **Tests for it:** `tests/trade-route.mjs` walks all 33 stops in the six areas in guest mode (the surah lessons are marked as learned) and checks that nobody to be met is hidden. It found two things, both fixed here: Kakek stood behind the Balai Desa (`takatsur_2` moved to 9,11), and "Lanjut" was dead on hadith cards. The second one was also in the live game and was fixed there on 2026-12-28.
- **Perjalanan Dagang, painted:** the six areas are pictures in `img/niaga` (`<area>.webp` plus `<area>.ids.png`, which holds the row each tree or house stands on, so people pass behind them). `tools/scenes/niaga.js` builds them from the same `content/dagang/story.json` areas and `js/dunia-grid.js` tiles the game walks on; the rules, paths and stops in `js/dagang.js` did not change. After changing an area's map, render it again: `node tools/scenes/render.mjs trade <area>` (and `cart` for the cart), or the picture and the walkable tiles no longer match.
- **Not done:** a real iPhone (speed, memory, notch); the signed-in tests; the boss games still have the old scenery (the figures are new); stories for the other eight surahs; tafsir for them; Sawah and Bukit.

## 2026-12-28: Hadith cards in Perjalanan Dagang
- **Bug:** on a hadith card "Lanjut" did nothing and "Lihat lengkap" skipped ahead without showing the text (`card()` in `js/dagang.js` took the first button it found, which belongs to the card itself). Cards with an ayah were fine.
- **Fixed:** "Lanjut" goes on, "Lihat lengkap" opens the full hadith. Checked in guest mode at Pak Burhan's stop, before and after the fix.

## 2026-12-28 — Desktop is upright again: locked land no longer shows
- **Why:** full screen on a desktop showed the whole village at once, with TANAH BARU, TANAH PAK KADES and all their plots, which spoiled the story.
- **What players see:** never more than 12 tiles across. Desktop: the game sits in an upright frame in the middle (the farm, a friend's farm and Perjalanan Dagang). A phone held sideways: a square map on the left, the status bar and text box beside it. Phones held upright are unchanged.
- **How:** `tilePx` in `js/view.js` is the short side / 12; the frames are in `css/fit.css` (`--gamew`, `--map`). `measure()` ignores floating parts that are beside the map.
- **Still visible, as before:** walking to the hedge shows a few tiles of the land behind it. The planned village with separate places solves that.
- **Tests:** `full-map.mjs` now also checks that locked land is out of sight from the house.

## 2026-12-28 — The map fills the whole screen; a long text no longer shrinks it
- **What players see:** the map covers the full screen on every phone, upright or on its side, and on a desktop (landscape). The status bar, the text box and the tabs float over it. The text box has its full height from the first letter, long texts scroll inside it with the buttons always visible, and short messages (toasts) appear under the status bar. The same for a friend's farm and Perjalanan Dagang.
- **The bug:** `fitCanvas()` gave the map only the height left over by the text box and kept a fixed 12×11 shape, so more text meant a smaller map in both directions.
- **How:** new `js/view.js` (fit, camera, taps, countryside) used by `js/farm.js`, `js/visit.js` and `js/dagang.js`; `VC`/`VR` are gone. About 12 tiles across on a phone, about 26–28 on a desktop. The village is still 27×17 with the same coordinates, so saves are untouched; the woods around it are scenery only. The camera keeps the player above the text box and slides up only when a tall box would cover them. Styles: top of `css/fit.css`.
- **Removed:** the walking hint under the text box on tall screens (Kakek's welcome explains it). The visit page's hint is one sentence shorter.
- **Also fixed (live bug since 34307c1):** in `js/main.js` the call `intro()` had ended up behind a `//` comment, so a brand-new signed-in player stayed on the "Menyiapkan pengenal bacaan" screen and never reached the farm.
- **Tests:** new `tests/full-map.mjs` (five screen sizes); `tests/bima-intro.mjs` taps through `tileScreen()`.
- **Not tested:** a real iPhone (frame rate, notch, Safari's bars) and the signed-in tests (`phase1`, `phase3`–`phase8`), which need the test accounts.

## 2026-11-28 — Going back and forth everywhere (Ricky)
- **What players see:** nothing is one-way any more. In a lesson (Dengar, Kenali, Cocokkan, Susun) and in Surat Utuh there is a "◂ Kembali" button on every step after the first, and the dots at the top can be tapped to jump to a step already reached; a step already passed opens with "Lanjut" ready, and keeps what was done (cards turned, pairs matched, tiles placed). The watering quiz keeps every question of that watering: ◂ shows an earlier one as it was left (right answer green, no sound), "Lanjut ▸" goes forward through them, and a new question is only drawn at the end. The same in a customer's questions on the trade route. The Akhlak stories can be walked back and forth through their four parts (the problem, "Buka kitab", the source cards, the thanks) and each part's lines; the question comes back solved with its options in the same order. Every NPC dialog line except the first has a ◂ button, so a story or a hint can be read again.
- **Scoring is unchanged:** words, coins, XP, stars and the first-try record are given once, when they were before. A solved question is never asked again; going forward past the "Buka kitab" question still needs the right answer; trade-route sales, coin gifts and cart loads never run twice when the story is walked over again.
- **Code:** `backBtn`, `fwdBtn`, `stepNav` and tappable dots in `js/lesson.js` (the lesson and Surat Utuh now build each step once and keep it); `renderQ` takes an optional 4th argument to show an answered question read-only and passes the picked option to its callback; `waterQuiz` in `js/farm.js` and `customer()` in `js/dagang.js` keep a history list; `dialog()` in `js/farm.js`, `scene()` in `js/dagang.js`, `talk()` in `js/siram.js` and the story stages in `js/akhlak.js`. CSS at the end of `css/game.css`. The back button is last in the page and shown first with CSS `order`, so tests (and anything else) that click "the first button" still move forward. Rule added to CLAUDE.md.
- **Left as they were (on purpose):** the boss games and the goat (timed), the reading/recitation screens (`recite.js`, the reading ladder in `siram.js`), the one-off "Satu soal arti" and Adik's word question in the watering events, and the celebration pop-ups.
- **Tests:** new `tests/back-and-forth.mjs` (guest mode, no model, no account): lesson back/forward/dots without double counting, the watering quiz through several rounds (history, no new question drawn, finishes once even with the timers), dialogs, and the whole Akhlak story with the single coin payout; all pass. `phase0-playthrough`, `fit-height`, `phase1c-google`, `check-syntax`, `stats`, `whatsapp` and `dagang-content` give the same result as before the change. **Not run:** `phase8-akhlak` and `v3-visuals` (fail the same way on the unchanged code here: they need the real Supabase client / are stale), `practice-lock` and `siram-ladder` (need the real model), and everything that signs in. Nothing was committed or pushed.
- **Open for Ricky:** (1) Playtest on the iPhone: the ◂ button in the small dialog box under the farm (it is an icon-only button) and the two buttons side by side in the panels. (2) The trade route's scenes can only go back over spoken lines and source cards, not over the "Terjual…" / "Gerobak berisi…" notices; say if you want those readable again too. (3) The reading steps (recording) have no Back: say if you want a way back to the ayah text from the reading page.

## 2026-11-23 — Google is the only login (Ricky)
- **What players see:** the start screen is just the Google button, "Coba dulu tanpa akun" and the avatar toggle. The email/password form, "Belum punya akun? Daftar" and "Lupa kata sandi?" are hidden. The account box for a trial player now says "Masuk dengan Google".
- **How:** `ONLY_GOOGLE = true` in `js/account.js`; the Google-only screen is one small branch (button, trial card, avatar toggle). The email code is still in the file, unchanged and unused, behind that flag — flip it to `false` to bring the form back.
- **If Google cannot load:** the button area is replaced by "Tombol Google belum bisa dimuat…" and a "Muat ulang" button (the old code silently removed the button and left only the email form, which is now hidden, so the card would have been blank). Checked with Google's script blocked.
- **Fix after the first push:** the "Muat ulang" button carried its layout in an inline `style="display:block"`, which beats the `hidden` attribute, so the link showed on every visit even with Google working. The layout is now applied only when the fallback appears, and `phase1c-google` asserts the link stays invisible while Google works.
- **Tests:** `tests/phase1c-google.mjs` rewritten (button rendered inside 390px, no `#em`/`#pw`, trial still offered, fallback text + reload button without GIS). `tests/phase1-account.mjs` updated (start screen waits for `#gbtn`). `tests/lib.mjs` `login()` now signs in with the app's own Supabase client and reloads, since the form is hidden; every test that used it keeps working. `phase1c-google` passes (all 7 checks) and a guest-start check (trial → naming screen, no console errors) passes. `check-syntax js` passes.
- **Not run:** the signed-in tests (`phase1-account`, `phase3+`) need `KM_EMAIL`/`KM_PASS`, which were not in this session.
- **Note for Ricky:** new players now sign up with Google, so the sign-up form's "Nama panggilan" and WhatsApp fields never show. The trigger fills `display_name` from the Google name and the number comes from the one-time "Satu langkah lagi" screen after login, so nothing is lost.

## 2026-12-09 — Anonymous stats on hikma.web.app, and the sign-in funnel (Ricky: "you can do it by yourself")
- **Why:** the promo videos send people to hikma.web.app, which reported nothing; and since everyone must sign in, we need to see how many get past the sign-in screen.
- **What changed:** `js/stats.js` now also reports on `hikma.web.app` and `hikma.firebaseapp.com` (same Umami website; the dashboard's hostname filter separates them; preview channels and lookalike hosts stay out). The hub counts as `/hub`; referrers between our own addresses are dropped. New fixed screens, each once per page load: `/masuk` (sign-in), `/whatsapp`, `/siapkan` (recognizer download), `/kebun` (the farm or Kakek's welcome), `/pelajaran` (a lesson). Nothing else is sent; same privacy rules (no names, IDs, codes, query or hash text).
- **Reading the funnel in Umami:** Pages → visitors for `/masuk` → `/whatsapp` → `/siapkan` → `/kebun` → `/pelajaran`. Filter by hostname to compare the two addresses. Players who are already signed in skip `/masuk`.
- **Checked:** the collector answers CORS for any origin, and the server keeps no domain list, so nothing had to change on monitor-km. `privasi.html` ("Statistik anonim", hosting line) updated.
- **Tests:** `tests/stats.mjs` (12 checks, 2 new: hikma host, hub, referrers; `kmScreen` allow-list, once per load, hash routes win, before Umami loads). New `tests/stats-hikma.mjs` (serves the local files as https://hikma.web.app in Chrome and catches the collector requests without sending them): `/hub`, `/masuk`, no query text or personal data, fixed title, right hostname.

## 2026-12-09 — Al-Fatihah teaches both words of ayah 2: Rabb and al-ḥamdu (Ricky)
- **What players see:** when Kakek gives the first rice seed he now says ayah 2 has two words we say every rakah, *al-ḥamdu* and *Rabb*; he explains Rabb (tarbiyah, as before) and promises "a riddle about al-ḥamdu" at harvest. Each morning while the first rice grows: "Lihat, padimu tumbuh sedikit lagi. Begitulah makna Rabb…". Tapping the ripe rice the first time opens **Panen pertama**, three steps that can be walked back and forth: (1) recall what Rabb means (picture answers), (2) the riddle "pujian bisa bohong, mana yang paling mirip ḥamd?" (hugging Mum and thanking her vs flattering after a bad report vs praising a passing car; a wrong pick says why), (3) madḥ / syukur / ḥamd cards (Ibnu Katsir, Ibnul Qayyim), "segala pujian seperti itu milik Allah, Rabb seluruh alam…", and the hadith "…alhamdulillah memenuhi timbangan…" (muslim:328, verbatim). The button is "Alḥamdulillāh! Panen ▸". Shown once (`S.hamd`); later rice harvests are normal. Nothing is scored. Players who already harvested rice see it at their next rice harvest.
- **Why this shape:** Rabb is felt while the rice grows (three game days, a reminder each morning), and ḥamd is met at the moment of receiving (the harvest), so the two words are spaced out and tied to what the child is doing. Recall before re-explaining (retrieval practice); a funny riddle carries the ḥamd idea from the promo video.
- **Code:** `HAMD_HARVEST` and the new `FATIHAH_KAKEK` lines in `js/data.js`; `hamdHarvest()` in `js/lesson.js`; the harvest hook and morning lines in `js/farm.js`; CSS at the end of `css/game.css`; English in `js/i18n/en.js` (the hadith uses the English edition directly). Lines listed in `docs/CONTENT_REVIEW.md` (10–16) for the ustaz.
- **Tests:** new `tests/fatihah-hamd.mjs` (16 checks: the hadith quote is verbatim from `sources`, three steps, wrong answers explained and blocking, back keeps answers, harvest once, the next rice harvest goes straight through, English). `fatihah-first`, `i18n`, `bima-intro` pass.

## 2026-12-09 — Everyone signs in; no more trial (Ricky: "everyone needs to login for now")
- **What players see:** the start screen is only the Google button (and the avatar eyes toggle). "Coba dulu tanpa akun" is gone, `#/tamu` opens the start screen, and the error screen offers "Muat ulang" instead of "Main tanpa akun".
- **Old saves on a device:** "Lanjutkan kebun lama di perangkat ini" is gone too, and a remembered "play on this device" choice is cleared. The start screen says "Ada kebun lama di perangkat ini. Masuk dulu, nanti kebunnya bisa dipindahkan ke akunmu."; after signing in, the existing "Pakai progres lama di perangkat ini?" prompt moves it into the account. Nothing is deleted.
- **Code:** `ALLOW_TRIAL` in `js/account.js` (true only on localhost/127.0.0.1, so development, `#/tamu/demo` and the guest-mode tests keep working); used in `js/main.js` for `#/tamu`, the old device save and the error fallback. To bring the trial back for players, set `ALLOW_TRIAL = true`.
- **Tests:** new `tests/login-required.mjs` (opens the local server under a non-local name with Chrome's host mapping: no trial, `#/tamu` → start screen, old save not playable and mentioned, choice cleared; localhost still has the trial): 8/8. `phase1c-google` had a flaky fixed 3 s wait for the "no Google" case (failed about half the runs, also before this change); it now waits for the reload button. `bima-intro`, `fatihah-first`, `i18n` pass.

## 2026-12-08 — Al-Fatihah is the first quest (Ricky)
- **What a new player sees:**
  1. Kakek's welcome, then **Adik** comes out of the house: "Tadi waktu salat Magrib… aku membaca Al-Fatihah cepat-cepat. Memangnya artinya apa sih, Kak?"
  2. The child learns the 7 ayat (listen, cards, match, arrange), then Surat Utuh: ordering in two parts (1–4 | 5–7, the halves of the hadith `muslim:598`), "Jelaskan ke Adik" (ayat 6), and reading the surah in two halves.
  3. Adik's thanks, then **Kakek**:
     - the hadith (the Lidwa wording, word for word);
     - the word **rabb** (ar-Rāghib: tarbiyah, growing something little by little until complete);
     - the **first rice seed**: "Padi juga tumbuh sedikit demi sedikit. Begitulah Allah, Rabb seluruh alam, merawat dan menumbuhkan kita, tahap demi tahap."
  4. The seed is ready to plant, given once even if the dialog is walked back through. Then **Bima** arrives with An-Nas, as before.
- **Players who started before** (Bima came, or any of the 10 learned/solved): nothing changes in their story. Al-Fatihah is an **extra mission** in the 📜 Jurnal ("Misi tambahan", "Bantu Adik ▸").
- **Code:**
  - `js/fatihah.js` (exact copy of `content/dagang/surah-1.json`, inlined so the first quest works offline).
  - In `js/data.js`: `DATA.unshift(FATIHAH)`, `SURAHS = [1, ...ORDER]`, `EVENTS` starts with 1, `QUEST[1]` (Adik, crop `rice` "Padi", 3 days), `FATIHAH_KAKEK`, `EXPLAIN[1]`, `MTITLE[1]`, `PART_SURAHS` has 1.
  - `ORDER` stays the original 10 on purpose: it places the villagers' houses (Adik lives at home), the bosses, and when Akhlak/Dagang open.
  - `legacyStart()`/`storyEvents()` in `js/state.js`.
  - `questDone()` in `js/lesson.js` (Kakek's gift).
  - Rice art in `js/art.js`.
  - English for every new line (Saheeh International / the English hadith edition for the religious ones).
- **Tests:**
  - New `tests/fatihah-first.mjs` (15 checks: the copy is identical, Adik first, Bima after, one seed even going back and forth, legacy players, rice art). `bima-intro` now checks that the first villager (Adik) arrives.
  - `word-audio` also checks Al-Fatihah's 29 clips against its own reviewed boundaries (230 words, all ok).
  - back-and-forth, fit-height, i18n, dagang-content, phase1c-google, stats: pass.
  - A full playthrough of the quest in the browser: no errors.
- **Open:**
  1. **Ustaz review** of the new lines (CONTENT_REVIEW.md, "Al-Fatihah sebagai quest pertama"), especially Kakek's *rabb* line and the ar-Rāghib page.
  2. **The trade route still teaches Al-Fatihah at the Persimpangan.** For a player who learned it in the village it now works as review (no first-time coins again). The design says to turn that stop into a murajaah; not done yet.
  3. **Pacing:** the first quest gives about 300 XP (7 ayat + Surat Utuh), so a new player reaches Level 4 on Al-Fatihah, with three level-up pop-ups in a row.

## 2026-12-08 — Google button on hikma.web.app (Ricky: "Tombol Google belum bisa dimuat")
- **Cause:** on a slow network Google's script arrived after the hard 10 s limit (simulated slow 3G: 10.1 s); it only started after the Supabase settings check; a failed check switched Google off for the visit; a failure was never retried. In a normal browser both addresses worked.
- **Fix (live, `1f28430`):** settings check and Google's script load in parallel; a failed check no longer disables Google; 25 s limit; the start screen retries 6 times over about a minute and brings the button back without a reload; the help shows a code (`blocked` = a content blocker or network error, `timeout`, `off`, `error`); the Google area is really hidden on failure (its inline display beat `hidden`). `tests/phase1c-google.mjs` updated (10/10).
- **If Ricky still sees it:** ask for the code under the message.

## 2026-12-08 — English hadith for the stories (Ricky: steps 1–2)
- **What players see (English):** the 13 hadith cited in the Akhlak and Perjalanan Dagang stories now show in English on the source cards and as the quiz options, with both references ("Sahih Muslim, Book 45, Hadith 134 · HR. Muslim no. 4719 (Lidwa)"). "Show the Arabic and the full Indonesian" opens the library text. Indonesian players see no change.
- **Source and matching:** fawazahmed0/hadith-api (public domain). Matched to each Lidwa hadith by its Arabic text, never by number (the numberings differ); every English matn read against our Indonesian. Table and the two judgement calls (Bukhari 201's broken translator note left out; muslim:5258 → the full-text twin) in `docs/CONTENT_REVIEW.md`.
- **Data:** `sources` has new columns `english`, `english_ref`, `english_attribution`, `english_note` (migration `20261208090000_sources_english.sql`, **applied**), copied into `source_rows` by the snapshot tools (both now copy the English columns). Hadith posted on Beranda that aren't among the 13 keep the Indonesian with a note (step 4 not done, by choice).
- **Also fixed:** source cards inside `.cards` inherited right-to-left from the word-card layout, so their text was right-aligned (Indonesian too). They are left-to-right now.
- **Tests:** i18n 15, dagang-content 421 (English fields equal the live table), back-and-forth 76, bima-intro 3, phase1c-google 10: all pass.

## 2026-12-08 — Ustaz review of the content applied (Ricky)
- **Review done:** `docs/CONTENT_REVIEW.md` revised: the story lines that retell hadith/ayat are approved (including "takaran yang kecil" for the mud, the trade-route parts, and Pak Haris's reflection), and the English table is final.
- **Applied:** English #19 → "Which ayah talks about people who backbite and mock others?"; #71 → "…His wealth and what he gained did not help him." (same tense as #101).
- **Qur'an source cards in English now show Saheeh International** (the ustaz's suggestion) instead of the library's Indonesian: the 97 ayat of the game's surahs plus 7:31 and 14:7, which the stories cite (`EXTRA` in `js/i18n/quran-en.js`, fetched by `content/tools/quran-en.mjs`). An ayah the game doesn't have (a post on Beranda citing another surah) and every hadith keep the Indonesian text with a note.
- **Test fix:** `tests/back-and-forth.mjs` failed about one run in four: it always taps the first answer (right 1 time in 4) and gave up after 14 questions, before 3 right answers finished the watering. Now up to 40 questions; 5 of 5 runs pass. Not a game bug.
- **Tests:** i18n (14, incl. the new source-card checks), bima-intro, back-and-forth, dagang-content pass.

## 2026-12-08 — Papan Hafalan and "Buka semua misi" removed (Ricky)
- **Removed:** the Papan Hafalan (📋 kanban of the 10 surahs, `js/kanban.js` and its CSS) and the setting "Buka semua misi tanpa urutan (termasuk boss)", which never unlocked anything (`activeEvent()` always returned the first unfinished mission). `S.unlockAll` is no longer read; old saves that have it are unaffected. The villagers keep their fixed story order.
- **Kept:** the localhost-only test save `#/tamu/demo`, now in `js/demo.js`.
- **Also live in this push:** the back-and-forth navigation and renaming work from 2026-11-28 (see that section), rebased onto the bug fixes and languages; English added for its new texts.
- **Tests:** bima-intro, back-and-forth, fit-height and i18n pass.

## 2026-12-07 — Bahasa Indonesia + English, and Hikma: a home for several games (Ricky)
**Live since 2026-12-08** (Ricky approved the merge). Indonesian is the default on every address and browser; English only after tapping EN (Ricky, 2026-12-08).
- **What players see (Indonesian):** nothing changes in the game except two small **ID | EN** chips on the start screen and a "Bahasa · Language" box in ⚙ Pengaturan.
- **English (beta):** the whole game — start screen, Kakek's welcome, every villager story, lessons, shop, journal, board, settings, bosses, the trade route and the Akhlak stories — in English. 1,441 strings, translated by four agents with one glossary (Grandpa Umar, Meaning Coins, Surah/ayah, MashaAllah…). The game is called **"Garden of Meaning"** in English (`LANGS` in `js/i18n.js`; change it there).
- **Religious accuracy:** English word meanings come from Quran.com's word-by-word English and ayah translations from Saheeh International (`js/i18n/quran-en.js`, all 381 words / 97 ayat matched by position, no mismatch). Hadith source cards stay in the Indonesian of the `sources` library with a note; we never translate them. The 104 English story lines that retell an ayah or a hadith are listed in `docs/CONTENT_REVIEW.md` for the ustaz.
- **Hikma hub:** on hikma.web.app the root is now "Hikma — Learn to be a good Muslim through play" with the games: Kebun Makna (Play ▸) and a "coming soon" card. The game opens as `?g=kebun-makna` with a "◂ Hikma" link back. km.generasimerdeka.com still opens the game directly. One account and one language choice for all games. Future games save in a new `platform_saves` table.
- **How it works:** `js/i18n.js` (dictionary keyed by the Indonesian text + a DOM observer; Indonesian players run none of it), `js/i18n/en.js`, `js/platform.js`, rules in CLAUDE.md. Tools: `content/tools/i18n-extract.mjs` (find untranslated text), `content/tools/quran-en.mjs` (rebuild the English Qur'an data).
- **Tests:** new `tests/i18n.mjs` passes (dictionary placeholders, English Qur'an coverage, Indonesian default on localhost, hub in English, game opens from the hub, Kakek's welcome and An-Nas 1 in English, no page errors). A screen sweep in English found no Indonesian left on the start, onboarding, farm, panels, journal, board, shop and settings screens of a new game and the demo save. The Indonesian tests give the same results as before.
- **Applied 2026-12-08:** `20261207100000_platform_saves.sql`.
- **Decided (Ricky, 2026-12-08):** keep "Garden of Meaning"; Indonesian is always the default; merge and go live.
- **Questions for Ricky:** (3) Hadith cards in English mode show the Indonesian text: do you want an English hadith source (for example sunnah.com, with its own numbering) added to the `sources` library later? (4) Ustaz review of the English lines in CONTENT_REVIEW.md before English is announced.

## 2026-12-07 — Bug hunt: 12 fixes (Ricky: "Bug hunt the current game")
Three review agents read and played the live game (trial mode, faked sign-ins with every Supabase request answered locally; nothing written to the live backend). Every fix below was reproduced first and re-checked after.
- **Bima never came** (the bug Ricky reported again): tapping the sign (or a tree, an empty plot, a gate) during Kakek Umar's welcome replaced it, its "Oke" went to the idle line, "Siap!" was gone and `introActive` stayed on. `idleDialog()` now shows the welcome again until "Siap!". `tests/bima-intro.mjs` (fails on the old code). Pushed separately the same night.
- **"Mulai ulang dari awal" broke the game until a reload:** `fresh()` lacked `whole/wholeStars/reviews/slv/vh` (only `migrate()` at boot added them): the Jurnal didn't open and the last ayah of An-Nas threw, looping forever. Added to `fresh()`.
- **Cloud save could lose the newest progress:** a change made while an upload was in flight was marked as sent; closing the app within 3 s lost it and the next start loaded the older cloud copy. `push()` now keeps the save dirty when it changed meanwhile.
- **"Lanjut belajar" restarted at ayat 1** when all ayat were done but Surat Utuh wasn't (reload on the last celebration, or ◂ in Surat Utuh). It now opens Surat Utuh.
- **A new account watered with the old quiz for its whole first session** (the read-aloud watering, Akhlak and Dagang were only installed on later starts). `installChapters()` in `js/main.js` runs on every way into the game.
- **Daily village events were used up when watering fell back to the quiz** (no model): Ibu's thanks, the goat and Adik's game silently vanished. The event is only taken when the reading can be checked.
- **Offline with an expired login:** about a minute of blank page, then the login screen, and the saved farm couldn't be opened. With a cached profile on the device, the profile, the save and the visits now give up after 8 s (1.5–2 s when the phone says it's offline) and the farm opens from the device copy. A new device still waits (no wrong login screen on a slow network).
- **22:00 after a reload froze the day** with no sleep prompt: the idle line now offers "Tidur 💤" whenever it's 22:00.
- **Leaving a boss during its countdown** kept playing its sounds on the farm: the timers check the panel is still open.
- **The Kebun tab on the farm** reloaded the game (and the 90 MB model screen): now does nothing when you're already there.
- **Toasts swallowed taps** on the dialog buttons under them (`pointer-events:none`); **the trial ribbon covered panel titles and the HUD** (they now start below it).
- **Pengaturan → Progres counted the 6 trade-route surahs** before they're unlocked ("0/97 ayat" for a new player): it counts the 10 village surahs.
- **Server timestamps (security):** players could set `created_at`/`created_on` on their own posts, comments, waterings and activity, beating the daily limits, pinning posts with a future date, or hiding a friend's visits with a 2099 date. Migration `20261207090000_server_timestamps.sql` makes the server set them (applied 2026-12-08).
- **Not fixed (needs Ricky):** "Buka semua misi tanpa urutan" does nothing: `activeEvent()` returns the first unfinished mission either way, so the switch never unlocks anything (the Papan Hafalan honours it, the Jurnal doesn't). Either remove the switch, or give each mission in the Jurnal a start button when it is on (bosses then need a guard: with no learned words `makeQ` returns null and the boss crashes). Which one?
- **Tests run:** bima-intro, fit-height, stats, dagang-content, word-audio pass; the agents' own repro scripts now show the fixed behaviour. v3-visuals, practice-lock, phase0-playthrough and split-monolith fail exactly as on the unchanged code (stale tests / need the real model). Nothing that signs in was run (no test credentials).

## 2026-11-21 — Surat panjang dibagi per bagian (maks. 4 ayat), Al-Kafirun sampai Al-Fil (Ricky)
- `partsOf(no)` in `js/data.js` splits Al-Kafirun (6 → 3+3), Al-Ma'un (7 → 4+3) and Al-Fil (5 → 3+2) into even parts of at most 4 ayat. Add a surah number to `PART_SURAHS` to extend it (An-Nas, Al-Falaq and Al-Lahab are not included: they come before Al-Kafirun).
- Used by: "Susun urutan ayat" in Surat Utuh (one page per part), the whole-surah reading after it (`hooks.afterWhole`, one recording per part) and watering (`siram.js` parts, "Siap" needs every part). The per-ayah word arranging was already one ayah at a time.
- Not run: the browser tests (`siram-ladder.mjs` needs Chrome + the model); only `node --check` and a check of the split. Playtest Al-Kafirun on the phone.

## 2026-11-19 — WhatsApp number is mandatory during beta (Ricky)
- **What players see:** the sign-up form has a required "Nomor WhatsApp" field (`0812…`, `+62…`, `62…` and `812…` all work; other countries need a `+`). Anyone who signs in without a number (Google sign-in, accounts made before this change) gets a one-time screen "Satu langkah lagi" before the game, with a "Keluar" link. The own Profil page shows the saved number (only the owner and the admin see it) and an "Ubah" button.
- **Where it is stored:** new table `beta_contacts(profile_id, whatsapp, created_at, updated_at)`, digits with country code and no "+" (`6281234567890`). It is **not** in `profiles`, because every signed-in player can read `profiles`. RLS: the owner reads and writes their own row, the admin reads all. Email sign-up sends the number in the sign-up metadata and the `handle_new_user` trigger saves it.
- **Code:** `js/phone.js` (parsing, pure), `js/whatsapp.js` (gate screen, profile box, save), hooks in `js/account.js`, `js/main.js` (`login` handler and `route()`), `js/social.js`. `privasi.html` now says what is collected and who can see it.
- **Degrades gracefully:** until the migration is applied, the gate is skipped (a missing table counts as "no gate") and the profile box is hidden, so nobody is locked out. The sign-up form already asks for the number, but it is saved by the trigger.
- **Tests:** new `tests/whatsapp.mjs` (number parsing, no browser): passes. `check-syntax` and `stats` pass. `tests/lib.mjs` `login()` now fills the number screen if it appears (env `KM_WA`, default a dummy number). **Not run:** the browser tests, the signup form on a phone, and the gate against the live backend (the migration is not applied yet).
- **Applied 2026-11-19** to the live project through the Supabase connector (`beta_whatsapp_contact`); 6 existing accounts got the placeholder; RLS on, anon cannot read. Needs applying: (none).
- **Admin list (Ricky asked):** `#/admin` now also lists every tester with name, `#username` and number, plus a 💬 wa.me link. Counts show real vs placeholder numbers.
- **Existing accounts (Ricky: family):** the migration gives every current profile the placeholder `620000000000` (shown as "nomor sementara", no wa.me link; Profil says "Belum diisi" and they can replace it).
- **Open for Ricky:** (1) remove the table and the gate when the beta ends. (2) The number is not verified (no OTP), so a mistyped number is possible.

## 2026-11-17 (later) — Tahap A + A2: watering = reading the surah aloud, with a village event once a day
- **What players see:** tapping a plant to water it opens a reading page for its surah (`js/siram.js`). Help shrinks each time a reading passes (≥ 50% green, the same bar as everywhere): 1 Tirukan (the recitation plays first, full text) → 2 Baca sendiri (full text, ▶ on request) → 3 Huruf awal (first letter of each word; words with ال show the article and the next letter) → 4 Kata pertama (first word of each ayah + the Kemenag meanings below) → 5 Hafalan (no text). Hidden words can be peeked (tap). Two failed waterings in a row drop one level. After reading: one meaning question. Surahs longer than 7 ayat are read in two halves, alternating.
- **Siap:** the game marks a surah ✅ Siap when every part passed at level 4–5 with at most one peek per ayah, plus 2 meaning answers right. A pop-up says so; watering goes on. Surahs solved before this update count as Siap (`S.siapInit`). Nothing is gated by Siap yet (Tahap B).
- **Events (A2), one per game day, in turn:** Ibu brings lunch and asks to hear the surah (+5) · a goat gets into the garden, tap it 3 times (+5) · Adik repeats the reading with one wrong word, pick the right one (+3) · the quest's villager visits and asks a question (+5/+2) · Kakek sends you to deliver vegetables to a villager who asks a question (+5/+2). No event mentions a religious practice (so no source is needed).
- **Fallback:** if the recognizer can't run (error, blocked, or no reading was checked, e.g. no microphone), watering falls back to the classic 3-answer quiz. Without `js/siram.js` the farm works as before (`hooks.water`).
- **Code:** `practice()` in `js/recite.js` is exported and takes `opt` (masks, peeks, hide ▶, autoplay, Lanjut off until one reading, a result callback). `water()` in `js/farm.js` calls `hooks.water` and keeps the old quiz as `waterQuiz`. State: `S.ladder[no]`, `S.siap[no]`, `S.evDay`, `S.evN`. Activity log kinds: `siram`, `siram_event`, `siap`.
- **Tests:** new `tests/siram-ladder.mjs` (real model + Chrome fake mic playing Alafasy's An-Nas): levels 1→5 show the right text, a peek reveals one word, Lanjut is off before reading, every reading scored 100%, the ladder climbs, Siap after level 4, all 5 events played, no page errors: passes. `dagang-content` and `stats` pass. `phase0-playthrough` plays An-Nas to the end, then fails reading the guest save (trial saves nothing since 2026-11-14; an old test problem). `check-syntax.mjs` needs a folder argument (old). Playwright was installed in a scratch folder, not in the repo.
- **Not checked:** a child's own voice and a real iPhone. Watch whether level 3 is too hard or too easy, and how long a whole-surah check takes on the iPhone 13.
- **Fix (2026-11-18, Ricky saw the old quiz):** when the recognizer wasn't ready on the phone (crashed last time, error) watering silently fell back to the old quiz. Now the reading page always opens, says why Pak Ustaz can't listen (with "Coba lagi"), and Kakek explains before the quiz. Or the phone still had the old files cached (`max-age=600`): fully closing the Safari tab fixes that.
- **CLAUDE.md rule 7** updated: the overhaul is approved; the design doc is the plan. Next: Tahap B (Siap opens the next surah; harvest = read the whole surah).

## 2026-11-17 — Gerobak yang didorong di Perjalanan Dagang; rancangan rombakan 15 surat
- **Gerobak (live after push):** in the overworld the player now pushes a wooden cart (in front when walking, behind or beside when talking). The wares sit on it as crop pictures (up to 6). Loading: vegetables fly from Kakek into the cart. Selling: vegetables fly from the cart to the buyer, coins fly back, "+16" floats up, and the cart bounces. The top bar shows crop icons ×count instead of text. Code: `drawCart`, `fly`, `animSell`, `animLoad` in `js/dagang.js`; CSS `.jcart`/`.jveg` in `css/fit.css`. Checked in a 390×844 browser: load, walk right and up, two sales. Not checked on a real iPhone.
- **Design:** `docs/RANCANGAN_15_SURAT.md` (watering = recitation ladder 1–5, small events between waterings, the game judges readiness itself, 3 regions × 5 surahs, Al-Fatihah as the first quest). Nothing of the overhaul is built yet. Next: Tahap A + A2.
- **Decisions taken (Ricky asked Claude to judge):** "Siap" = whole surah at ladder level 4–5, ≥ 50% green, at most 1 peek per ayah, 2 meaning questions right; watering continues after Siap; harvest is a reward, not a gate; adult-listens button after 3 harvests without Siap; Amtar's finished surahs count as Siap.
- **Questions for Ricky:** Al-Fatihah as quest 1 (plan in section 13 of the design); ustaz review of the new part-2 stories once written.

## 2026-11-16 — Anonymous stats with Umami (Ricky)
- **What:** the game now reports visits, screens, game errors and load speed (Web Vitals) to our own Umami at https://monitor-km.generasimerdeka.com (Vercel Hobby, region sin1, + a separate free Supabase project `monitor-km`, Singapore). Repo: `RickySaif/monitor-km` (public snapshot of Umami v3.5.0; a daily GitHub Action syncs 3.x releases, a 2-day keepalive keeps the free database awake).
- **Privacy:** `js/stats.js` runs only on `km.generasimerdeka.com` and rewrites every payload: the address becomes a fixed list of screens (`/beranda/ikuti`, `/profil`, `/grup/detail` ...), IDs, room codes, tokens, queries and hashes never leave the device, the referrer is cut to its origin, the title is fixed, and error text is redacted. No cookies. `tests/stats.mjs` (10 checks) passes.
- **Pages:** the script is on `index.html`, `privasi.html` and `syarat.html` only (not the dev pages). `privasi.html` has a new "Statistik anonim" section, updated storage text and an "updated 16 November 2026" date.
- **Checked live (390×844, iPhone user agent, headless Chrome):** `kebun.js` 200, `POST /api/kebun` 200; screens stored as `/`, `/beranda/jelajah`, `/grup/detail`, `/profil`; a thrown test error arrived with path `/grup/detail`; load speed arrived. A SQL sweep of every stored text column found no token, UUID, email or family code. Umami also stores a rough country and city from the IP (the IP itself is not stored); the privacy page says so. Test events were deleted. Note: Umami drops bot traffic silently, so headless Chrome with its default user agent stores nothing.
- **Questions for Ricky:** (a) `privasi.html` still describes child accounts, a PIN and the parent dashboard, which were retired today. It needs a rewrite of "Data yang kami simpan", "Siapa yang bisa melihat" and "Menghapus data". Shall I do it? (b) The old `/ortu` route is not in the stats allow-list because it no longer exists.
- **Admin login:** the Umami admin password is not in any repo (Ricky keeps it in a password manager). To stop your own visits being counted, run `localStorage.setItem('umami.disabled','1')` in the browser console on km.generasimerdeka.com.

## 2026-11-16 — Parent/child accounts, family codes and spouse linking retired for good (Ricky)
- **Progress copied:** Amtar's save (the further-along child account: 9 surahs, boss1–3, level 10, 2,320 XP) was copied to **amtar.philosophy@hotmail.com** (`game_saves` v399, `farm_public`, avatar). Then both child accounts (`Amtar`, `Amtar P`) were deleted. Amtar P's save (7 surahs) was not kept anywhere, by Ricky's choice.
- **Backend (applied 2026-11-16, migration `20261116090000_retire_family_and_spouses.sql`):** dropped `families`, `family_members`, `spouses`, `spouse_invites`, `parent_secrets`, `child_secrets` and all their functions (spouse, parent PIN, child PIN, family name). RLS no longer has any "parent of" rule (`is_parent_of`/`is_family` gone). `join_group` no longer checks child/parent audience. `profiles.role` stays (always `'parent'`) because `same_side()` and the feed/race/visit code read it.
- **New supporter key = unique username:** `profiles.username` (3–20 chars, `a-z0-9`), copied from the old family names, so `#saif` still works. New accounts get one automatically. Change it on the support page (`#/dukung`, "Ganti nama pengguna"). `payment-webhook` now matches `profiles.username` (KM-XXXXXX codes no longer work). Supporter tier is per account.
- **Frontend:** removed `js/ortu.js` (parent dashboard), the child sign-in (family name + PIN pad) and the "Akun anak lama" link, the family/child-login helpers in `api.js`, the child/guest audience choice for groups. `main.js` has no child mode.
- **Edge functions:** `family` and `child-login` are removed from the repo. **Ricky: delete them in the Supabase dashboard** (Edge Functions), the connector can't delete functions; they only return errors now.
- **Tests rewritten for email accounts (same day):** `tests/lib.mjs` now has `userClient(n)`, `login(page, n, ready)` and `openSupport(page)`; two dedicated test accounts via env `KM_EMAIL`/`KM_PASS` (A) and `KM_EMAIL2`/`KM_PASS2` (B). No more generated child accounts. `phase1-account` is new (login form, no child sign-in, Profil → Keluar). `phase2`–`phase7c` were rewritten (feed, visit, race, groups, support/badges, recitation log). Dropped: "parent hides a post" and "parent can't join a child group" (both features are gone). Test accounts persist, so tests clean up what they can; `phase4` (water once per day) can only run once a day. **None of it was run** (no Playwright and no test credentials here), only `node --check`: run `phase1`, `phase3`–`phase7` once and tell me what breaks.
- **Confirmation pop-ups (Ricky):** "Mulai ulang dari awal" and turning ON "Buka semua misi tanpa urutan" now open an in-app pop-up (`confirmBox` in `js/ui.js`) that spells out the consequences; Cancel changes nothing. Turning the unlock off needs no pop-up.
- **⚙ panel renamed** from "Untuk Orang Tua" to "Pengaturan" (button label and panel title).
- **Support page link restored:** nothing linked to `#/dukung` after the parent dashboard was removed. It is now a green "💚 Dukung Kebun Makna" button on your Profil tab and in ⚙ Pengaturan → Akun, where you also change your username.
- **Not checked:** the app was not run locally (starting a local server was blocked); checked with `node --check` on every module and a look at the live start screen after deploy.
- **Questions for Ricky:** (a) `profiles.role` and `same_side()` are now dead weight; remove them later? 

## 2026-11-16 — Easy logout
- "🚪 Keluar dari akun" button at the bottom of your own **Profil** tab (always in the bottom bar, in the game and in the social pages), with a confirm. Before, logout was only at ⚙ → Pengaturan → Akun. It saves the game first, then signs out. Only checked with `node --check` (no browser run here).

## 2026-11-16 (later) — Perjalanan Dagang is now one connected world, like Pokémon (Ricky's feedback)
Ricky: the first version felt like extra quests in a panel, not a map. Now:
- **A gate at the east end of the village road** ("JALAN DAGANG", opens after the 10 surahs + boss4) leads out of the farm: Amtar **walks by himself** (tap the ground, or arrow keys) into **Alun-alun Desa**, then on through **Jalan Dagang → Kota Ramai**, **Lembah Timbangan**, **Padang Kuda** and **Persimpangan Tiga Jalan**. Areas are connected at their edges, the camera follows, and a banner with the place name appears on entering (like entering a new city). 🧭 in the HUD is only a shortcut.
- **People wait where the road leads.** The next person of the story is marked with "!"; coming within 2 tiles starts the conversation (Pokémon-trainer style). Blockers stand in the road with a rope across the shoulders until the surah is learned and told. Roads that aren't on the way to the current goal say "Belum waktunya ke sana. Tujuanmu sekarang: …" with a direction hint; the hint line shows the next goal.
- Story flow unchanged (same stops, text, hadith cards), but the same road is walked back: e.g. after the phone call from Kakek the player walks home and meets Bu Warti and Ujang on Jalan Dagang; Kakek, the two merchants and the departures for the next trips are in Alun-alun Desa.
- Code: `js/dunia-grid.js` (pure tile logic: walkable roads/huts/ropes, exits, BFS; shared with tests), `js/dagang.js` (world view, triggers, scenes), small hooks in `js/farm.js`/`js/render.js`/`js/hooks.js` for the gate. Map data is in `content/dagang/story.json` (`areas`, each stop has `area` + `at`).
- Tests: `node tests/dagang-content.mjs` now also checks every area (stops walkable, reachable from each entrance with later ropes up, exits and spawns valid): 421 checks pass. The whole journey was walked through in the browser pane (375×812) by a script that walks the roads with the arrow keys; the locked-road message and the way back to the farm were checked too.
- **Honest limits:** I couldn't watch the YouTube videos; the design follows the standard Pokémon pattern (village → route with blockers → city). No ledges/tall grass/random encounters, and no on-screen D-pad (tap-to-walk and arrow keys only). Roads are 3 tiles wide inside dense forest. Old saves that had `leg`/`i` are migrated to the new `q`.

## 2026-11-16 — Perjalanan Dagang: 5 surat setelah Al-Fil + Al-Fatihah, learned in parts (Ricky's idea)
**What shipped** (new chapter, same unlock as Akhlak: all 10 surahs + boss4; the original game is unchanged):
- **(First version, superseded by the connected world above)** 🧭 button on the farm HUD → "Perjalanan Dagang", a Pokémon-style route (`js/dagang.js`, no build step). Amtar's cart is loaded from the harvest basket (Kakek tops it up from the village store if the basket is short). Along the road: **customers** ask 2 questions about surahs already learned (right answers = wares sell, 8 coins each); **people who block the road** (rope across the path) ask for help, so Amtar learns a new surah and tells them. After the first town his cart is empty, Kakek phones him to come home, and the journey goes on.
- **Surahs and parts** (long surahs are split, each part uses the usual flow Dengar → Kenali → Cocokkan → Susun → read aloud, then a "Jelaskan" check, then the story scene; the last part ends with Surat Utuh):
  Al-Humazah (104) 1–4 | 5–9 (Pak Burhan and Bu Lastri, Kota Ramai) · Al-'Asr (103) 1–3 (Ujang's gang) · At-Takatsur (102) 1–4 | 5–8 (Kakek, Juragan Karto and Basri; Amtar goes back to Kakek for part 2 when asked "what is the punishment?") · Al-Qari'ah (101) 1–5 | 6–11 (Lembah Timbangan) · Al-'Adiyat (100) 1–5 | 6–11 (Padang Kuda) · Al-Fatihah (1) 1–4 | 5–7 (lost travellers at a crossroads; split follows the hadith qudsi).
- **Story** in `content/dagang/story.json`: 6 legs (maps), 30 stops, cast, hadith cards. Quoted ayah translations come from the surah files (`{tr:104:1-4}`), hadith cards from a verbatim snapshot of `sources` (`muslim:4690`, `bukhari:5933`, `muslim:5258`, `bukhari:6188`, `quran:14:7`, `muslim:598`; `node content/tools/snapshot-dagang.mjs`). What to check is listed in `docs/CONTENT_REVIEW.md`.
- **Data/audio** (`content/dagang/surah-*.json`, 49 ayah files in `audio/a`, 180 word clips in `audio/w`): built by `tools/build-dagang-surahs.mjs` from Quran.com (Alafasy, same recording as the existing audio) + Kemenag from `sources`. Details, flagged glosses and boundaries: `docs/DAGANG_DATA.md`.
- Small engine changes: `lesson()` and `suratUtuh()` take an optional `ctx` (used only by dagang.js; the farm quests don't pass it). Susun now accepts the same word in either place when a word repeats in an ayah (103:3 has وَتَوَاصَوۡا twice).
- Tests: `node tests/dagang-content.mjs` (content integrity, 400+ checks, passes). The chapter was played through in the browser pane at 375×812 in trial mode. Playwright isn't installed here.

**Please check (Ricky / ustaz):**
1. **Word boundaries of the 180 new clips were found by signal analysis only, not by ear**; 121 of 131 boundaries are weaker (tiers A/B in `docs/DAGANG_DATA.md`). Listen with `cek-audio.html` before players rely on word cards. Densest: 103:3 and 102:8.
2. **Glosses to decide** (all listed in `docs/DAGANG_DATA.md`): 100:10 `ḥuṣṣila` ("dan dilahirkan" in Quran.com, Kemenag says "dikeluarkan"), 100:9 `buʿthira`, 101:4 (anai-anai vs laron), 1:7 `ʿalayhim`, and others.
3. **Al-'Adiyat emoji:** horses get none; the three participles in 100:1–3 got action emoji only (💨 ✨ ⚔️). Empty them in `tools/dagang-word-emoji.json` if that is too loose.
4. Part boundaries and the story (suami istri, gerombolan, two merchants…) are our proposals; ustaz to confirm (see CONTENT_REVIEW).

**Not done / next:**
- Sumur Murajaah (`well()`) and the Buku Kata list only know the original 10 surahs; the new surahs can be replayed from the 🧭 summary page after the chapter ends. Next: include them in the well and in Level Pemahaman.
- Cloud save carries `S.dagang` (journey position, cart, flags) with the rest of the state; not tested against the real backend.
- The journey doesn't have a replay of single legs; once finished, 🧭 opens the summary with "Ulangi Surat Utuh" per surah.

## 2026-11-14 (evening) — One login for everyone; trial without an account (Ricky)
- **No parent/child levels in the app (Ricky):** the start screen is now just email + password (or Google), with "Daftar" and "Lupa kata sandi?". Everyone who signs in plays the same way: straight into their own garden, tabs Kebun/Beranda/Grup/Profil. The parent dashboard (family list, child PINs, activity view) is no longer reachable (`js/ortu.js` is unused, not deleted). Backend unchanged: every new account is still `profiles.role='parent'` by the trigger, which is fine.
- **Trial (Ricky):** "Coba dulu tanpa akun" starts a fresh game that is **never saved** (`setPersist(false)` in `js/state.js`; nothing in localStorage or the cloud). Text "Uji coba. Hasil tidak disimpan." on the start screen, a toast, a thin ribbon at the top of the game (tap = go to login) and in the settings.
- **Nothing lost for existing players:** (1) an old save on this device shows "Lanjutkan kebun lama di perangkat ini" and keeps saving locally; after signing in the game offers to move it into the account (the import prompt now works for every account and also finds the old guest save). (2) Existing child accounts (e.g. Amtar) still sign in through a small link "Akun anak lama? Masuk dengan nama keluarga".
- Support page: the family code (for Trakteer/Saweria messages) is shown to every signed-in user.
- **Tests:** only checked by hand in the browser pane (start screen, trial, nothing written to storage). `tests/*` that logged in via `#ortu` no longer click it (the login form is on the start screen); phase1/phase1b (child/parent dashboard) are obsolete. Playwright isn't installed here, so none of the suite was run.
- **Questions for Ricky:** (a) retire the old child accounts after Amtar moves to an email account? Progress can't be moved between accounts automatically. (b) Rename the family-code/support flow now that "family" is gone?

## 2026-11-14 (later) — Reading made simpler (Ricky tested it with Amtar)
- **Pass at 50%:** a passing reading gets praise only (all words green, no red marks, no "Yang Ustaz dengar" box). Corrections show only below 50% (`PASS` in `js/recite.js`).
- **Word pointer removed** ("tanda per kata bikin anak bingung, harus geser-geser"). Live word-by-word tracking while the child speaks isn't possible with this recogniser (it works on the finished recording, several seconds on an iPhone); noted as a later idea.
- **Record everything:** reading pages no longer stop at a pause; the child taps "Selesai membaca" (a long silence still ends it: 6 s for an ayah, 8 s for a surah; `RECITE.ayahSilenceMs` / `surahSilenceMs`). While recording only the ayah (bigger) and the Selesai button are shown, so nothing has to be scrolled; Pak Ustaz appears while checking.
- **End of Surat Utuh: the whole surah at once** (one page with ayah-end marks, one recording, ▶ Dengar plays all ayat), not ayah by ayah again.
- Fitting: `fitOne()` now finds the largest zoom that fits (binary search) and skips refits when nothing changed size (boss games update text every frame). Tests set a short silence (`SHORT_SILENCE` in `tests/lib.mjs`) because the fake mic loops its file.

## 2026-11-14 — Reading: per ayah; word pointer; similar letters accepted; 70% is good
- **Order (Ricky):** no reading per word or part. Each ayah is read once after Susun (meaning and quizzes done); Surat Utuh ends with "Baca Surat …", one full ayah per page.
- **Players can already read hijaiyah, not fluently (Ricky):** the reading page has a **word pointer**: while reading, the first word is highlighted and each tap moves it on; ▶ Dengar moves it with the reciter. Text: "Ketuk 🎙️ lalu baca sendiri. Butuh bantuan? Tekan ▶ Dengar dulu."
- **Similar letters count as right (Ricky: players are not native Arabic speakers):** ا/ء/ع · ه/ح/خ · س/ص/ث · ز/ذ/ظ · ق/ك · د/ض · ت/ط (`GROUP` in `js/match.js`); ع is also soft like ا. Still marked: clearly different letters (ن/م, ب/ف, ر/ل …), dropped or added consonants. This replaces the earlier qalb/kalb strictness. Alafasy still 96/96.
- **≥70% is good (Ricky):** green score, fanfare, "Bagus! Bacaanmu sudah benar. Mau lebih sempurna? Perhatikan kata yang merah."
- Learning-design research: `../reports/Desain belajar hafalan surat anak.md` (outside the repo). Next: a new per-surah flow proposal for Ricky to review.

## 2026-11-14 — Google button sooner; parents edit their character; model download right after login
- **Google button (Ricky: "takes a couple of seconds"):** it waited for three steps in a row: Supabase settings → Google's script (only loaded when the parent page opened) → Google draws the button. Now `warmGoogle()` starts both as soon as the start screen opens, the "Google enabled" answer is remembered on the device for a day, `index.html` preconnects to accounts.google.com and Supabase, and a placeholder "Menyiapkan tombol Google…" with a spinner holds the button's place until Google's button appears (removed after 6 s at most; the whole block disappears if Google is off or unreachable).
- **Parents' character (Ricky: "gender especially"):** "Tokoh saya" on the parent dashboard: preview + "Ubah tokoh" opens the same builder (Laki-laki/Perempuan, skin, hair, clothes, peci/hiasan) with Simpan/Batal; saved to the profile (`updateMyAvatar`). When the parent plays ("Main sebagai saya") their game takes the profile look. **Not tested end to end** (needs the test parent login).
- **Model download after login (Ricky):** anyone signed in (parent or child) starts the download at once (`preloadModel`, streamed into storage, low memory); the memory-heavy build still waits for the start-up screen. Guests get it on the start-up screen as before.

## 2026-11-13 — Original game removed (Ricky: "Delete the classic game")
- `classic/` (the single-file game and its old word clips) is deleted; it is in git history before this commit. `tests/phase0-playthrough.mjs` now only plays the game through (no comparison).
- The old address rickysaif.github.io/kebun-makna is redirected by `index.html` itself (GitHub Pages kept serving it after the custom domain was attached).

## 2026-11-13 (late night) — Cutover: the new game is the main game at km.generasimerdeka.com
- Ricky: "the recitation feature is good enough"; Google Cloud (authorized JavaScript origin) and Supabase (Site URL / Redirect URLs) updated by Ricky; DNS `km CNAME rickysaif.github.io` set.
- **Layout:** the new game moved from `beta/` to the repo root (`index.html`, `js/`, `css/`, `models/`, `tools/`, `tests/`, `cek-audio.html`); its re-cut word clips are now `audio/w/`. The original game is unchanged at `classic/` with its own old word clips (`classic/audio/w/`); it shares `audio/a` and `audio/v`. `beta/index.html` redirects to the root and keeps `?query#hash` (old bookmarks, old confirmation/reset emails).
- Paths fixed: `js/data.js` (`audio/a`, `audio/v`), `js/akhlak.js` (`content/akhlak` via `import.meta.url`), `cek-audio.html`, tools (`tools/recut-words.mjs`, `tools/apply-emoji.mjs`: run from the repo root), tests (`BASE + '/'`, phase0 compares `/classic/` with `/`). `js/recite.js` already resolved `models/` from `import.meta.url`.
- Tests on the new layout: syntax, word-audio, phase0 (classic vs new, save identical), v3, akhlak, fit-height 81/81, model-boot, phase2-recite, practice-lock: all pass.
- **Saved progress and the new address:** a browser keeps saves per address. Signed-in children: progress is in the cloud, nothing lost (they sign in again once). Guests and anyone who only played the classic game at rickysaif.github.io: their save stays at the old address, which redirects once the domain is attached. See "Questions for Ricky".
- Ricky to check after the domain is live: Google sign-in on the new address, a confirmation/reset email link, recitation on the iPhone.

## 2026-11-13 (night) — iPhone loop, take 2: a model that fits; Pak Ustaz while checking; "Yang Ustaz dengar"
**Still looping on Ricky's iPhone 13 (Safari) after the evening fix:** download → reload → (faster) download → reload …
- **Why the guard didn't hold:** the crash marker was written to localStorage, which Safari puts on disk a moment later in the background; the build blocks the page right away and the tab was killed first, so after the reload no marker was found. Now the marker is written to **Cache Storage** (the promise resolves after the write is done) *and* localStorage, and the build waits 0.5 s after writing it.
- **Why it crashed at all:** the base decoder (123 MB) keeps the 51865×512 token table in float32 (106 MB), and ONNX Runtime makes a second transposed copy of it for the logits. **New decoder** (`beta/tools/shrink-decoder.py`, same weights): int8 table with a scale per row for the lookup; 8-bit integer weights for the logits (DynamicQuantizeLinear → MatMulInteger, a scale per column); the float32 table is gone. Decoder 123 → 71 MB; all files 146 → 93 MB. Peak memory while building (Chrome, 3 runs): **~450–590 MB, was 600 MB–1 GB**.
  - Accuracy is the same as the original: Alafasy ayat 48/48, parts 71/74, words 161/201 (was 162), correct TTS reading → 100% 8/10, letter swaps caught 10/12; on every wrong-reading test file it hears exactly the same text as the original.
  - A 4-bit version (61 MB) was smaller but heard "a'uzu" as أعوذ (lost the ذ/ز difference): rejected. ORT web supports MatMulNBits only at 4 bits, hence the standard-op 8-bit path.
- **The model is now served from this site** (`beta/models/whisper-base-ar-quran/`, Apache-2.0, see `beta/models/README.md`), not Hugging Face. Old cached files of other models are deleted on the next visit.
- **If the iPhone still shows the memory message** on the start-up screen: next step is recognising on a server (voice leaves the phone), or the tiny model (correct readings by a different voice passed only 2/10).

**Reading page while checking (Ricky):** while listening only ⏹️ Selesai works; while checking, every button (Dengar, Baca, Lanjut, back ◂, word taps) is off, the ayah is dimmed and **Pak Ustaz** (new villager look: white peci and baju koko; follows "tanpa mata") appears: "Sebentar, Ustaz sedang mendengarkan bacaanmu…". Test: `beta/tests/practice-lock.mjs`.

**"Yang Ustaz dengar" (Ricky):** under the score, for up to 3 red words: the word as written ← what the model heard, **with its harakat**, plus the letters to fix: "ذ terdengar ز", "د tidak terdengar", "ada ر tambahan". `match.js` `compare()` now returns these letter differences (`ops`), only for meaning-changing letters.

## 2026-11-13 (evening) — iPhone reload loop fixed; model prepared at start-up; every screen fits the phone height
**Bug (Ricky, iPhone 13):** after the model finished downloading the page reloaded, downloaded again, reloaded… (3×).
- **Cause:** building the recognizer briefly needs several times the model's size in memory. Measured in Chrome for the base model: peak ~600 MB right after download, ~1 GB when loading from storage. iOS kills a Safari tab that goes over its limit and Safari reloads it. transformers.js only wrote a file to storage after reading all of it into memory, so the crash lost the download. Since the last change the load started at boot, so every reload crashed again.
- **Fix (`recite.js`):**
  1. **Download (`prefetchModel`):** each file is streamed straight into Cache Storage under the key transformers.js looks up. Low memory; finished files survive a crash; a second visit downloads nothing (tested).
  2. **Build (`loadModel`):** guarded by a marker in localStorage. If the page opens and finds the marker, the last build crashed this tab: the game **never builds again by itself** (no reload loop). It says "Pengenal bacaan berhenti karena memori HP penuh. Tutup aplikasi lain, lalu coba lagi." with **Coba lagi** and **Main tanpa latihan baca**; the reading pages show the same message, and Lanjut always works.
  3. **Start-up screen (Ricky: "make sure it has been downloaded before it reaches the practice page"):** "Menyiapkan pengenal bacaan" with a progress bar (MB) comes before the farm (guest, child and parent-playing). It downloads, then builds the recognizer while nothing else is loaded yet. The first reading page then has the mic ready at once (tested). Offline: "Sambungkan ke internet …" + Coba lagi / Main tanpa latihan baca.
- **Smaller model? No.** Tested the tiny Tarteel builds with the same harness. Sharjeelbaig/whisper-tiny-ar-quran-onnx (≈63 MB): Alafasy ayat 47/48, parts 66/74, words 146/201, but a correct reading by a different voice (TTS) passed only **2/10** (base: 8/10), so a child reading correctly would often see red words. aaqibhabib/whisper-tiny-ar-quran-onnx: 0/48 (broken). Kept the base model (`RECITE.id = 'base-q4'`).
- **Watch on the iPhone:** if the start-up screen shows the memory message, the base model is too big for that phone even at start-up. Next options then: (a) the tiny model, with the accuracy cost above, or (b) recognising on a server (the voice would leave the phone).
- Tests: new `beta/tests/model-boot.mjs` (fresh device, second visit, simulated crash, offline). Tests that don't need recognition use `noModel()` + `startGuest()` / `skipPrep()` from `lib.mjs`.

**No vertical scroll (Ricky):**
- **Farm:** exactly one screen tall (`css/fit.css`); the map takes the height left after the HUD and dialog and keeps its shape (`fitCanvas` + ResizeObserver). The walking hint shows only on tall screens (the intro dialog already explains it).
- **Panels, the celebration pop-up, start and onboarding screens:** `fitAll()` in `ui.js` scales a screen down with CSS `zoom` just enough to fit (text re-wraps, taps keep working). Below 62% it is a long list (shop, house, well, Buku Kata): that list scrolls inside its panel. Parent dashboard and social pages keep normal scrolling.
- **Avatar builder:** one option group at a time (tabs: Kulit, Rambut, Warna, Baju, Celana, Peci); the long "tanpa mata" note is left out of onboarding (still in ⚙). Kenali with 5+ words: three cards per row. The default 8 px body margin is gone.
- Tested (`beta/tests/fit-height.mjs`) at Safari's visible height on iPhone 13 (390×664) and iPhone SE (375×548): every screen fits, smallest zoom 0.67 (Cocokkan with 7 words on the SE, still readable).

## 2026-11-13 (later) — Reading practice inside each lesson (never a requirement) + emoji in Buku Kata
- **Flow (Ricky's choice):** Dengar → Kenali → **read each word** → Cocokkan → **read parts of 2–3 words** → Susun → **read the whole ayah** → celebration. Every page has ▶ Dengar, 🎙️ Baca and **Lanjut** (always works; nothing blocks). Reviews (murajaah) skip the word and part pages; the whole-ayah page shows on a review only if that ayah was never read aloud. The parent-PIN override is gone (nothing to override).
- **Score shown to the child:** "Ketepatan: N%" = share of meaning letters (consonants) read right; red wavy words; tap any word to hear it. ≥90% "MasyaAllah, jelas sekali!", ≥70% "Bagus! …", else "Ayo coba lagi pelan-pelan …".
- **Matcher changes (`match.js`):** letters heard before the first word / after the last word are ignored (the model pads short recordings, even Alafasy's: سَيَدْخُلُونَ, رَبَّكَ, كَبِأَصْحَابِ); a word's first and last letters must still line up, so a changed letter at the edge counts (اَرلّٰهُ, كل are still caught). Tanwin heard as ن is fine.
- **Very short words read alone** (1–2 consonants: مَا, مِنْ, لَمْ, هُوَ, عَنْ, فِي) are often not heard at all by the model, even from Alafasy. When such a word scores 0% the page says "Kata pendek: belum bisa dinilai" instead of a false 0%; it is scored inside the parts and the whole ayah. Logged with `score: null`.
- **Mic:** echo cancellation, noise suppression and auto gain are now OFF while recording. With them on, a'uzu (ذ→ز) was caught 2 of 6 times through Chrome's mic path; off: 6 of 6, and Alafasy still 5 of 5 at 100%. **Watch on the iPhone:** without auto gain a soft voice may give "Tidak ada suara"; tell me if that happens.
- **Measured on Alafasy's own audio (correct readings):** whole ayat 96/96 at 100%; parts 71/74 at 100% (rest 80–86%: the model hears عَوْدٌ for عَنۡ, خَيْرًا for طَيۡرًا); single words read alone 162/201 at 100% (most misses are the short words above; others are the model mishearing a clip cut from continuous recitation, e.g. حَاسِبٍ for حَاسِدٍ). Letter swaps at text level: 478/478 caught.
- **Logs:** `recitation_try {ayah, part: kata|bagian|ayat, words, score, ms, rec_s, heard, wrong}`; the dashboard shows "Latihan baca".
- **Buku Kata** cards now show the word's emoji (as the Kenali cards do).
- **Emoji for every word (Ricky: "you decide"; boundary clarified: nothing with eyes):** source of truth `beta/tools/word-emoji.json`, applied by `node beta/tools/apply-emoji.mjs`. Not allowed: faces, people drawn with faces, animals, 👀. Allowed: eyeless figures (🗣️ katakanlah, 👥 manusia/berbondong-bondong) and body parts (🤲 🫀 🤝 🙏). **No emoji for words that refer to Allah** (His name, Tuhan, Raja, sembahan, Esa, aṣ-Ṣamad, Dia/Kami for Him, Maha Penerima Taubat); a verb whose doer is Allah shows the action or object (خَلَقَ ✨, اَعۡطَيۡنٰكَ 🎁). Animal words (gajah, burung) and a few people words (anak yatim, istrinya, Abu, Quraisy, pronouns) stay plain.

## 2026-11-13 — Word clips fixed: 152 of 201 were partly or fully muted (prod bug reported by Ricky)
- Symptom: on An-Nas 1, بِرَبِّ had no sound and أَعُوۡذُ lost its "dzu".
- Cause: `recut-words.mjs` seeked with `-ss` after `-i`, so the fades ran on the ayah's timeline; the fade-out landed inside or before the word. The boundaries were right; only the cutting was wrong.
- Fix: `atrim` + `asetpts=PTS-STARTPTS` before the fades; all 201 clips re-cut (same boundaries, wordcuts.js and WORD_AUDIO.md unchanged).
- Verified: no clip has audible recitation muted (new check in `word-audio.mjs`, which fails 152 clips on the old files); the clips of every ayah joined back together and run through the recitation model give 201/201 words right; all 48 ayah, 201 word and 8 voice files exist and are audible.

## 2026-11-13 — Recitation: one model, downloaded from the start; graded on meaning (letters), not tajwid
- **One model for everyone (Ricky's call):** q4 (~140 MB). The "Kualitas" profile and the picker are gone; a cached "mix" model is deleted once. Tested on all 48 Alafasy ayat: the fp32-encoder build heard exactly the same words and letter swaps, so it wasn't worth +65 MB.
- **Downloads in the background from boot** (1.5 s after the game opens; not on the parent dashboard or parent login). No grown-up approval step. The gate shows "Menyiapkan pengenal bacaan… N%" and turns the mic on when ready; on a network error it offers "Coba unduh lagi" plus the parent button. Pengaturan shows status only.
- **Grading (`beta/js/match.js`, Ricky: "pronunciation without changing the meaning", e.g. qalb/kalb):** a word is wrong when a consonant changes, or one is added or dropped. Ignored: harakat and tajwid, hamza seats, ة/ه, ى/ي, long-vowel letters ا و ي (mushaf vs. modern spelling) and the assimilated lam of al- + sun letter. **Every word must be right to pass** (`RECITE.maxWrong = 0`). Wrong words are red with a wavy underline; tap any word to hear it; after a fail the first red word plays.
- **Measured:** Alafasy 96/96 ayat pass with every word ✓ (no false fails). Text-level letter swaps on every word: 478/478 caught. TTS (macOS Majed) swaps: 8 of 10 caught by q4 + An-Nas 1 ذ→ز and ن→م caught. **Limit:** the model was trained on correct recitation and sometimes "hears" the right word anyway (خلك → خلق, and كل → قل in one build). When it flags a letter it's reliable; it can miss some. Real data from Amtar will tell how often.
- **Bug fixed:** `transcribe()` passed `language/task`, which this model's generation config rejects (`reading '<|ar|>'`), so every call went through the fallback. It now calls the plain form directly.
- Logs now include `ok/bad/miss` and `wrong: ["أعوذ→أعوز"]`; the dashboard shows "salah: …".
- Verified: `phase2-recite.mjs` (rewritten; new `wrong.wav`, see the header) all ok, model ready 49.8 s after boot on desktop; `phase0-playthrough` ok.

## 2026-11-10 (later) — Word audio boundaries re-checked for all 201 words

- **Problem (Ricky):** a word card sometimes played only part of its word, and the rest played on the next card. Example: 114:1 "aʿūdhu" played "aʿū", and the "dhu" played on "birabbi".
- **Cause:** the word clips were cut at hand-placed boundaries. 67 of the 201 clips had an edge in the wrong place by more than 80 ms: inside a syllable (114:1 "dhu"), inside a hiss (the "sh" of "sharri", the "kh" of "khalaqa"), or in the middle of a long vowel.
- **What I did:** checked all 153 word boundaries in all 48 ayat. Compared the old boundaries with Quran.com's word timings for the same Alafasy recording (same files, same length). 64 boundaries agree within 80 ms. The other 89 were checked one by one on a spectrogram. Neither source is reliable alone: Quran.com often gives the tail of a long vowel to the next word (for example "yadā | abī"), and the old cuts often fall inside a syllable. Then re-cut all clips from our own `audio/a/` recordings into `beta/audio/w/`. The ayah highlight timings (`beta/js/wordcuts.js`) use the same boundaries. The live `audio/` folder is untouched.
- **Files:** `beta/tools/word-boundaries.json` (the reviewed boundaries), `beta/tools/recut-words.mjs` (re-cuts everything), `beta/tools/audio-analysis.mjs`, `beta/tests/word-audio.mjs`, `docs/WORD_AUDIO.md` (old vs new table for every word, and the rules used), `beta/cek-audio.html` (a page to listen to every word, new next to old).
- **Verified:** `word-audio.mjs` (every clip exists, matches its planned length, the clips of an ayah add up to the ayah, and the reported 114:1 word is now 0.83 s instead of 0.66 s); the first-surah playthrough still ends with a save identical to the classic game; the beta loads the new clips.
- **Not verified:** I cannot listen. Everything was judged from signal analysis and spectrograms. **Ricky or the ustaz should listen** with `beta/cek-audio.html`, especially the yellow ayat (105:4, 105:5, 106:4, 107:4, 111:5), where a nasal hum joins two words and the exact split is a judgement call.
- **At cutover:** the beta now loads `beta/audio/w/<id>.mp3`. When beta replaces the root, move that folder to `audio/w/` and delete the old `_r2` clips there; the classic game keeps using the old clips until then.

## 2026-11-10 — v3 visual pass + player avatar (local Claude session)

- **New art, same game.** Every farm sprite is redrawn in code at double detail (trees, hedges, gates, fence, the three house levels, villager huts, shop, well, sign, chest, trophies, soil, all 10 crops at 5 stages) with automatic outlines, shading and drop shadows. Paths have soft edges; grass has patches, tufts and flowers. Map layout, collisions, quests, lessons and bosses are untouched (`render.js` map logic is still verbatim).
- **People:** a new character generator with 4 facing directions and a 4-step walk. Villagers keep their colours and hats; Kakek Umar gets a beard. Dialog portraits are now head-and-shoulders.
- **Player avatar builder** (`js/avatar.js`): boy/girl, 4 skin tones, 4 hair or jilbab styles, 8 hair/jilbab colours, 8 shirt/gamis colours, 4 trouser/skirt colours, peci or flower pin, and a random button. It appears in the guest onboarding, in ⚙ → "Ganti nama/tokoh", and in the parent's "Tambah anak" form. The look is packed into the existing `avatar` integer (bit 14 marks a custom look; 0 and 1 are still Rafi and Aisyah), so **no migration is needed** and friends see it in the feed, groups, races and visits.
- **"Gambar tokoh tanpa mata"** toggle on the start screen, in the avatar builder and in ⚙ → Tampilan. It removes only the eyes (mouth, cheeks and the rest stay) on every character: player, villagers, portraits, boss games, avatars in social pages. Stored per device (`kebun-makna-noeyes`) and copied into the save (`S.noEyes`) so a new device picks it up.
- **Light and life:** windows and lamps glow at night, chimney smoke, footstep dust, butterflies by day, fireflies at night, drifting cloud shadows, a tap marker showing where you will walk.
- **UI:** rounder frames and buttons with highlights, pill HUD chips, a wooden frame around the farm, sky-to-grass page background, short fade-ins. No blur or backdrop filters.
- **Performance (mid-range Android):** sprites are baked once into offscreen canvases; the ground is one cached image; a frame is about 60 `drawImage` calls for what is on screen. The farm stops drawing while a lesson, shop or boss panel covers it. Movement speed now follows real time (same speed on 60 Hz and 120 Hz screens). If frames stay slow, the canvas resolution steps down automatically (6× → 4× → 2×) and then the ambient effects switch off; ⚙ → Tampilan → "Grafik hemat" forces that.
- **Font:** the whole beta now uses Fredoka (rounded, game-like, easy to read) instead of Pixelify Sans, including the labels drawn on the farm. Ricky's reason: Pixelify was hard to read ("Cendol" looked like "Oondol"). Family codes keep a monospace font; Arabic keeps Scheherazade New.
- **Verified:** `node --check` on all modules; `phase0-playthrough.mjs` still passes (An-Nas on root vs beta, same 43 steps, **save byte-identical**, 0 console errors in beta); new `beta/tests/v3-visuals.mjs` passes (eyes toggle persists and changes only the eye pixels, the builder packs the look, `draw()` costs 0.45 ms per frame under a 4× CPU throttle at 1152×1056, no console errors). Screens checked by screenshot at 390×844: start, onboarding, farm (home, east, far, village, night, fresh save), boss 1 and 3.
- **Not verified:** the account-backed screens (parent "Tambah anak" form, a child saving a new look to `profiles.avatar`, avatars in feed/groups/race) were not run this session because the test parent credentials were not available; they only passed syntax checks. Not yet tried on a real Android phone.

## 2026-11-09 — Phases 0–8 shipped (autonomous Claude session)

### Phase 0 — monolith split (done)
- `beta/index.html` + `css/game.css` + ES modules `data, state, audio, ui, render, farm, lesson, bosses, progress, main, config`.
- The code was copied verbatim by `beta/tests/split-monolith.mjs` (acorn finds every top-level name and generates the imports/exports). Only edits: audio paths to `../audio/`, a `setS()` for the "Mulai ulang" reset, a viewport meta (the classic file has none) and a favicon.
- **Verified:** `beta/tests/phase0-playthrough.mjs` plays all of An-Nas (6 ayat, whole-surah stage, quest done) on the root and on `/beta/` at 390×844 with seeded randomness and instant audio. The screen sequence matches step for step and the final save is byte-identical. The only differences are which praise line is picked at random (supabase-js consumes random numbers on load). No console errors in beta. `node --check` passes on every module.

### Phase 1 — accounts, cloud save, parent dashboard (done)
- Start screen: **Saya Anak** (family code → avatar grid → PIN pad; the code is remembered so next time it's tap avatar + PIN), **Saya Orang Tua** (login / sign up / reset password), **Main tanpa akun** (guest).
- Cloud save (`cloud.js`): debounced 3 s plus flush on `visibilitychange`/`pagehide`; optimistic version check (`update … where version = v`); if another device wrote a newer version, it wins and a toast says so. Updates `farm_public` (house, plots, solved surahs, trophies, villager houses; nothing private). LocalStorage is the offline cache, per child.
- Activity: `login` (edge function), `ayah_done`, `surah_done`, `boss_done`, `review_done`, `import_device_progress`, worked out by diffing the save so the classic lesson code is untouched.
- Old progress: if this device has a classic/guest save and the child's cloud save is empty, the child is asked "Pakai progres lama di perangkat ini?".
- Parent dashboard (`#/ortu`): family code with copy, add / rename / delete child (delete needs typing HAPUS), reset PIN, parent override PIN, per-child level / surahs / ayat / house / coins, activity timeline, recitation attempts, posts and comments (hide/delete), follows (remove), supporter badge, link to the support page.
- Support page (`#/dukung`): tiers from `supporter_tiers`, Trakteer button, "Cendol" note, the parent's family code with copy. Saweria hidden.
- **Verified** (`beta/tests/phase1-accounts.mjs`, live backend, 390×844): the parent logs in and creates 2 children in the UI; each child logs in on its own browser and plays one ayah; the dashboard shows 1 ayat and the ayah_done entry for each; a fresh browser restores progress from the cloud; child A's session reads its own save but 0 rows of child B's; B's public snapshot is readable and has no private progress; a child can't read family codes. No console errors. Test children were deleted.

### Phase 1 extras (backend 90476f9): Google login, parents play, spouse linking, role separation (done)
- "Masuk dengan Google" appears only when `/auth/v1/settings` reports Google enabled (it's off now, so it's hidden); a "not enabled" error also hides it.
- "Main sebagai saya" on the dashboard: the parent plays the full game on their own `game_saves` row.
- Pasangan box: invite by family code, incoming invite with a merge explanation before accepting, decline/cancel. No unlink.
- Two social spaces: each feed shows only its own role (a parent's feed hides their own children's posts, which RLS allows them to read). Visits and races only offer same-role targets; Realtime channels are per role and payload roles are checked.
- **Verified:** `phase1b-parent.mjs` (Google hidden, self-invite refused kindly, parent plays and saves to own row). Accepting an invite isn't tested end to end: it needs a second real parent account, and I may not create accounts.

### Phase 2 — recitation gate (done)
- ⚙ → Pengaturan → "🎙️ Pengenal bacaan": choose q4 (default, ≈140 MB) or Kualitas (fp32 encoder + q4 decoder), download with a progress bar, "Siap ✓" with the MB used, "Hapus model".
- After the 4 classic ayah steps, "Sekarang kamu yang baca" appears (via a one-line hook; the classic flow is otherwise untouched): mic with 1.5 s silence auto-stop and 15 s max; "Tidak ada suara yang terdengar" on silence; word alignment from `tes-whisper.html`; pass at 60% (`config.js`); matched words highlighted; fail → "Hampir! Dengar sekali lagi, yuk" plus replay; after 3 fails, "Minta Ayah/Ibu dengar" (`verify_parent_pin`). No model → a grown-up downloads it, or the parent PIN. Never a silent skip.
- Logs `recitation_pass/fail {ayah, score, ms, rec_s, profile, heard}`; the dashboard shows them under "Percobaan membaca".
- **Verified** (`phase2-recite.mjs`, real model, Chrome fake mic): the gate appears and asks for the download; download and load took 50 s on desktop; silence → the right message; Alafasy's 114:1 → 4/4 words, pass; a signed-in child's `recitation_pass` row has `ms` 10056 and profile q4 (headless desktop, 1 WASM thread). **iPhone timing is still unmeasured**: check the dashboard after Amtar's first attempts.

### Phase 3 — feed (done)
- Tabs: Kebun/Keluarga · Beranda · Grup · Profil. Beranda has Diikuti (follows + my groups + me) and Jelajah. Cards show avatar, name, badge, the source card (Qur'an: Arabic + Kemenag; hadith: matn when it can be split reliably, with full Arabic + Indonesian including sanad behind "Lihat lengkap"), ref_label, attribution, 4 preset reactions, comments, Laporkan.
- Composer: Dari kebunmu (learned ayat) / Cari (websearch) / Al-Qur'an (surah:ayah), reflection ≤ 500 with prompts, server guard messages shown as-is. Profile: follow/unfollow, posts, Kunjungi kebun, Ajak lomba.
- **Verified** (`phase3-feed.mjs`): profanity → "Kata-kata ini tidak sopan…"; an insert without source_id is rejected by the DB; B sees, reacts, comments, follows; the parent's feed has no child posts; after the parent hides a post, it disappears for B and the author still sees it.
- **Bug found in the backend:** any select on `groups`/`group_members` returns 500 (RLS infinite recursion). It's fixed in the new migration below; the feed ignores it meanwhile.

### Phase 4 — farm visits (done)
- `#/kunjungi/<id>` renders the friend's `farm_public` snapshot with the real renderer; the visitor can walk around and nothing is saved. Water one plant (once per friend per day) or send a preset salam (once a day; same DB unique index).
- On their next load, the owner gets a "Ada tamu di kebunmu!" note ("🌧️ Dodi menyiram kebunmu", salam text), and each watering waters one thirsty plant.
- **Verified** (`phase4-visit.mjs`).

### Phase 5 — live race (done)
- `#/lomba`: create a 4-digit room or join by code; followed friends who are online can be invited (a banner on their screen, never auto-navigation). Same seeded questions from ayat both have learned; first to 10 correct answers wins; both log `boss_done {mode:'pvp'}`.
- **Verified** (`phase5-race.mjs`).

### Phase 6 — groups (done)
- `#/grup`: join by code; parents create groups for children or parents and manage child groups without being members; weekly goal, progress bar, in-group leaderboard (`rpc group_progress`), remove member, leave, delete.
- **Verified** (`phase6-groups.mjs`, with the migration applied): the parent creates a child group in the UI, which shows the join code; a child joins; a parent can't join a child group; the leaderboard shows 2 ayat this week; progress reads 2/50; the owner changes the goal. Before the migration, the pages degraded gracefully.

### Phase 7 — support, badges, admin (done)
- Badges next to names everywhere, including the game HUD. Support page verified. `#/admin` (only for users in `admins`) lists unmatched payments with "Hubungkan" by family name.
- **Verified** (`phase7-support.mjs`).

### Phase 8 — akhlak chapter (done; for the ustaz to review)
- 8 stories in `content/akhlak/*.json`, in the same village after Al-Fil. They unlock only when all 10 surahs and `boss4` are done; a 📗 button with a BARU marker and a "Bab baru" note appear. Topics: honesty, kindness to mother, a friendly face, removing thorns from the road, saving water, salam, sharing soup with neighbours, controlling anger.
- Each story: the villager's problem (dialogue) → "Buka kitab": the child picks which of 3 real sources answers it (so there are no paraphrased answer options) → the full verbatim source card → the villager's resolution → reward (+15 coins, +30 XP), with `akhlak_done` logged. Stories unlock one after another.
- Hadith/ayah text is copied verbatim from `sources` into `source_rows` by `content/tools/snapshot-sources.mjs`, so it works offline and the ustaz sees exactly what children see. `docs/CONTENT_REVIEW.md` lists each story's citations and its paraphrase lines.
- **Verified** (`phase8-akhlak.mjs`): every `source_rows` entry is identical to the live table; the chapter is locked on a fresh game and unlocks after 10 surahs + boss4; a wrong pick gets gentle feedback; the right pick shows the verbatim HR. Muslim 4719 card; the reward is granted; the next story opens.

### Family names + Google Identity Services (backend cb13349/e977e8d) (done)
- See Decisions. Tests updated to use the family name (`rpc my_family_name`). `phase1c-google.mjs` checks the GIS button at 390 px and the no-GIS fallback.

### Papan Hafalan (kanban) (2026-11-24, not committed yet; Ricky is trying it on localhost)
- `js/kanban.js`, opened by the 📋 button in the farm HUD. One card per surah in four columns: Belum mulai → Belajar ayat → Menghafal → Siap. Phone: columns scroll sideways and snap; tap a card for its next step.
- Columns are **read from the save** (`S.ay`, `S.whole`, `S.bought`, `S.ladder`, `S.siap`/`S.solved`), not dragged by hand, so "Siap" stays the game's judgement (RANCANGAN bagian 5). No new save fields, no backend, no new hash route (so nothing for `js/stats.js`).
- Try without an account on localhost: `python3 -m http.server 8765`, then open `http://localhost:8765/#/tamu/demo` (sample progress in every column, skips the model download). The demo path exists only on `localhost`/`127.0.0.1`. A plain `#/tamu` trial starts empty.
- Question for Ricky: should children also be able to move cards by hand (for example a "Mau hafal minggu ini" column), or is the automatic board enough?

## Next
All planned phases are built. What remains is Ricky's: the ustaz review of the whole beta, measuring recitation timing on Amtar's iPhone (dashboard → Percobaan membaca), and the cutover.

## Needs applying
(none) — applied 2026-12-08 at Ricky's request: `20261129090000_display_name_guard` (profiles.display_name trimmed, 1–16 chars, word filter; checked: a 20-character name is refused), `20261207090000_server_timestamps` (server sets created_at/created_on on posts, comments, farm_interactions, activity_log) and `20261207100000_platform_saves` (3 RLS policies). Applied through the Supabase connector, so their version numbers in the database are the apply time, not the file names.

## Decisions made (assumed)
Ricky can overrule any of these.
- **Guest saves in beta use their own key** (`kebun-makna-v3:beta-guest`), seeded from the classic save on first open. Reason: beta and the live game share an origin, so beta must never write the classic key Amtar's live game uses.
- **Added a viewport meta tag in beta.** Reason: the classic file has none, so iOS lays it out at 980 px. The CSS is clearly built for phone width.
- **New child accounts skip the name/avatar onboarding** and start at Kakek Umar's intro, using the name and avatar the parent chose. Reason: children shouldn't have to type, and the parent already picked these.
- **Switching sections (game ↔ dashboard ↔ support) reloads the page.** Reason: it's the simplest reliable way to reset the game loop; it costs about 1 s.
- **Deleting a child needs typing "HAPUS".** Reason: deleting is permanent and cascades to all of the child's content.
- **The family code is shown only to parents** (dashboard and support page). Children enter it once and it's remembered on the device.
- **Sign-up sends the confirmation link back to `/beta/`.** Reason: it keeps beta self-contained until cutover.
- **Activity is logged by diffing the save, not by editing the lesson code.** Reason: this keeps the classic game code verbatim (Ricky's rule: don't rewrite the original game).
- **The recitation gate is skipped on murajaah of an ayah already recited.** Reason: one recitation per ayah keeps reviews short (boss games and reviews must stay short).
- **Guests pass the gate's grown-up check with a multiplication question** (there's no parent PIN without an account). Reason: guests have no server PIN, and the rule is "no silent skip".
- **The model download asks for a grown-up first.** Reason: it's about 140 MB and should go over Wi-Fi.
- **Social pages switch in place; going between the game and social pages reloads.** Reason: the classic game loop owns the screen.
- **Comments are free text (≤ 280, server-filtered),** as the schema allows; reactions are the 4 presets. Reason: this follows the backend contract.
- **A friend's watering counts as today's watering for one thirsty plant** (it grows at the owner's next sleep). Reason: it reuses the game's own growth rule; there's no new mechanic to balance.
- **Salam is limited to once a day per friend.** Reason: the DB unique index (visitor, owner, kind, day) applies to salam too.
- **Race questions are word meanings from ayat both players have learned; 10 correct to win; a wrong answer costs 1 s.** Reason: it's short and friendly.
- **Online presence is per role** (`online:child`, `online:parent`), and invites go only to people you follow. Reason: Realtime isn't RLS-gated, and this enforces role separation client-side.
- **Only parents create groups; children join by code.** Reason: this follows PLAN ("parents or teachers create").
- **The group week starts Monday 00:00 WIB.** Reason: it matches Indonesian school weeks.
- **Hadith cards show the matn only when it's the quoted text right after the narrator chain;** otherwise they show the start of the full text. "Lihat lengkap" always shows the full Arabic and Indonesian. Reason: never cut a hadith in a way that changes it.
- **Children can't create their own groups or see family codes.** The group join code is visible to members so they can invite classmates.
- **Family names replace KM codes everywhere in the UI** (Ricky). Child login has one field, "Nama keluarga" (placeholder "contoh: saif"), lowercased as you type and remembered per device; a remembered legacy code still works. The dashboard shows the name prominently with Salin and Ganti (live availability check, debounced 350 ms). Spouse invites take the family name. Accepting asks you to pick one of the two names (radio), and explains that the other is released. The support page shows `#name` with copy; admin links payments by family name.
- **Google sign-in uses Google Identity Services** (the official button, popup, hashed nonce → `signInWithIdToken`). `signInWithOAuth` is removed. The button shows only when Supabase reports the Google provider enabled and the GIS script loads; otherwise the email login stays alone. Reason: Google's chooser then shows Kebun Makna / rickysaif.github.io instead of supabase.co.

- **v3 art stays pixel art, drawn in code** (no image files). Reason: keeps the Harvest Moon look, no build step, nothing to download, and it can be baked for speed.
- **Custom avatars reuse the `avatar` smallint** (14 bits + a flag). Reason: no schema change; older clients just show Rafi or Aisyah.
- **"Tanpa mata" is one switch for all characters on the device**, not per character. Reason: it is a family's choice about pictures in general. Face emoji in buttons (🧒, 👨‍👩‍👧) are left as they are.
- **Girls can pick jilbab (two lengths) or hair (kuncir dua, rambut panjang).** Reason: young girls dress both ways; jilbab is the default.
- **The lesson "celebrate" burst and boss-game backgrounds keep the classic blocky look**; only the people, trees and huts in them are new. Reason: scope; they can follow later.

## Decisions from Ricky
- **Supporter badges are monthly (rolling 30 days)** (Ricky). Trakteer has no auto-recurring billing, so a badge is active for 30 days after the latest payment and then stays visible but greyed out ("tidak aktif"). Tier = household support in the last 30 days, with 🌟 above Rp310.000 getting a multiplier rounded down to 1 decimal (465k = 1,5🌟, 620k = 2🌟): 🌱 15k · 🌳 50k · 🏡 150k · 🌟 310k. The parent dashboard nudges 5 days before expiry and after it lapses. Test: `beta/tests/phase7b-monthly-badge.mjs` (BADGE_STATE=active|lapsed).
- An ustaz reviews the whole beta (including all religious content) before cutover. There's no pending/approved gating. Every story that relies on a hadith or ayah cites real `sources` ids, listed in `docs/CONTENT_REVIEW.md`.
- Support: Trakteer only (https://trakteer.id/nurul_bahirah; the webhook is live and verified). Saweria is hidden. Trakteer pays in "Cendol"; supporters write `KM-XXXXXX` in the message.
- Game order: the original 10 surahs and 4 bosses come first, unchanged. The akhlak arc unlocks after `boss4` plus all 10 surahs. Social features are reachable from the start but never interrupt the original progression.

## How to run the tests
Serve the repo root (`python3 -m http.server 8765`). In a scratch folder with `playwright@1.57.0` and `@supabase/supabase-js@2.45.4` installed (the tests use the system Chrome via `channel: 'chrome'`), copy `beta/tests/*.mjs` there and run them with `KM_EMAIL=… KM_PASS=…` (the test parent account; never commit its credentials). Each test creates its own `Uji …` children and deletes them at the end.
- `node check-syntax.mjs <repo>/beta`: runs `node --check` on every module.
- `v3-visuals.mjs` (no backend): avatar builder, eyes toggle, draw cost.
- `word-audio.mjs` (no backend, repo root): word clips exist, match their planned length, add up to the ayah.
- `phase0-playthrough.mjs` (root vs beta, no backend) · `phase1-accounts` · `phase1b-parent` · `phase1c-google` (needs `BASE=https://rickysaif.github.io/kebun-makna`, because GIS only renders on the authorized origin) · `phase2-recite` (needs `recite.wav` = `ffmpeg -i audio/a/114001.mp3 -af apad=pad_dur=2.5 -ar 16000 -ac 1 recite.wav` and `silence.wav` = `ffmpeg -f lavfi -i anullsrc=r=16000:cl=mono -t 10 silence.wav`; downloads the real model) · `phase3-feed` · `phase4-visit` · `phase5-race` · `phase6-groups` · `phase7-support` · `phase8-akhlak` (`CONTENT=<repo>/content/akhlak`).
- Last full run (2026-11-09): all pass.
