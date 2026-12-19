import type { Character } from './types';

/**
 * Curated faction/relationship groups (AniList has no group data — this mirrors
 * how fan wikis organise a cast). Keyed by anime idMal; each group lists name
 * tokens in display order. A character may appear in several groups (e.g. Mammon
 * is both Arcobaleno and Varia). Seeded from the live AniList catalog's names.
 */
interface GroupDef {
  title: string;
  /** match by AniList character id (precise, optional) */
  ids?: number[];
  /** match by name tokens — order-independent, all words of a token must appear */
  names?: string[];
}

// A name word matches a token word on: exact, hyphen-compound (Yamamoto → Yamamoto-Genryuusai),
// or a ≥5-char prefix (guards against short accidental prefixes like "Iba" ⊄ "Jibakurai").
const wordMatches = (nameWord: string, tokenWord: string) =>
  nameWord === tokenWord || nameWord.startsWith(tokenWord + '-') || (tokenWord.length >= 5 && nameWord.startsWith(tokenWord));

// A token matches when EVERY one of its words appears in the name — order-independent,
// so a "Surname, Given" token still matches AniList's "Given Surname" names.
const nameMatchesToken = (name: string, token: string): boolean => {
  const words = name.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const tokenWords = token.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return tokenWords.every((tw) => words.some((w) => wordMatches(w, tw)));
};

const matchesGroup = (c: Character, g: GroupDef): boolean => {
  if (g.ids?.includes(c.id)) return true;
  if (!g.names) return false;
  return g.names.some((q) => nameMatchesToken(c.name, q));
};

/** Index of the first token in g.names that a character matches (for display order). */
const nameRank = (c: Character, g: GroupDef): number => {
  if (!g.names) return Number.MAX_SAFE_INTEGER;
  const i = g.names.findIndex((q) => nameMatchesToken(c.name, q));
  return i === -1 ? Number.MAX_SAFE_INTEGER : i;
};

// Gintama shares one structure across its several season entries.
const GINTAMA: GroupDef[] = [
  { title: 'โยโรซึยะ (Yorozuya)', names: ['Sakata, Gintoki', 'Shimura, Shinpachi', 'Kagura', 'Sadaharu'] },
  { title: 'ชินเซ็นกุมิ (Shinsengumi)', names: ['Hijikata', 'Okita, Sougo', 'Kondou, Isao', 'Yamazaki', 'Matsudaira'] },
  { title: 'โจอิ / ผู้ต่อต้าน', names: ['Katsura, Kotarou', 'Takasugi', 'Sakamoto, Tatsuma', 'Elizabeth', 'Kamui', 'Abuto', 'Takechi', 'Kawakami', 'Kijima'] },
  { title: 'ตระกูลชิมูระ & อื่นๆ', names: ['Shimura, Tae', 'Yagyuu', 'Tsukuyo', 'Sarutobi, Ayame', 'Otose', 'Catherine', 'Tama', 'Hasegawa', 'Kozenigata'] },
];

// Naruto & Naruto: Shippuden share one cast structure.
const NARUTO: GroupDef[] = [
  { title: 'ทีม 7 (Team 7)', names: ['Naruto', 'Sasuke', 'Sakura', 'Kakashi', 'Iruka'] },
  { title: 'อาคาสึกิ (Akatsuki)', names: ['Itachi', 'Kisame', 'Pain', 'Konan', 'Deidara', 'Hidan', 'Kakuzu', 'Zetsu', 'Sasori', 'Nagato'] },
  { title: 'เซียนทั้งสาม (Sannin)', names: ['Jiraiya', 'Tsunade', 'Orochimaru'] },
  { title: 'โฮคาเงะ & คาเงะ (Kage)', names: ['Hashirama', 'Tobirama', 'Hiruzen', 'Minato', 'Gaara', 'Rasa', 'Danzou'] },
  { title: 'หมู่บ้านทราย (Sunagakure)', names: ['Temari', 'Kankurou', 'Baki', 'Yashamaru', 'Matsuri'] },
  { title: 'เสียงทั้งสี่ & ฝ่ายโอโตะ (Sound)', names: ['Kabuto', 'Kimimaro', 'Tayuya', 'Sakon', 'Ukon', 'Kidoumaru', 'Jiroubou', 'Kinuta', 'Tsuchi, Kin', 'Abumi'] },
  { title: 'นินจารุ่นเดียวกัน (Konoha 11)', names: ['Hinata', 'Neji', 'Hanabi', 'Nara, Shikamaru', 'Akimichi, Chouji', 'Yamanaka, Ino', 'Inuzuka, Kiba', 'Lee, Rock', 'Tenten', 'Aburame, Shino', 'Akamaru'] },
  { title: 'ครูนินจา (Jōnin)', names: ['Sarutobi, Asuma', 'Yuuhi, Kurenai', 'Might, Guy', 'Ebisu', 'Mitarashi, Anko', 'Gekkou, Hayate', 'Shiranui, Genma'] },
];

export const SERIES_GROUPS: Record<number, GroupDef[]> = {
  // ----- Katekyō Hitman Reborn! (name tokens verified vs the live AniList catalog) -----
  1604: [
    { title: 'บอสวองโกเล่ (Vongola Bosses)', names: ['Giotto', 'Ricardo', 'Vongola III' ,'Vongola IV' ,'Vongola V ', 'Simora' , 'Fabio' , 'Daniela' , 'Timoteo' , 'Tsunayoshi Sawada'] },
    { title: 'Vongola Decimo & ผู้พิทักษ์', names: ['Tsunayoshi Sawada', 'Hayato Gokudera', 'Takeshi Yamamoto', 'Lambo', 'Kyouya Hibari', 'Ryouhei Sasagawa', 'Mukuro Rokudo', 'Chrome Dokuro'] },
    { title: 'Vongola Primo & ผู้พิทักษ์', names: ['Giotto', 'G.', 'Ugetsu Asari', 'Knuckle', 'Lampo', 'Alaude', 'Daemon Spade'] },
    { title: 'Arcobaleno', names: ['Reborn', 'Colonnello', 'Verde', 'Skull', 'Lal Mirch', 'Fon', 'Luce', 'Aria', 'Uni', 'Mammon'] },
    { title: 'Varia', names: ['Xanxus', 'Superbi Squalo', 'Belphegor', 'Lussuria', 'Levi A Than', 'Mammon', 'Fran' , 'Gola Mosca'] },
    { title: 'CEDEF', names: ['Iemitsu Sawada', 'Basil', 'Lal Mirch', 'Oregano', 'Turmeric'] },
    { title: 'แก๊งโคคุโย (Kokuyo)', names: ['Mukuro Rokudo', 'Chrome Dokuro', 'Ken Joshima', 'Chikusa Kakimoto', 'Fran', 'Lancia', 'M.M.'] },
    { title: 'ตระกูลไซมอน (Shimon Family)', names: ['Enma Kozato', 'Adelheid Suzuki', 'Julie Katou', 'Koyo Aoba', 'Rauji Ooyama', 'Kaoru Mizuno', 'Shitopi', 'Cozart Shimon'] },
    { title: 'ตระกูลคาวัลโลเน่ (Cavallone Family)', names: ['Dino Cavallone', 'Romario'] },
    { title: 'หัวหน้า Millefiore (Millefiore Boss)', names: ['Byakuran', 'Uni'] },
    { title: '6 บุปผาอาลัยที่แท้จริง (Real Six Funeral Wreaths)', names: ['Kikyo', 'Bluebell', 'Daisy', 'Zakuro', 'Torikabuto', 'Ghost'] },
    { title: '6 บุปผาอาลัยปลอม (Fake Funeral Wreaths)', names: ['Genkishi', 'Glo Xinia', 'Rasiel' , 'Gamma' , 'Ginger Bread' , 'Shouichi Irie'] },
    { title: 'สมาชิก Millefiore อื่นๆ (Other Millefiore)', names: ['Gamma', 'Nosaru', 'Tazaru', 'Baishana', 'Iris Hepburn', 'Leonardo Lippi', 'Shouichi Irie', 'Spanner'] },
    { title: 'ครอบครัววองโกเล่ (อื่นๆ)', names: ['Bianchi', 'I-Pin', 'Kyouko Sasagawa', 'Haru Miura', 'Nana Sawada', 'Fuuta de la Stella', 'Timoteo', 'Shamal', 'Tetsuya Kusakabe', 'Tsuyoshi Yamamoto'] },
  ],

  // ----- Naruto & Naruto: Shippuden (tokens verified against the live catalog) -----
  20: NARUTO,
  1735: NARUTO,

  // ----- Bleach (organised by race, matching the Bleach Fandom wiki) -----
  269: [
    {
      title: 'ชินิงามิ (Shinigami)',
      names: [
        // Kuchiki / Shiba / Shihōin listed specifically so Souls-class relatives don't get pulled in
        'Kuchiki, Rukia', 'Kuchiki, Byakuya', 'Kuchiki, Ginrei', 'Kuchiki, Kouga', 'Kuchiki, Sojun',
        'Shiba, Kaien', 'Shiba, Miyako', 'Shihouin, Yoruichi', 'Shihouin, Chika',
        'Abarai', 'Aizen', 'Akon', 'Ayasegawa', 'Hinamori', 'Hisagi', 'Hitsugaya', 'Ichimaru',
        'Ise, Nanao', 'Iba', 'Kira', 'Komamura', 'Kotetsu', 'Kurosaki, Isshin', 'Kurotsuchi', 'Kurumadani',
        'Kusajishi', 'Kyouraku', 'Madarame', 'Matsumoto', 'Oomaeda', 'Sasakibe',
        'Soi Fon', 'Unohana', 'Ukitake', 'Yamada', 'Yamamoto', 'Tsukabishi', 'Zaraki', 'Iemura', 'Urahara',
      ],
    },
    { title: 'ฮอลโลว์-ชินิงามิ ผสม (Hollow-Shinigami Hybrid)', names: ['Tousen'] },
    { title: 'ไวเซิร์ด (Visored)', names: ['Hirako', 'Sarugaki', 'Muguruma', 'Kuna, Mashiro', 'Yadoumaru', 'Aikawa, Love', 'Otoribashi', 'Ushouda'] },
    {
      title: 'อาร์รันคาร์ (Arrancar)',
      names: [
        'Grimmjow', 'Ulquiorra', 'Nnoitra', 'Starrk', 'Harribel', 'Baraggan', 'Szayel', 'Ilforte', 'Yammy', 'Zommari',
        'Aaroniero', 'Nelliel', 'Wonderweiss', 'Luppi', 'Tesla', 'Loly', 'Menoly', 'Apacci', 'Mila Rose',
        'Sung-Sun', 'Ggio', 'Findorr', 'D-Roy', 'Dordonii', 'Cirucci', 'Pesche', 'Dondochakka', 'Lilynette', 'Shawlong', 'Chuhlhourne',
      ],
    },
    {
      title: 'ฮอลโลว์ (Hollow)',
      names: ['Grand Fisher', 'Ayon', 'Bawabawa', 'Shrieker', 'Metastacia', 'Fishbone', 'Hexapodus', 'Hooleer', 'Menos', 'Cuerno', 'Bulbous', 'Numb Chandelier', 'Runuganga', 'Zonzain', 'White', 'Demi-Hollow', 'Grand'],
    },
    {
      title: 'ควินซี (Quincy)',
      names: [
        'Ishida', 'Kurosaki, Masaki', 'Katagiri', 'Yhwach', 'Haschwalth', 'Bambietta', 'Bazzard', 'Candice',
        'Nödt', 'Gremmy', 'Gerard', 'Lille', 'Pernida', 'Askin', 'Accutrone', 'BG9', 'Cang Du', 'Giselle',
        'Liltotto', 'Meninas', 'Quilge', 'Masculine', 'NaNaNa', 'PePe', 'Nianzol', 'Driscoll', 'Berenice',
        'Royd', 'Loyd', 'Guizbatt', 'Seydlitz', 'Kleich', 'Lallau', 'Shaz', 'Guenael',
      ],
    },
    { title: 'ฟูลบริงเงอร์ (Fullbringers)', names: ['Sado', 'Ginjou', 'Tsukishima', 'Dokugamine', 'Hans Vorarlberna', 'Tristan, Jackie', 'Shishigawara'] },
    { title: 'มนุษย์ (Humans)', names: ['Kurosaki, Ichigo', 'Kurosaki, Karin', 'Kurosaki, Yuzu', 'Inoue, Orihime', 'Arisawa', 'Asano', 'Honshou', 'Kojima', 'Kunieda', 'Kanonji', 'Unagiya'] },
    { title: 'ม็อดโซล (Mod Souls)', names: ['Kon', 'Hanakari', 'Tsumugiya'] },
    { title: 'วิญญาณ / ชาวโซลโซไซตี้ (Souls)', names: ['Kuchiki, Hisana', 'Shiba, Ganju', 'Shiba, Kuukaku', 'Ikkanzaka', 'Shibata, Yuuichi', 'Seike', 'Horiuchi'] },
    { title: 'เทพเจ้า (Deities)', names: ['Soul King', 'Mimihagi'] },
    {
      title: 'วิญญาณดาบ (Zanpakutō Spirits)',
      names: [
        'Zangetsu', 'Senbonzakura', 'Hyourinmaru', 'Katen Kyoukotsu', 'Sode no Shirayuki', 'Haineko', 'Tobiume',
        'Wabisuke', 'Kazeshini', 'Hisagomaru', 'Ashisogi Jizo', 'Suzumebachi', 'Muramasa', 'Zabimaru', 'Gegetsuburi',
        'Gonryoumaru', 'Houzukimaru', 'Minazuki', 'Kujaku', 'Ryuujin', 'Tenken', 'Nozarashi', 'Higanbana', 'Urozakuro', 'Sougyo',
      ],
    },
  ],

  // ----- One Piece (members verified vs One Piece Fandom) -----
  21: [
    { title: 'โจรสลัดหมวกฟาง (Straw Hat Pirates)', names: ['Luffy', 'Roronoa', 'Nami', 'Usopp', 'Sanji', 'Tony Tony', 'Nico, Robin', 'Franky', 'Brook', 'Jinbe'] },
    { title: 'ชิจิบุไค (Seven Warlords)', names: ['Crocodile', 'Mihawk', 'Doflamingo', 'Boa, Hancock', 'Bartholomew', 'Gecko', 'Trafalgar', 'Buggy'] },
    { title: 'ยอนโก & ตำนาน (Four Emperors)', names: ['Shanks', 'Newgate', 'Kaidou', 'Charlotte, Linlin', 'Teach', 'Roger Gold', 'Rayleigh', 'Xebec', 'Oden'] },
    { title: 'โจรสลัดหนวดขาว (Whitebeard Pirates)', names: ['Marco', 'Portgas', 'Izou'] },
    { title: 'โจรสลัดบิ๊กมัม (Big Mom Pirates)', names: ['Charlotte', 'Capone'] },
    { title: 'กองทัพเรือ (Marines)', names: ['Garp', 'Sengoku', 'Sakazuki', 'Kuzan', 'Borsalino', 'Smoker', 'Koby', 'Tashigi', 'Hina', 'Isshou', 'Zephyr', 'Bogard'] },
    { title: 'กองทัพปฏิวัติ (Revolutionary Army)', names: ['Dragon', 'Sabo', 'Koala', 'Ivankov'] },
    { title: 'CP9 (Cipher Pol)', names: ['Lucci', 'Kaku', 'Kalifa', 'Kumadori'] },
    { title: 'ดาวรุ่งสิบเอ็ด (Worst Generation)', names: ['Eustass', 'Killer', 'Hawkins', 'Scratchmen', 'X, Drake', 'Jewelry'] },
    { title: 'กองเรือพันธมิตรหมวกฟาง (Grand Fleet)', names: ['Bartolomeo', 'Cavendish', 'Leo'] },
  ],

  // ----- Jujutsu Kaisen -----
  40748: [
    { title: 'โรงเรียนเวทย์โตเกียว (Tokyo Jujutsu High)', names: ['Itadori, Yuuji', 'Fushiguro, Megumi', 'Kugisaki', 'Gojou', 'Nanami', 'Zenin, Maki', 'Inumaki', 'Panda', 'Okkotsu', 'Ieiri', 'Yaga', 'Ino, Takuma', 'Haibara', 'Kusakabe', 'Hakari', 'Higuruma'] },
    { title: 'วิญญาณคำสาป (Cursed Spirits)', names: ['Sukuna', 'Mahito', 'Jougo', 'Hanami', 'Chousou', 'Dagon', 'Kenjaku', 'Uraume', 'Kechizu', 'Esou', 'Mahoraga', 'Kurourushi'] },
    { title: 'โรงเรียนเวทย์เกียวโต (Kyoto Jujutsu High)', names: ['Toudou, Aoi', 'Zenin, Mai', 'Kamo, Noritoshi', 'Nishimiya', 'Muta', 'Miwa', 'Iori, Utahime', 'Gakuganji'] },
    { title: "ตระกูลเซนิน (Zen'in Clan)", names: ['Zenin, Naobito', 'Zenin, Naoya', 'Zenin, Jinichi', 'Zenin, Ogi', 'Zenin, Ranta', 'Zenin, Choujurou', 'Zenin, Nobuaki', 'Fushiguro, Touji'] },
    { title: 'นักเวทย์อื่นๆ (Sorcerers)', names: ['Mei Mei', 'Tsukumo, Yuki', 'Tengen', 'Kashimo', 'Yorozu', 'Takaba', 'Getou', 'Kong, Shiu'] },
  ],

  // ----- My Hero Academia -----
  31964: [
    { title: 'ห้อง 1-A (Class 1-A)', names: ['Midoriya, Izuku', 'Bakugou, Katsuki', 'Todoroki, Shouto', 'Uraraka', 'Iida, Tenya', 'Asui, Tsuyu', 'Kirishima', 'Kaminari', 'Yaoyorozu', 'Tokoyami', 'Jirou, Kyouka', 'Ashido', 'Mineta', 'Aoyama, Yuuga', 'Sero', 'Hagakure', 'Shouji', 'Ojiro', 'Kouda', 'Satou, Rikidou'] },
    { title: 'ฮีโร่มืออาชีพ (Pro Heroes)', names: ['All Might', 'Toshinori', 'Aizawa, Shouta', 'Todoroki, Enji', 'Yamada, Hizashi', 'Kayama', 'Takeyama', 'Nezu', 'Thirteen', 'Snipe', 'Ectoplasm', 'Gran Torino', 'Amajiki', 'Hadou', 'Gunhead', 'Crust'] },
    { title: 'สมาพันธ์ผู้ร้าย (League of Villains)', names: ['Shigaraki', 'All For One', 'Kurogiri', 'Dabi', 'Bubaigawara', 'Akaguro', 'Muscular', 'Mustard', 'Moonfish', 'Gigantomachia', 'Giran', 'Chisaki, Kai', 'Geten', 'Hood'] },
    { title: 'ห้อง 1-B & นักเรียนอื่น (Class 1-B)', names: ['Monoma', 'Kendou, Itsuka', 'Honenuki', 'Kamakiri', 'Awase', 'Kuroiro', 'Kodai, Yui', 'Komori', 'Hatsume'] },
  ],

  // ----- Fullmetal Alchemist: Brotherhood -----
  5114: [
    { title: 'พี่น้องเอลริค & พวกพ้อง (Elric)', names: ['Elric, Edward', 'Elric, Alphonse', 'Rockbell, Winry', 'Hohenheim', 'Curtis, Izumi', 'Rockbell, Pinako', 'Elric, Trisha'] },
    { title: 'โฮมุนคูลุส (Homunculi)', names: ['Lust', 'Gluttony', 'Greed', 'Envy', 'Sloth', 'Homunculus', 'Bradley, King', 'Bradley, Selim'] },
    { title: 'กองทัพอเมสทริส (State Military)', names: ['Mustang', 'Hawkeye, Riza', 'Armstrong', 'Hughes, Maes', 'Havoc', 'Breda', 'Falman', 'Fuery', 'Kimblee', 'Grumman', 'Buccaneer', 'Miles', 'Ross, Maria', 'Basque', 'Marcoh'] },
    { title: 'นักรบอิชบาล (Ishvalans)', names: ['Scar'] },
    { title: 'อาณาจักรซิง (Xing)', names: ['Yao, Ling', 'Lan Fan', 'Chang, May', 'Foo', 'Shao May'] },
    { title: 'ไคเมร่า (Chimera)', names: ['Bido', 'Darius', 'Dolcetto', 'Heinkel', 'Jerso', 'Martel', 'Roa', 'Zampano'] },
  ],

  // ----- Hunter x Hunter (2011) -----
  11061: [
    { title: 'ตัวเอก (Main)', names: ['Freecss, Gon', 'Zoldyck, Killua', 'Kurapika', 'Leorio'] },
    { title: 'ตระกูลโซลดิค (Zoldyck Family)', names: ['Zoldyck'] },
    { title: 'กลุ่มแมงมุม (Phantom Troupe)', names: ['Lucilfer', 'Hisoka', 'Feitan', 'Machi', 'Shalnark', 'Nobunaga', 'Phinks', 'Uvogin', 'Shizuku', 'Pakunoda', 'Bonolenov', 'Franklin'] },
    { title: 'มดไคเมร่า (Chimera Ants)', names: ['Meruem', 'Neferpitou', 'Shaiapouf', 'Menthuthuyoupi', 'Komugi', 'Welfin', 'Ikalgo', 'Colt', 'Zazan', 'Cheetu', 'Leol'] },
    { title: 'ฮันเตอร์ 12 นักษัตร (Zodiacs)', names: ['Pariston', 'Cheadle', 'Mizaistom', 'Botobai', 'Saccho Kobayakawa', 'Saiyuu', 'Ginta', 'Cluck', 'Gel', 'Kanzai', 'Piyon', 'Freecss, Ging'] },
    { title: 'สมาคมนักล่า (Hunter Association)', names: ['Netero', 'Morel', 'Knov', 'Bine, Knuckle', 'McMahon', 'Krueger', 'Kite', 'Wing', 'Zushi', 'Hanzo'] },
  ],

  // ----- Frieren (verified; uncertain demons left to OTHERS) -----
  52991: [
    { title: 'ปาร์ตี้ฟรีเรน (Frieren\'s Party)', names: ['Frieren', 'Fern', 'Stark', 'Sein'] },
    { title: 'ปาร์ตี้ฮีโร่ในอดีต (Hero\'s Party)', names: ['Himmel', 'Heiter', 'Eisen', 'Flamme'] },
    { title: 'จอมเวท & ผู้สอบคัดเลือก (Mages)', names: ['Serie', 'Denken', 'Wirbel', 'Methode', 'Übel', 'Land', 'Genau', 'Lawine', 'Kanne', 'Laufen', 'Sense', 'Richter', 'Ehre', 'Scharf', 'Blei', 'Draht'] },
    { title: 'เหล่าจอมมาร (Demons)', names: ['Aura', 'Qual', 'Lügner', 'Macht', 'Grausam'] },
  ],

  // ----- Attack on Titan (catalog uses the S1 MAL id 16498) -----
  16498: [
    { title: 'หน่วยสอดแนม (Survey Corps)', names: ['Yeager, Eren', 'Ackerman, Mikasa', 'Arlert, Armin', 'Levi', 'Smith, Erwin', 'Hange', 'Ymir', 'Kirstein', 'Springer', 'Blouse, Sasha', 'Lenz, Krista', 'Zacharias', 'Ral, Petra', 'Bozado', 'Jinn, Eld', 'Schultz, Gunther', 'Forster, Floch', 'Hannes', 'Pixis'] },
    { title: 'นักรบมาร์เลย์ (Warriors)', names: ['Braun, Reiner', 'Hoover', 'Leonhart, Annie', 'Zeke', 'Finger, Pieck', 'Galliard', 'Braun, Gabi', 'Grice', 'Magath'] },
    { title: 'ราชวงศ์เรย์ส & รัฐบาล (Royal Family)', names: ['Reiss', 'Ackerman, Kenny', 'Zackly', 'Dok, Nile'] },
  ],

  // ----- Dr. Stone (catalog uses MAL id 38691) -----
  38691: [
    { title: 'อาณาจักรวิทยาศาสตร์ (Kingdom of Science)', names: ['Ishigami, Senkuu', 'Chrome', 'Kaseki', 'Suika', 'Kohaku', 'Asagiri, Gen', 'Nanami, Ryuusui', 'Saionji', 'Ooki, Taiju', 'Ogawa, Yuzuriha', 'Kinrou', 'Ginrou', 'Ruri', 'Francois', 'Chelsea', 'Magma', 'Kokuyou', 'Soyuz', 'Amaryllis', 'Nikki', 'Hokutouzai', 'Kurita', 'Chalk', 'Connie', 'Garnet', 'Jasper', 'Turquoise', 'Sapphire', 'Beryl'] },
    { title: 'จักรวรรดิสึคาสะ (Tsukasa Empire)', names: ['Shishiou, Tsukasa', 'Hyouga', 'Momiji, Homura', 'Mozu'] },
    { title: 'ทีมอเมริกา (Xeno/Stanley)', names: ['Xeno', 'Snyder, Stanley', 'Brody', 'Barrios', 'Adams, Max', 'Wright, Luna', 'Joel'] },
  ],

  // ----- Death Note -----
  1535: [
    { title: 'ทีมสืบสวน (Task Force / L)', names: ['Lawliet', 'River', 'Keehl', 'Jeevas', 'Wammy', 'Matsuda', 'Souichirou Yagami', 'Shuuichi Aizawa', 'Mogi', 'Hideki Ide', 'Ukita', 'Naomi', 'Raye', 'Bullook', 'Stephen Loud'] },
    { title: 'ฝ่ายคิระ (Kira)', names: ['Light Yagami', 'Misa', 'Mikami', 'Takada'] },
    { title: 'กลุ่มโยซึบะ (Yotsuba Group)', names: ['Higuchi', 'Namikawa', 'Masahiko Kida', 'Eiichi Takahashi', 'Hatori', 'Suguru Shimura', 'Takeshi Ooi', 'Shingo Midou'] },
    { title: 'ชินิงามิ (Shinigami)', names: ['Ryuk', 'Rem', 'Shidoh', 'Jealous', 'Guuk'] },
  ],

  // ----- Demon Slayer: Kimetsu no Yaiba -----
  38000: [
    { title: 'หน่วยพิฆาตอสูร (Demon Slayer Corps)', names: ['Tanjirou', 'Zenitsu', 'Inosuke', 'Giyuu', 'Kyoujurou', 'Shinobu', 'Tengen', 'Mitsuri', 'Muichirou', 'Obanai', 'Sanemi', 'Gyoumei', 'Kanao', 'Genya', 'Kochou', 'Urokodaki', 'Kuwajima', 'Sabito', 'Makomo', 'Murata', 'Aoi Kanzaki', 'Naho', 'Kiyo Terauchi', 'Sumi', 'Gotou', 'Haganezuka'] },
    { title: 'อสูร (Demons)', names: ['Muzan', 'Kibutsuji', 'Rui', 'Enmu', 'Nakime', 'Kaigaku', 'Susamaru', 'Yahaba', 'Kyougai', 'Kamanue', 'Wakuraba', 'Mukago', 'Teoni', 'Numa Oni', 'Kumo Oni', 'Odou no Oni', 'Tsunojou Oni', 'Shita Oni', 'Asakusa Oni'] },
    { title: 'ตระกูลคามาโดะ (Kamado Family)', names: ['Kamado'] },
    { title: 'ตระกูลอุบุยาชิกิ (Ubuyashiki Family)', names: ['Ubuyashiki'] },
  ],

  // ----- Chainsaw Man -----
  44511: [
    { title: 'ฝ่ายความปลอดภัยสาธารณะ (Public Safety)', names: ['Denji', 'Power', 'Aki Hayakawa', 'Makima', 'Himeno', 'Kishibe', 'Kobeni', 'Hirokazu Arai', 'Madoka', 'Kurose', 'Beam', 'Pochita'] },
    { title: 'ศัตรู (Antagonists)', names: ['Reze', 'Samurai Sword', 'Sawatari', 'Prinz', 'Michiko'] },
    { title: 'ปิศาจ (Devils)', names: ['Tenshi no Akuma', 'Bouryoku', 'Mirai no Akuma', 'Kitsune no Akuma', 'Yuurei no Akuma', 'Tomato no Akuma', 'Eien no Akuma', 'Hiru no Akuma', 'Noroi no Akuma', 'Namako no Akuma', 'Koumori no Akuma', 'Zombie no Akuma', 'Sakana no Akuma', 'Nyaako'] },
  ],

  // ----- Spy x Family -----
  50265: [
    { title: 'ครอบครัวฟอร์เจอร์ (Forger Family)', names: ['Forger', 'Bond', 'Briar'] },
    { title: 'หน่วยจารกรรม WISE', names: ['Loid', 'Sylvia', 'Franky', 'Sherwood'] },
    { title: 'โรงเรียนอีเดน (Eden Academy)', names: ['Damian', 'Becky', 'Henderson', 'Emile', 'Ewen', 'Swan', 'Walter Evans', 'Bill Watkins'] },
  ],

  // ----- Code Geass -----
  1575: [
    { title: 'อัศวินดำ (Black Knights)', names: ['Lelouch', 'C.C.', 'Stadtfeld', 'Oogi', 'Tamaki', 'Toudou', 'Kaguya', 'Diethard', 'Rakshata', 'Xingke', 'Chiba', 'Senba', 'Asahina', 'Urabe', 'Yoshitaka Minami', 'Sugiyama', 'Naoto', 'Naomi Inoue', 'Sayoko', 'Kirihara'] },
    { title: 'จักรวรรดิบริทาเนีย (Britannia)', names: ['Charles', 'Schneizel', 'Cornelia', 'Euphemia', 'Clovis', 'Nunnally', 'Marianne', 'V.V.', 'Odysseus', 'Jeremiah', 'Villetta', 'Guilford', 'Darlton', 'Kewell', 'Bartley', 'Suzaku', 'Alicia', 'Sawasaki'] },
    { title: 'โรงเรียนแอชฟอร์ด (Ashford Academy)', names: ['Shirley', 'Milly', 'Rivalz', 'Nina', 'Lloyd', 'Croomy', 'Arthur'] },
  ],

  // ----- One-Punch Man -----
  30276: [
    { title: 'สมาคมฮีโร่ (Hero Association)', names: ['Saitama', 'Genos', 'Tatsumaki', 'Fubuki', 'Bang', 'Bad', 'King', 'Zombieman', 'Puri-Puri', 'Satoru', 'Kamikaze', 'Senkou no Flash', 'Amai Mask', 'Kurobikari', 'Butagami', 'Banken Man', 'Suiryu', 'Sneck', 'Stinger', 'Tanktop', 'Lily', 'Charanko', 'Iaian', 'Kuseno', 'Bofoi', 'Sitch', 'Sekingar', 'Agoni', 'Jet Nice Guy', 'Smile Man'] },
    { title: 'เหล่าร้าย & สัตว์ประหลาด (Monsters)', names: ['Garou', 'Sonic', 'Boros', 'Mosquito', 'Armored Gorilla', 'Asura Kabuto', 'Vaccine Man', 'Shinkaiou', 'Geryuganshoop', 'Melzargard', 'Marugori', 'Groribas', 'Kombu Infinity', 'Hammer-Head', 'Ground Dragon', 'Juu Ou', 'Genus', 'Banehige', 'Kanirante', 'Kaeru Otoko', 'Chitei Ou'] },
  ],

  // ----- Haikyu!! -----
  20583: [
    { title: 'คาราสึโนะ (Karasuno)', names: ['Hinata', 'Kageyama', 'Nishinoya', 'Tsukishima', 'Sugawara', 'Ryuunosuke Tanaka', 'Yamaguchi', 'Shimizu', 'Azumane', 'Sawamura', 'Ennoshita', 'Kinoshita', 'Narita', 'Ukai', 'Takeda', 'Shimada', 'Takinoue'] },
    { title: 'เนโกมะ (Nekoma)', names: ['Kozume', 'Kuroo', 'Yaku', 'Taketora Yamamoto', 'Inuoka', 'Fukunaga', 'Nobuyuki Kai', 'Shibayama', 'Nekomata', 'Naoi'] },
    { title: 'อาโอบะ โจไซ (Aoba Johsai)', names: ['Oikawa', 'Iwaizumi', 'Kindaichi', 'Kunimi', 'Matsukawa', 'Hanamaki', 'Shigeru Yahaba', 'Shinji Watari', 'Irihata', 'Mizoguchi'] },
    { title: 'ดาเตโกะ (Date Tech)', names: ['Aone', 'Futakuchi', 'Moniwa', 'Kamasaki', 'Sasaya'] },
    { title: 'ชิราโตริซาวะ (Shiratorizawa)', names: ['Ushijima'] },
  ],

  // ----- Blue Lock -----
  49596: [
    { title: 'ทีม Z (Team Z)', names: ['Yoichi Isagi', 'Meguru', 'Kunigami', 'Chigiri', 'Gagamaru', 'Raichi', 'Igarashi', 'Kuon', 'Asahi Naruhaya', 'Imamura', 'Iemon', 'Ryousuke Kira'] },
    { title: 'นักเตะเด่นอื่นๆ (Other Top Strikers)', names: ['Itoshi', 'Shidou', 'Nagi', 'Reo Mikage', 'Barou', 'Karasu', 'Otoya', 'Yukimiya', 'Tsurugi', 'Tokimitsu', 'Nanase', 'Kiyora', 'Hiori', 'Kurona', 'Aryuu', 'Niko'] },
    { title: 'ทีมงาน & นักเตะอาชีพ (Staff & Pros)', names: ['Ego', 'Teieri', 'Noel Noa', 'Julian Loki', 'Messi', 'Ronaldo', 'Zico', 'Cabassos', 'Adam Blake', 'Leonardo Luna', 'Dada Silva'] },
  ],

  // ----- Black Clover -----
  61967: [
    { title: 'กระทิงดำ (Black Bulls)', names: ['Asta', 'Noelle', 'Yami', 'Luck', 'Magna', 'Finral', 'Charmy', 'Zora', 'Nacht', 'Kuro Nero', 'Liebe', 'Gimodelo'] },
    { title: 'รุ่งอรุณทอง (Golden Dawn)', names: ['Yuno', 'Klaus', 'Mimosa', 'Langris', 'Letoile'] },
    { title: 'ราชวงศ์ & กัปตันอัศวิน (Royalty & Captains)', names: ['Mereoleona', 'Fuegoleon', 'Leopold', 'Kirsch', 'Nozel', 'Nebra', 'Solid', 'Charlotte', 'Rill', 'Dorothy', 'Jack', 'Julius', 'Augustus', 'Kira', 'Granvorka'] },
    { title: 'ปีศาจ & ศัตรู (Devils & Enemies)', names: ['Zogratis', 'Lucifero', 'Megicula', 'Lilith', 'Naamah', 'Adrammelech', 'Patry', 'Sally', 'Rades', 'Valtos', 'Lotus', 'Floga', 'Recca', 'Moris', 'Smurik'] },
  ],

  // ----- Tokyo Ghoul -----
  22319: [
    { title: 'อันเทกุ & กูลพันธมิตร (Anteiku)', names: ['Kaneki', 'Touka', 'Yoshimura', 'Yomo', 'Irimi', 'Koma', 'Hinami', 'Nishiki', 'Nishio', 'Uta', 'Itori', 'Tsukiyama', 'Banjou'] },
    { title: 'หน่วยสืบสวนกูล (CCG)', names: ['Arima', 'Amon', 'Suzuya', 'Mado', 'Shinohara', 'Takizawa', 'Marude', 'Houji'] },
    { title: 'ต้นไม้เขียว (Aogiri Tree)', names: ['Ayato', 'Tatara', 'Noro', 'Oomori', 'Kanou', 'Nico'] },
  ],

  // ----- Re:ZERO -----
  31240: [
    { title: 'ฝ่ายเอมีเลีย / คฤหาสน์ (Emilia Camp)', names: ['Emilia', 'Subaru', 'Rem', 'Ram', 'Beatrice', 'Puck', 'Roswaal', 'Frederica', 'Petra', 'Otto', 'Patrasche'] },
    { title: 'ผู้ท้าชิงบัลลังก์ & อัศวิน (Royal Selection)', names: ['Crusch', 'Argyle', 'Astrea', 'Anastasia', 'Julius', 'Ricardo', 'Pearlbaton', 'Priscilla', 'Aldebaran', 'Felt', 'Rom', 'Gaston'] },
    { title: 'ลัทธิมารวิทช์ & ศัตรู (Witch Cult & Enemies)', names: ['Satella', 'Petelgeuse', 'Elsa', 'Meili'] },
  ],

  // ----- Mob Psycho 100 -----
  32182: [
    { title: 'ฝ่ายโมบ & เพื่อน (Mob & Allies)', names: ['Shigeo', 'Reigen', 'Ekubo', 'Teruki', 'Ritsu', 'Tome', 'Mezato', 'Takane', 'Gouda', 'Onigawara', 'Tokugawa', 'Mob no Haha', 'Mob no Chichi'] },
    { title: 'กลุ่มคลอว์ (Claw)', names: ['Suzuki', 'Sagawa', 'Kumagawa', 'Yamamura', 'Ryohei Shimura', 'Koyama', 'Tsuchiya', 'Matsuo', 'Kamuro', 'Mukai', 'Takeshi Hoshino', 'Ishiguro', 'Muraki', 'Shiratori', 'Rei Kurosaki', 'Sakurai', 'Kijibayashi', 'Edano'] },
  ],

  // ----- OSHI NO KO -----
  52034: [
    { title: 'ตระกูลโฮชิโนะ (Hoshino Family)', names: ['Hoshino'] },
    { title: 'ไอดอล B-Komachi (Idols)', names: ['Arima', 'MEM-cho', 'Minami Kotobuki', 'Frill', 'Lala', 'Yuki Sumi', 'Ruby'] },
    { title: 'วงการแสดง & ทีมงาน (Showbiz)', names: ['Kurokawa', 'Narushima', 'Himekawa', 'Gotanda', 'Samejima', 'Raida', 'Kamoshida', 'Kaburagi', 'Pieyon', 'Aquamarine', 'Saitou', 'Kichijouji'] },
  ],

  // ----- Vinland Saga -----
  37521: [
    { title: 'กองทหารรับจ้าง (Mercenaries)', names: ['Askeladd', 'Thorfinn', 'Bjorn', 'Atli', 'Torgrim', 'Asgeir'] },
    { title: 'ราชวงศ์เดนมาร์ก (Danish Royalty)', names: ['Canute', 'Sweyn', 'Ragnar', 'Floki', 'Gunnar', 'Willibald', 'Halfdan', 'Thorkell'] },
    { title: 'หมู่บ้าน & ครอบครัว (Village & Family)', names: ['Thors', 'Ylva', 'Helga', 'Leif', 'Ari', 'Faxi'] },
  ],

  // ----- Fate/Zero -----
  10087: [
    { title: 'ทีมเซเบอร์ & ไอน์ซแบร์น (Saber / Einzbern)', names: ['Kiritsugu', 'Artoria', 'Irisviel', 'Illyasviel', 'Maiya', 'Natalia', 'Leysritt', 'Jubstacheit'] },
    { title: 'ทีมอาเชอร์ & โทซากะ/โคโตมิเนะ (Archer / Tohsaka)', names: ['Tokiomi', 'Rin Toosaka', 'Aoi', 'Kotomine', 'Gilgamesh', 'Hassan', 'Sakura Matou'] },
    { title: 'ผู้เรียก & เซอร์แวนต์อื่น (Other Masters & Servants)', names: ['Iskandar', 'Waver', 'Diarmuid', 'Kayneth', 'Sola-Ui', 'Gilles', 'Ryuunosuke Uryuu', 'Lancelot', 'Kariya', 'Zouken'] },
  ],

  // ----- Neon Genesis Evangelion -----
  30: [
    { title: 'เนิร์ฟ (NERV)', names: ['Shinji', 'Rei', 'Asuka', 'Misato', 'Gendou', 'Ritsuko', 'Kaji', 'Maya', 'Makoto Hyuuga', 'Shigeru Aoba', 'Fuyutsuki', 'Naoko', 'Tokita', 'Pen Pen', 'Yui Ikari'] },
    { title: 'โรงเรียน (Classmates)', names: ['Suzuhara', 'Aida', 'Horaki'] },
    { title: 'ซีเล่ & อื่นๆ (SEELE / Angels)', names: ['Keel', 'Kaworu', 'Kyouko'] },
  ],

  // ----- Violet Evergarden -----
  33352: [
    { title: 'บริษัทไปรษณีย์ CH (CH Postal Company)', names: ['Violet', 'Hodgins', 'Baudelaire', 'Benedict', 'Erica', 'Cannary', 'Roland'] },
    { title: 'ตระกูลบูเกนวิลเลีย (Bougainvillea)', names: ['Bougainvillea'] },
    { title: 'ลูกค้า & คนรู้จัก (Clients & Acquaintances)', names: ['Luculia', 'Stephanotis', 'Charlotte', 'Magnolia', 'Webster', 'Spencer', 'Damian', 'Aidan', 'Bridget', 'Iberis', 'Nerine', 'Lilian', 'Tiffany'] },
  ],

  // ----- The Apothecary Diaries -----
  61987: [
    { title: 'ราชสำนัก & ขันที (Court & Officials)', names: ['Jinshi', 'Gaoshun', 'Lihaku', 'Basen', 'Rikuson', 'Koutei', 'Lakan', 'Lahan', 'Guen'] },
    { title: 'หอสนม (Rear Palace)', names: ['Maomao', 'Aaduo', 'Riishu', 'Pairin', 'Meimei', 'Joka', 'Yarite Baba', 'Kanan', 'Bai Niangniang', 'Kyou-u'] },
  ],

  // ----- Gintama (shared across season entries) -----
  28977: GINTAMA,
  9969: GINTAMA,
  39486: GINTAMA,
  15417: GINTAMA,
};

export interface CharSection {
  title: string;
  chars: Character[];
}

/** Build the grouped sections for a series' character page. */
export function groupsFor(animeId: number, characters: Character[]): CharSection[] {
  const mine = characters.filter((c) => c.animeId === animeId);
  const defs = SERIES_GROUPS[animeId];

  if (defs) {
    const assigned = new Set<number>();
    const sections: CharSection[] = [];
    for (const g of defs) {
      // id order first (curated ordering), then name matches sorted by their position in g.names
      const ordered = (g.ids || []).map((id) => mine.find((c) => c.id === id)).filter((c): c is Character => !!c);
      const extra = mine
        .filter((c) => !ordered.includes(c) && matchesGroup(c, g))
        .sort((a, b) => nameRank(a, g) - nameRank(b, g));
      // a character may belong to several groups (e.g. Mammon: Arcobaleno & Varia) — no cross-group dedup
      const chars = [...ordered, ...extra];
      chars.forEach((c) => assigned.add(c.id));
      if (chars.length) sections.push({ title: g.title, chars });
    }
    const others = mine.filter((c) => !assigned.has(c.id)); // OTHERS = belongs to no group
    if (others.length) sections.push({ title: 'อื่นๆ · OTHERS', chars: others });
    return sections;
  }

  // no curated groups → split by the only thing Jikan gives us: main / supporting
  const main = mine.filter((c) => c.role === 'ตัวเอก');
  const supp = mine.filter((c) => c.role !== 'ตัวเอก');
  return [
    { title: 'ตัวละครหลัก · MAIN', chars: main },
    { title: 'ตัวละครสมทบ · SUPPORTING', chars: supp },
  ].filter((s) => s.chars.length > 0);
}

/** The faction a character belongs to (for auto-filling "สังกัด"); skips auto role groups. */
export function affiliationOf(animeId: number, character: Character): string | undefined {
  const defs = SERIES_GROUPS[animeId];
  if (!defs) return undefined;
  const g = defs.find((grp) => matchesGroup(character, grp));
  if (!g) return undefined;
  // strip a trailing " · …" / " (…)" decoration for a cleaner profile value
  return g.title.replace(/\s*[·(].*$/, '').trim();
}
