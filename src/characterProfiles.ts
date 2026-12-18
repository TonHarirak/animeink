import type { CharOverride, Character } from './types';

/**
 * Lore fields AniList does not expose (power / weapon / affiliation, plus stats).
 * Grouped by anime idMal, matched by name tokens (order-independent, so a
 * "Surname Given" token matches AniList's "Given Surname" names). Scoping by
 * series avoids cross-show name clashes (e.g. Chrome in KHR vs Dr. Stone).
 * Extend freely — anything here overrides values parsed from the bio.
 */
interface OverrideDef extends CharOverride {
  /** name tokens; a character matches when all words of any token appear in its name */
  names: string[];
}

const SERIES_OVERRIDES: Record<number, OverrideDef[]> = {
  // ----- Katekyō Hitman Reborn! (1604) -----
  1604: [
    // ---- Vongola Famiglia ----
    { names: ['Tsunayoshi'], gender: 'ชาย', age: '14 ปี', height: '157 ซม.', weight: '47 กก.', power: 'เปลวแห่งท้องฟ้า (Sky Flame) · Hyper Dying Will', weapon: 'X-Gloves (Vongola Gear)', affiliation: 'วองโกล่า — Decimo (รุ่นที่ 10)' },
    { names: ['Gokudera'], gender: 'ชาย', age: '14 ปี', power: 'เปลวพายุ (Storm Flame)', weapon: 'ระเบิด · Sistema C.A.I.', affiliation: 'วองโกล่า — Storm Guardian' },
    { names: ['Takeshi'], gender: 'ชาย', age: '14 ปี', power: 'เปลวสายฝน (Rain Flame)', weapon: 'ดาบชิงุเระ คินโทกิ (Shigure Kintoki)', affiliation: 'วองโกล่า — Rain Guardian' },
    { names: ['Hibari'], gender: 'ชาย', age: '15 ปี', power: 'เปลวเมฆ (Cloud Flame)', weapon: 'ทงฟา (Tonfa)', affiliation: 'วองโกล่า — Cloud Guardian · Foundation' },
    { names: ['Mukuro'], gender: 'ชาย', age: '15 ปี', power: 'เปลวหมอก (Mist Flame) · วิถีหกภพ', weapon: 'ตรีศูล (Trident)', affiliation: 'วองโกล่า — Mist Guardian · Kokuyo' },
    { names: ['Chrome'], gender: 'หญิง', age: '14 ปี', power: 'เปลวหมอก (Mist Flame)', weapon: 'ตรีศูล (Trident)', affiliation: 'วองโกล่า — Mist Guardian · Kokuyo' },
    { names: ['Lambo'], gender: 'ชาย', age: '5 ปี (15 ปีในร่างโต)', power: 'เปลวสายฟ้า (Lightning Flame)', weapon: 'เขาวัว · Ten Year Bazooka', affiliation: 'วองโกล่า — Lightning Guardian' },

    // ---- Arcobaleno ----
    { names: ['Reborn'], gender: 'ชาย', power: 'เปลวพระอาทิตย์ (Sun) · Arcobaleno', weapon: 'ปืน · Leon (กิ้งก่าแปลงร่าง)', affiliation: 'อาร์โคบาเลโน่ (จุกเหลือง) · ติวเตอร์วองโกล่า' },
    { names: ['Colonnello'], gender: 'ชาย', power: 'Arcobaleno (สายฝน)', weapon: 'ปืนไรเฟิล', affiliation: 'อาร์โคบาเลโน่ (จุกน้ำเงิน)' },
    { names: ['Verde'], gender: 'ชาย', power: 'Arcobaleno (สายฟ้า)', weapon: 'เทคโนโลยี · หุ่นยนต์', affiliation: 'อาร์โคบาเลโน่ (จุกเขียว)' },
    { names: ['Skull'], gender: 'ชาย', power: 'Arcobaleno (เมฆ)', weapon: 'มอเตอร์ไซค์ · สตันต์', affiliation: 'อาร์โคบาเลโน่ (จุกม่วง)' },
    { names: ['Fon'], gender: 'ชาย', power: 'Arcobaleno (พายุ)', weapon: 'ศิลปะการต่อสู้', affiliation: 'อาร์โคบาเลโน่ (จุกแดง)' },
    { names: ['Luce'], gender: 'หญิง', power: 'Arcobaleno (ท้องฟ้า, รุ่นก่อน)', affiliation: 'อาร์โคบาเลโน่ · Giglio Nero' },
    { names: ['Aria'], gender: 'หญิง', power: 'Arcobaleno (ท้องฟ้า)', affiliation: 'Giglio Nero · อาร์โคบาเลโน่' },
    { names: ['Uni'], gender: 'หญิง', power: 'Arcobaleno (ท้องฟ้า)', affiliation: 'Giglio Nero · อาร์โคบาเลโน่' },

    // ---- Varia / Millefiore ----
    { names: ['Xanxus'], gender: 'ชาย', power: 'Flame of Wrath (เปลวพิโรธ)', weapon: 'ปืนคู่ X-Guns', affiliation: 'Varia — หัวหน้า (วองโกล่า)' },
    { names: ['Squalo'], gender: 'ชาย', power: 'เปลวสายฝน (Rain)', weapon: 'ดาบ (มือกล)', affiliation: 'Varia — Rain Officer' },
    { names: ['Byakuran'], gender: 'ชาย', power: 'Mare Sky · Box Weapons', weapon: 'ปีก · Box Weapons', affiliation: 'Millefiore — Gesso' },
  ],
};

// A name word matches a token word on exact, hyphen-compound, or ≥5-char prefix.
const ovWordMatches = (nameWord: string, tokenWord: string) =>
  nameWord === tokenWord || nameWord.startsWith(tokenWord + '-') || (tokenWord.length >= 5 && nameWord.startsWith(tokenWord));

/** Curated lore override for a character, matched by series + name tokens. */
export function overrideFor(char: Character): CharOverride | undefined {
  const defs = SERIES_OVERRIDES[char.animeId];
  if (!defs) return undefined;
  const words = char.name.toLowerCase().split(/[\s,]+/).filter(Boolean);
  return defs.find((d) =>
    d.names.some((q) => {
      const tw = q.toLowerCase().split(/[\s,]+/).filter(Boolean);
      return tw.every((t) => words.some((w) => ovWordMatches(w, t)));
    }),
  );
}

/**
 * Hand-written bios, per character, grouped by anime idMal and matched by name
 * tokens. When present, these REPLACE the AniList description entirely (and the
 * detail page skips the API call). Each entry is a list of [heading, body]
 * sections — write them in Thai, add as many sections as you like.
 */
interface BioOverrideDef {
  names: string[];
  sections: [string, string][];
}

const SERIES_BIOS: Record<number, BioOverrideDef[]> = {
  // ----- ONE PIECE (21) -----
  21: [
    {
      names: ['Luffy'],
      sections: [
        ['ภาพรวม · ABOUT', 'มังกี้ ดี. ลูฟี่ กัปตันกลุ่มโจรสลัดหมวกฟาง ผู้มีความฝันจะเป็นราชาโจรสลัดและตามหาสมบัติวันพีซ เขากินผลปีศาจ "โกมุโกมุ" ทำให้ร่างกายกลายเป็นยางยืดได้ ลูฟี่เป็นคนร่าเริง ซื่อตรง และยอมทำทุกอย่างเพื่อเพื่อนร่วมก๊วน'],
        ['ความสามารถ', 'พลังยางจากผลปีศาจผสมกับท่า Gear ต่างๆ และฮากิทั้งสามแบบ ทำให้เขาต่อกรกับศัตรูระดับท็อปได้'],
      ],
    },
    {
      names: ['Zoro'],
      sections: [
        ['ภาพรวม · ABOUT', 'โรโรโนอา โซโร นักดาบประจำกลุ่มหมวกฟาง ผู้ใฝ่ฝันจะเป็นนักดาบที่แข็งแกร่งที่สุดในโลก เขาใช้วิชาดาบสามเล่ม (ซันโตริว) คาบดาบไว้ในปาก เป็นคนเคร่งขรึม ภักดี แต่ขึ้นชื่อเรื่องหลงทางเป็นประจำ'],
      ],
    },
    {
      names: ['Nami'],
      sections: [
        ['ภาพรวม · ABOUT', 'นามิ นักเดินเรือของกลุ่มหมวกฟาง ผู้เชี่ยวชาญการอ่านสภาพอากาศและทำแผนที่ หลงรักเงินและส้ม เบื้องหลังรอยยิ้มคืออดีตอันเจ็บปวด เธอใช้ไม้เท้า "คลิมาแทค" ควบคุมสภาพอากาศเป็นอาวุธ'],
      ],
    },
  ],

  // ----- Attack on Titan (16498) -----
  16498: [
    {
      names: ['Eren'],
      sections: [
        ['ภาพรวม · ABOUT', 'เอเรน เยเกอร์ ตัวเอกผู้สูญเสียแม่ให้ไททันตั้งแต่เด็ก จึงสาบานจะกวาดล้างไททันให้สิ้น ภายหลังค้นพบว่าตนสามารถแปลงร่างเป็นไททันได้ เขาเป็นคนมุ่งมั่นถึงขั้นสุดโต่ง และยอมแลกทุกอย่างเพื่ออิสรภาพ'],
        ['ความสามารถ', 'สืบทอดพลังไททันจู่โจม (Attack Titan) และไททันผู้ก่อตั้ง (Founding Titan) ที่สั่งการไททันทั้งปวงได้'],
      ],
    },
    {
      names: ['Mikasa'],
      sections: [
        ['ภาพรวม · ABOUT', 'มิคาสะ อัคเคอร์มัน นักรบฝีมือฉกาจที่สุดในรุ่น ผู้ถูกเอเรนช่วยชีวิตในวัยเด็กจึงผูกพันและคอยปกป้องเขาเสมอ เลือดอัคเคอร์มันทำให้เธอมีพละกำลังและสัญชาตญาณการต่อสู้เหนือมนุษย์'],
      ],
    },
    {
      names: ['Levi'],
      sections: [
        ['ภาพรวม · ABOUT', 'ลีวาย อัคเคอร์มัน กัปตันหน่วยสอดแนม ได้ชื่อว่าเป็น "ทหารที่แข็งแกร่งที่สุดของมนุษยชาติ" เงียบขรึม เจ้าระเบียบ และรักความสะอาดเป็นชีวิตจิตใจ แต่ภักดีต่อลูกทีมและอุดมการณ์อย่างที่สุด'],
      ],
    },
    {
      names: ['Armin'],
      sections: [
        ['ภาพรวม · ABOUT', 'อาร์มิน อาร์เลิร์ต เพื่อนสนิทของเอเรนและมิคาสะ ร่างกายอ่อนแอแต่สติปัญญาเป็นเลิศ มักเป็นผู้วางแผนพลิกสถานการณ์ในยามคับขัน ต่อมาได้สืบทอดพลังไททันอภิมหา (Colossal Titan)'],
      ],
    },
  ],

  // ----- JUJUTSU KAISEN (40748) -----
  40748: [
    {
      names: ['Yuuji'],
      sections: [
        ['ภาพรวม · ABOUT', 'ยูจิ อิตาโดริ นักเรียนม.ปลายผู้มีพละกำลังเหนือคน หลังกลืนนิ้วต้องคำสาปของซุคุนะเพื่อช่วยเพื่อน ร่างของเขากลายเป็นภาชนะของราชาคำสาป เขาเข้าเรียนโรงเรียนไสยเวทเพื่อเป็นนักปราบคำสาป ด้วยหัวใจที่อยากให้ทุกคน "ตายอย่างสมศักดิ์ศรี"'],
      ],
    },
    {
      names: ['Gojou'],
      sections: [
        ['ภาพรวม · ABOUT', 'โกโจ ซาโตรุ อาจารย์ผู้แข็งแกร่งที่สุดในวงการไสยเวท ผู้สืบทอดทั้งดวงตาหกตา (Six Eyes) และเทคนิคอนันต์ (Limitless) บุคลิกกวนๆ มั่นใจ แต่ตั้งใจจะปฏิรูปวงการและปกป้องลูกศิษย์'],
        ['ความสามารถ', 'เทคนิคอนันต์ควบคุมอวกาศ — ฟ้าสีคราม (Blue), แดงเพลิง (Red) และ Hollow Purple พร้อมโดเมน "สุญญหิรัณย์"'],
      ],
    },
    {
      names: ['Megumi'],
      sections: [
        ['ภาพรวม · ABOUT', 'ฟุชิงุโระ เมงุมิ นักปราบคำสาปรุ่นเยาว์ผู้เคร่งขรึมและมีหลักการ ใช้เทคนิค "สิบเงาปีศาจ" เรียกอสูรรับใช้ร่างต่างๆ ออกมาต่อสู้ มีเป้าหมายช่วยเฉพาะคนดีเท่านั้น'],
      ],
    },
    {
      names: ['Nobara'],
      sections: [
        ['ภาพรวม · ABOUT', 'คุกิซากิ โนบาระ นักปราบคำสาปสาวมั่นจากต่างจังหวัดผู้ภูมิใจในตัวเอง ใช้ตุ๊กตาฟางและตะปูร่วมกับค้อนเป็นอาวุธผ่านเทคนิค "เรซอนแนนซ์" เธอมีบุคลิกแข็งแกร่งและตรงไปตรงมา'],
      ],
    },
  ],

  // ----- Demon Slayer (38000) -----
  38000: [
    {
      names: ['Tanjirou'],
      sections: [
        ['ภาพรวม · ABOUT', 'คามาโดะ ทันจิโร่ เด็กหนุ่มใจดีผู้สูญเสียครอบครัวให้อสูร เหลือเพียงเนซึโกะที่กลายเป็นอสูร เขาเข้าร่วมหน่วยพิฆาตอสูรเพื่อหาทางคืนร่างมนุษย์ให้น้อง มีจมูกไวที่ดมกลิ่นได้เฉียบคม และหัวใจที่เมตตาแม้แต่ต่อศัตรู'],
        ['ความสามารถ', 'ลมหายใจแห่งน้ำ และต่อมาคือลมหายใจแห่งพระอาทิตย์ (ฮิโนคามิ คางุระ) วิชาต้นกำเนิดของทุกสายลมหายใจ'],
      ],
    },
    {
      names: ['Nezuko'],
      sections: [
        ['ภาพรวม · ABOUT', 'คามาโดะ เนซึโกะ น้องสาวของทันจิโร่ที่กลายเป็นอสูรแต่ยังคงรักษาความเป็นมนุษย์ไว้ได้ เธอปกป้องมนุษย์แทนที่จะทำร้าย ย่อร่างเล็กลงได้ และต่อมาสามารถเอาชนะแสงอาทิตย์ซึ่งเป็นจุดอ่อนของอสูร'],
      ],
    },
    {
      names: ['Zenitsu'],
      sections: [
        ['ภาพรวม · ABOUT', 'อากัตสึมะ เซนิทสึ นักพิฆาตอสูรขี้ขลาดที่ร้องไห้งอแงตลอดเวลา แต่เมื่อหมดสติจากความกลัว เขาจะปลดปล่อยพลังที่แท้จริงออกมา เชี่ยวชาญลมหายใจแห่งสายฟ้าเพียงท่าเดียวแต่ฝึกจนสมบูรณ์แบบ'],
      ],
    },
    {
      names: ['Inosuke'],
      sections: [
        ['ภาพรวม · ABOUT', 'ฮาชิบิระ อิโนสึเกะ เด็กหนุ่มที่เติบโตในป่ากับหมูป่า สวมหัวหมูและบ้าพลัง ใช้ลมหายใจแห่งสัตว์ร้ายที่คิดค้นเอง พร้อมดาบหยักสองเล่ม มีสัมผัสรับรู้ไวเป็นพิเศษ'],
      ],
    },
  ],

  // ----- Death Note (1535) -----
  1535: [
    {
      names: ['Light'],
      sections: [
        ['ภาพรวม · ABOUT', 'ยางามิ ไลท์ นักเรียนอัจฉริยะที่เก็บสมุดมรณะได้ เขาตั้งตนเป็น "คิระ" ผู้พิพากษากำจัดอาชญากรเพื่อสร้างโลกใหม่ที่ไร้ความชั่ว ภายนอกเป็นนักเรียนตัวอย่าง แต่ภายในหมกมุ่นกับอุดมคติจนกลายเป็นความบ้าอำนาจ'],
      ],
    },
    {
      names: ['L', 'Lawliet'],
      sections: [
        ['ภาพรวม · ABOUT', 'แอล นักสืบปริศนาอันดับหนึ่งของโลกที่ไม่เคยเปิดเผยใบหน้าแท้จริง มีท่านั่งยองๆ และนิสัยกินของหวานตลอดเวลา เขาไล่ล่าคิระด้วยไหวพริบอันเฉียบคม จุดชนวนศึกจิตวิทยาระหว่างอัจฉริยะสองคน'],
      ],
    },
    {
      names: ['Ryuk'],
      sections: [
        ['ภาพรวม · ABOUT', 'ริวค์ เทพมรณะผู้ทำสมุดมรณะหล่นสู่โลกมนุษย์เพราะความเบื่อหน่าย เขาเฝ้าดูไลท์อย่างสนุกสนานในฐานะผู้สังเกตการณ์ที่เป็นกลาง และหลงใหลแอปเปิลเป็นชีวิตจิตใจ'],
      ],
    },
  ],

  // ----- Naruto (20) -----
  20: [
    {
      names: ['Naruto'],
      sections: [
        ['ภาพรวม · ABOUT', 'อุซึมากิ นารูโตะ เด็กกำพร้าที่มีจิ้งจอกเก้าหางผนึกในร่าง ถูกชาวบ้านรังเกียจแต่ไม่เคยยอมแพ้ ฝันจะเป็นโฮคาเงะให้ทุกคนยอมรับ เขาคือนินจาจอมพลังที่เอาชนะใจคนด้วยความจริงใจและความไม่ยอมแพ้'],
      ],
    },
    {
      names: ['Sasuke'],
      sections: [
        ['ภาพรวม · ABOUT', 'อุจิวะ ซาสึเกะ อัจฉริยะคนสุดท้ายของตระกูลอุจิวะที่ถูกอิทาจิพี่ชายสังหารล้างตระกูล เขาหมกมุ่นกับการล้างแค้นจนออกจากหมู่บ้าน เป็นคู่แข่งและเพื่อนสนิทของนารูโตะ ผู้ครอบครองดวงตาชาริงกัน'],
      ],
    },
    {
      names: ['Kakashi'],
      sections: [
        ['ภาพรวม · ABOUT', 'ฮาตาเกะ คาคาชิ อาจารย์ของทีม 7 ผู้ได้ฉายา "คาคาชินัยน์ลอกเลียน" จากชาริงกันในตาข้างซ้าย ท่าทางเฉื่อยชาชอบอ่านนิยาย แต่เป็นนินจาระดับยอดฝีมือและอาจารย์ที่ลูกศิษย์เคารพ'],
      ],
    },
    {
      names: ['Itachi'],
      sections: [
        ['ภาพรวม · ABOUT', 'อุจิวะ อิทาจิ พี่ชายของซาสึเกะผู้สังหารล้างตระกูลตัวเอง เบื้องหลังการกระทำอันโหดร้ายซ่อนความเสียสละเพื่อปกป้องหมู่บ้านและน้องชาย เป็นอัจฉริยะผู้ครอบครองมังเกียวชาริงกัน'],
      ],
    },
  ],

  // ----- Fullmetal Alchemist: Brotherhood (5114) -----
  5114: [
    {
      names: ['Edward'],
      sections: [
        ['ภาพรวม · ABOUT', 'เอ็ดเวิร์ด เอลริค "นักเล่นแร่แปรธาตุเหล็กกล้า" ผู้เสียแขนขาจากการพยายามชุบชีวิตแม่ เขาออกตามหาศิลานักปราชญ์เพื่อทวงร่างคืนให้ตัวเองและน้องชาย เป็นอัจฉริยะอารมณ์ร้อนที่เกลียดการถูกเรียกว่าเตี้ย'],
      ],
    },
    {
      names: ['Alphonse'],
      sections: [
        ['ภาพรวม · ABOUT', 'อัลฟองส์ เอลริค น้องชายของเอ็ดที่สูญเสียทั้งร่างกาย เหลือเพียงวิญญาณที่ถูกผนึกไว้ในชุดเกราะเหล็ก เขาเป็นคนอ่อนโยนและมีเมตตา ร่วมเดินทางกับพี่ชายเพื่อทวงร่างมนุษย์คืนมา'],
      ],
    },
  ],

  // ----- Hunter x Hunter (11061) -----
  11061: [
    {
      names: ['Gon'],
      sections: [
        ['ภาพรวม · ABOUT', 'กอน ฟรีคส์ เด็กชายร่าเริงจากเกาะรุ่งอรุณ ผู้ออกสอบนักล่าเพื่อตามหาพ่อที่เป็นนักล่าในตำนาน เขามีสัญชาตญาณและพลังกายเหนือเด็กทั่วไป จิตใจบริสุทธิ์แต่ดื้อรั้นเมื่อมุ่งมั่นกับบางสิ่ง'],
      ],
    },
    {
      names: ['Killua'],
      sections: [
        ['ภาพรวม · ABOUT', 'คิรัวร์ โซลดิก ทายาทตระกูลนักฆ่าที่หนีออกมาเป็นเพื่อนสนิทของกอน เขาเฉลียวฉลาด เยือกเย็น และเชี่ยวชาญการต่อสู้ด้วยไฟฟ้า เบื้องหลังความเย็นชาคือหัวใจที่โหยหามิตรภาพ'],
      ],
    },
    {
      names: ['Kurapika'],
      sections: [
        ['ภาพรวม · ABOUT', 'คุราปิก้า ผู้รอดชีวิตคนสุดท้ายของเผ่าคุรุตะที่ถูกฆ่าล้างเผ่าเพื่อชิงดวงตาสีแดง เขาออกตามล่าแก๊งเกนเนมด้วยโซ่เนนและดวงตาสีเพลิง เป็นคนเฉลียวฉลาดแต่แบกความแค้นไว้เต็มอก'],
      ],
    },
  ],

  // ----- Frieren (52991) -----
  52991: [
    {
      names: ['Frieren'],
      sections: [
        ['ภาพรวม · ABOUT', 'ฟรีเรน จอมเวทเอลฟ์อายุยืนกว่าพันปี อดีตสมาชิกกลุ่มวีรบุรุษที่ปราบจอมมาร หลังเพื่อนมนุษย์จากไปตามกาลเวลา เธอออกเดินทางอีกครั้งเพื่อเข้าใจหัวใจของมนุษย์ที่เคยมองข้าม นิสัยเรื่อยเฉื่อยแต่หลงใหลการสะสมเวทมนตร์'],
      ],
    },
    {
      names: ['Fern'],
      sections: [
        ['ภาพรวม · ABOUT', 'แฟร์น ลูกศิษย์สาวของฟรีเรนที่รับเลี้ยงมาจากไฮเตอร์ เธอเป็นจอมเวทฝีมือดีเกินวัย ขยันขันแข็งและคอยดูแลฟรีเรนที่ไม่เป็นโล้เป็นพาย มักแสดงความไม่พอใจด้วยสีหน้าบึ้งตึงน่ารัก'],
      ],
    },
    {
      names: ['Stark'],
      sections: [
        ['ภาพรวม · ABOUT', 'ชตาร์ค นักรบหนุ่มลูกศิษย์ของไอเซน แม้ขี้ขลาดและมักประหม่า แต่เมื่อถึงคราวจำเป็นกลับกล้าหาญและแข็งแกร่งอย่างน่าทึ่ง ร่วมเดินทางกับฟรีเรนและแฟร์นในฐานะแนวหน้า'],
      ],
    },
  ],

  // ----- My Hero Academia (31964) -----
  31964: [
    {
      names: ['Midoriya', 'Izuku'],
      sections: [
        ['ภาพรวม · ABOUT', 'มิโดริยะ อิซึคุ (เดคุ) เด็กหนุ่มที่เกิดมาไร้พลังพิเศษแต่ใฝ่ฝันเป็นฮีโร่ เขาได้รับพลังสืบทอด "วันฟอร์ออล" จากออลไมต์ และเข้าเรียนโรงเรียนฮีโร่ยูเอ เป็นคนวิเคราะห์เก่งและทุ่มเทเกินตัวเพื่อช่วยคนอื่น'],
      ],
    },
    {
      names: ['Bakugou', 'Katsuki'],
      sections: [
        ['ภาพรวม · ABOUT', 'บาคุโก คัตสึกิ เพื่อนสมัยเด็กและคู่แข่งของเดคุ ผู้มีเควิร์ก "ระเบิด" จากเหงื่อในมือ เขาหยิ่งทะนงและปากร้าย แต่มีพรสวรรค์และความมุ่งมั่นจะเป็นฮีโร่อันดับหนึ่งอย่างแท้จริง'],
      ],
    },
    {
      names: ['Todoroki', 'Shouto'],
      sections: [
        ['ภาพรวม · ABOUT', 'โทโดโรกิ โชโตะ นักเรียนอัจฉริยะผู้มีเควิร์กควบคุมทั้งน้ำแข็งและเปลวไฟ เขาแบกปมในอดีตจากพ่อที่เข้มงวด กว่าจะยอมรับและใช้พลังทั้งสองด้านของตัวเองได้อย่างเต็มภาคภูมิ'],
      ],
    },
  ],

  // ----- Bleach (269) -----
  269: [
    {
      names: ['Ichigo'],
      sections: [
        ['ภาพรวม · ABOUT', 'คุโรซากิ อิจิโกะ เด็กหนุ่มที่มองเห็นวิญญาณได้ตั้งแต่เกิด หลังได้รับพลังยมทูตจากรุเคีย เขารับหน้าที่ปกป้องผู้คนจากวิญญาณชั่ว "ฮอลโลว์" ภายนอกดูห้าวแต่จริงๆ อ่อนโยนและยอมเสี่ยงทุกอย่างเพื่อคนที่รัก'],
      ],
    },
    {
      names: ['Rukia'],
      sections: [
        ['ภาพรวม · ABOUT', 'คุจิกิ รุเคีย ยมทูตจากโซลโซไซตี้ผู้มอบพลังให้อิจิโกะ เธอมีบุคลิกสุขุมเคร่งขรึมแต่ไม่ถนัดเรื่องของโลกมนุษย์ ใช้ดาบธาตุน้ำแข็ง "โซเดะ โนะ ชิรายูกิ" ที่งดงามที่สุดในโซลโซไซตี้'],
      ],
    },
  ],
};

/** A hand-written bio for this character, if one exists (series + name match). */
export function bioOverrideFor(char: Character): [string, string][] | undefined {
  const defs = SERIES_BIOS[char.animeId];
  if (!defs) return undefined;
  const words = char.name.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const def = defs.find((d) =>
    d.names.some((q) => {
      const tw = q.toLowerCase().split(/[\s,]+/).filter(Boolean);
      return tw.every((t) => words.some((w) => ovWordMatches(w, t)));
    }),
  );
  return def?.sections;
}

/** English bio key → Thai label, for the few bios written as "Key: value". */
const PARSE_MAP: [RegExp, string][] = [
  [/^(age)$/i, 'อายุ'],
  [/^(gender|sex)$/i, 'เพศ'],
  [/^(height)$/i, 'ส่วนสูง'],
  [/^(weight)$/i, 'น้ำหนัก'],
  [/^(birthday|birthdate|date of birth)$/i, 'วันเกิด'],
  [/^(blood type)$/i, 'กรุ๊ปเลือด'],
  [/^(affiliation|team|organization)$/i, 'สังกัด'],
  [/^(occupation|profession)$/i, 'อาชีพ'],
  [/^(weapon|weapons)$/i, 'อาวุธ'],
  [/^(abilities|powers|ability)$/i, 'พลัง'],
];

/** Pull "Key: value" lines out of a MAL bio. Returns Thai-labelled rows. */
export function parseAboutFields(about: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of about.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z][A-Za-z /]{1,24}):\s*(.+?)\s*$/);
    if (!m) continue;
    const label = PARSE_MAP.find(([re]) => re.test(m[1].trim()))?.[1];
    if (label && m[2].length <= 60 && !out[label]) out[label] = m[2];
  }
  return out;
}

/**
 * Build the right-hand profile rows, merging (highest priority first):
 * curated override → parsed bio fields → always-on Jikan facts.
 */
export function buildProfileRows(
  char: Character,
  animeTitle: string,
  parsed: Record<string, string> = {},
  nicknames: string[] = [],
  affiliationFallback?: string,
): [string, string][] {
  const ov = overrideFor(char) || {};
  const pick = (key: keyof CharOverride, thai: string) => ov[key] ?? parsed[thai];

  const rows: [string, string][] = [];
  const push = (label: string, value?: string) => {
    if (value) rows.push([label, value]);
  };

  push('เพศ', pick('gender', 'เพศ'));
  push('อายุ', pick('age', 'อายุ'));
  push('ส่วนสูง', pick('height', 'ส่วนสูง'));
  push('น้ำหนัก', pick('weight', 'น้ำหนัก'));
  push('วันเกิด', parsed['วันเกิด']);
  push('พลัง', pick('power', 'พลัง'));
  push('อาวุธ', pick('weapon', 'อาวุธ'));
  push('สังกัด', pick('affiliation', 'สังกัด') ?? affiliationFallback);
  push('บทบาท', char.role);
  if (typeof char.favorites === 'number') push('ความนิยม', char.favorites.toLocaleString() + ' ❤');
  if (nicknames.length) push('ฉายา', nicknames.slice(0, 4).join(', '));
  push('จากเรื่อง', animeTitle);
  return rows;
}
