// petik.js — an ayah or hadith in the village stories is one short line in the conversation, not a page of its own (Ricky, 2027-01-02:
// "too much information for kids"). Every quote is cut word for word from content/cerita/sumber.json (Indonesian) and from its English
// edition or Saheeh International (English); tests/petik.mjs checks that. The whole text stays in the `sources` library.
import { isId, quranText, t } from './i18n.js';
// id: [Indonesian part, English part, how it is introduced (default: bersabda / berfirman)]
export const PETIK = {
  'bukhari:12': ['Tidaklah beriman seseorang dari kalian sehingga dia mencintai untuk saudaranya sebagaimana dia mencintai untuk dirinya sendiri', 'None of you will have faith till he wishes for his (Muslim) brother what he likes for himself'],
  'bukhari:194': ['berwudlu dengan satu mud', 'used to perform ablution with one Mudd of water', 'cerita'],
  'bukhari:2262': ['Siapa yang membantu kebutuhan saudaranya maka Allah akan membantu kebutuhannya.', 'Whoever fulfilled the needs of his brother, Allah will fulfill his needs'],
  'bukhari:2292': ['Ada seorang laki-laki yang sedang berjalan lalu menemuklan potongan duri di jalan lalu diambilnya. Kemudian dia bersyukur kepada Allah maka Allah mengampuninya', 'While a man was on the way, he found a thorny branch of a tree there on the way and removed it. Allah thanked him for that deed and forgave him'],
  'bukhari:2427': ['Ya, sambunglah silaturrahim dengan ibumu', 'Yes, keep good relation with her'],
  'bukhari:3034': ['hendaklah dia meminta perlindungan kepada Allah dan menghentikannya', 'one should seek refuge with Allah and give up such thoughts'],
  'bukhari:4630': ['beliau menyatukan kedua telapak tangannya, lalu meniupnya', 'he used to cup his hands together and blow over it', 'cerita'],
  'bukhari:5514': ['"Wahai Rasulullah, siapakah orang yang paling berhak aku berbakti kepadanya?" beliau menjawab: "Ibumu."', '"O Allah\'s Messenger (ﷺ)! Who is more entitled to be treated with the best companionship by me?" The Prophet (ﷺ) said, "Your mother."', 'cerita'],
  'bukhari:5546': ['Aku dan orang yang menanggung anak yatim berada di surga seperti ini.', 'I and the person who looks after an orphan and provides for him, will be in Paradise like this'],
  'bukhari:5649': ['orang yang kuat adalah orang yang dapat menahan nafsunya ketika ia marah.', 'the strong is the one who controls himself while in anger'],
  'bukhari:6827': ['Beritahukanlah kepadanya bahwa Allah menyukainya.', 'Tell him that Allah loves him'],
  'bukhari:775': ['ya Allah ampunilah aku', 'O Allah! Forgive me', 'doa'],
  'muslim:131': ['kesombongan itu menolak kebenaran dan meremehkan manusia.', 'Pride is disdaining the truth (out of self-conceit) and contempt for the people'],
  'muslim:147': ['Barangsiapa menipu maka dia bukan dari golongan kami.', 'He who deceives is not of me (is not my follower)'],
  'muslim:1620': ["Saya memohon kepada Allah bagi kami dan bagi kalian Al 'Afiyah (keselamatan).", 'I beg of Allah peace for us and for you', 'doa'],
  'muslim:1741': ['Bukanlah kekayaan itu dengan banyaknya harta dunia, akan tetapi kekayaan yang hakiki itu adalah kaya akan jiwa.', 'Richness does not lie in the abundance of (worldly) goods but richness is the richness of the soul'],
  'muslim:3084': ["Apabila salah seorang manusia meninggal dunia, maka terputuslah segala amalannya kecuali tiga perkara; sedekah jariyah, ilmu yang bermanfa'at baginya dan anak shalih yang selalu mendoakannya.", 'When a man dies, his acts come to an end, but three, recurring charity, or knowledge (by which people) benefit, or a pious son, who prays for him'],
  'muslim:4062': ['Wahai Rabb manusia, singkirkanlah penyakit ini dan sembuhkanlah ia', 'Lord of the people. remove the disease, cure him, for Thou art the great Curer', 'doa'],
  'muslim:4084': ['Setiap penyakit ada obatnya. Apabila ditemukan obat yang tepat untuk suatu penyakit, maka akan sembuhlah penyakit itu dengan izin Allah', 'There is a remedy for every malady, and when the remedy is applied to the disease it is cured with the permission of Allah'],
  'muslim:4719': ['Sesungguhnya kejujuran itu akan membimbing pada kebaikan. Dan kebaikan itu akan membimbing ke surga.', 'Truth leads one to Paradise and virtue leads one to Paradise'],
  'muslim:4758': ['Apabila kamu memasak kuah sayur, maka perbanyaklah airnya, dan berikanlah sebagiannya kepada tetanggamu.', 'when you prepare the broth, add water to that and give that (as a present) to your neighbour'],
  'muslim:4760': ['Janganlah kamu menganggap remeh sedikitpun terhadap kebaikan, walaupun kamu hanya bermanis muka kepada saudaramu', "Don't consider anything insignificant out of good things even if it is that you meet your brother with a cheerful countenance"],
  'muslim:4816': ["Orang mukmin yang kuat lebih baik dan lebih dicintai oleh Allah Subhanahu wa Ta 'ala daripada orang mukmin yang lemah.", 'A strong believer is better and is more lovable to Allah than a weak believer'],
  'muslim:598': ["Apabila seorang hamba berkata, 'Segala puji bagi Allah Rabb semesta alam.' Maka Allah berkata, 'HambaKu memujiKu.'", 'When the servant says: Praise be to Allah, the Lord of the universe, Allah the Most High says: My servant has praised Me.'],
  'muslim:81': ['Sebarkanlah salam di antara kalian.', 'give currency to (the practice of paying salutation to one another by saying) as-salamu alaikum'],
  'quran:14:22': ['aku menyeru kamu lalu kamu mematuhi seruanku, oleh sebab itu janganlah kamu mencerca aku, tetapi cercalah dirimu sendiri.', 'I invited you, and you responded to me. So do not blame me; but blame yourselves.', 'setan'],
  'quran:16:18': ['jika kamu menghitung nikmat Allah, niscaya kamu tidak akan mampu menghitungnya.', 'if you should count the favors of Allāh, you could not enumerate them.'],
  'quran:17:24': ['Wahai Tuhanku! Sayangilah keduanya sebagaimana mereka berdua telah mendidik aku pada waktu kecil.', 'My Lord, have mercy upon them as they brought me up [when I was] small.', 'ajar'],
  'quran:28:78': ['Dia (Karun) berkata, "Sesungguhnya aku diberi (harta itu), semata-mata karena ilmu yang ada padaku."', 'He said, "I was only given it because of knowledge I have."'],
  'quran:31:18': ['janganlah berjalan di bumi dengan angkuh.', 'do not walk through the earth exultantly.'],
  'quran:42:11': ['Tidak ada sesuatu pun yang serupa dengan Dia.', 'There is nothing like unto Him'],
  'quran:49:12': ['Jauhilah banyak dari prasangka, sesungguhnya sebagian prasangka itu dosa', 'avoid much [negative] assumption. Indeed, some assumption is sin.'],
  'quran:4:32': ['Mohonlah kepada Allah sebagian dari karunia-Nya.', 'ask Allāh of His bounty.'],
  'quran:52:21': ['orang-orang yang beriman, beserta anak cucu mereka yang mengikuti mereka dalam keimanan, Kami pertemukan mereka dengan anak cucu mereka (di dalam surga)', 'those who believed and whose descendants followed them in faith - We will join with them their descendants'],
  'quran:5:2': ['Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa', 'And cooperate in righteousness and piety'],
  'quran:60:8': ['Allah tidak melarang kamu berbuat baik dan berlaku adil terhadap orang-orang yang tidak memerangimu dalam urusan agama', 'Allāh does not forbid you from those who do not fight you because of religion and do not expel you from your homes - from being righteous toward them and acting justly toward them.'],
  'quran:7:12': ['(Iblis) menjawab, "Aku lebih baik daripada dia. Engkau ciptakan aku dari api, sedangkan dia Engkau ciptakan dari tanah."', '[Satan] said, "I am better than him. You created me from fire and created him from clay [i.e., earth]."'],
  'quran:7:31': ['makan dan minumlah, tetapi jangan berlebihan!', 'eat and drink, but be not excessive.'] };
const AWAL = { sabda: 'Rasulullah ﷺ bersabda:', firman: 'Allah berfirman:', cerita: 'Di hadis diceritakan:', doa: 'Rasulullah ﷺ berdoa:', ajar: 'Allah mengajarkan kita berdoa:', setan: 'Di Al-Qur\'an, setan nanti berkata:' };
/** the line in the conversation: who says it in the source, the quote, the reference. r = its row in sumber.json */
export function kutip(r) { const [id, en, cara] = PETIK[r.id], q = r.id.startsWith('quran'), pakai = !isId() && (q ? !!quranText(r.id) : !!r.english), kata = pakai ? en : id;
  return `${t(AWAL[cara || (q ? 'firman' : 'sabda')])} “${/^[a-z]/.test(kata) ? '…' : ''}${kata}” (${pakai && !q ? r.english_ref : r.ref_label})`; }
