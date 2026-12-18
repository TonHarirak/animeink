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
  // ----- ตัวอย่าง: ลบคอมเมนต์ออกแล้วแก้ได้เลย -----
  // 1604: [
  //   {
  //     names: ['Tsunayoshi'],
  //     sections: [
  //       ['ภาพรวม · ABOUT', 'ซาวาดะ ซึนะโยชิ เด็กหนุ่มผู้ถูกเลือกให้เป็นหัวหน้าวองโกล่ารุ่นที่ 10 …'],
  //       ['ความสามารถ', 'ใช้เปลวแห่งท้องฟ้า (Sky Flame) ในโหมด Hyper Dying Will …'],
  //     ],
  //   },
  // ],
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
