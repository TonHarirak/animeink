import { animeTitle, tone } from './data';
import type { Anime, Character, Difficulty, Question, QuizMode } from './types';

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

export const DIFF_SECS: Record<Difficulty, number> = { easy: 20, normal: 12, hard: 7 };

export interface BuildOpts {
  anime: Anime[];
  characters: Character[];
  mode: QuizMode;
  count: number;
  /** restrict character questions to one series (0 = ทุกเรื่อง) */
  topicAnimeId?: number;
}

/** A topic is only meaningful for the character mode and needs ≥4 of that series' characters. */
export function topicUsable(characters: Character[], topicAnimeId: number): boolean {
  return characters.filter((c) => c.animeId === topicAnimeId).length >= 4;
}

export function buildQuestions({ anime, characters, mode, count, topicAnimeId = 0 }: BuildOpts): Question[] {
  const qs: Question[] = [];

  if (mode === 'char') {
    const inTopic = topicAnimeId && topicUsable(characters, topicAnimeId)
      ? characters.filter((c) => c.animeId === topicAnimeId)
      : characters;
    const wrongPool = inTopic.length >= 4 ? inTopic : characters; // fall back to global names if a series is thin
    let pool: Character[] = [];
    while (qs.length < count) {
      if (pool.length === 0) pool = shuffle(inTopic);
      const item = pool.pop()!;
      const wrong = shuffle(wrongPool.filter((c) => c.id !== item.id)).slice(0, 3).map((c) => c.name);
      qs.push({
        prompt: 'ตัวละครในภาพเบลอนี้คือใคร?', bg: tone(item.h), img: item.image, sil: true, song: false,
        hint: '[ เดาจากภาพเบลอ ]', opts: shuffle([item.name, ...wrong]), answer: item.name,
      });
    }
    return qs;
  }

  // anime + song modes draw from the whole catalog
  let pool: Anime[] = [];
  while (qs.length < count) {
    if (pool.length === 0) pool = shuffle(anime);
    const item = pool.pop()!;
    if (mode === 'anime') {
      const title = animeTitle(item);
      const wrong = shuffle(anime.filter((a) => a.id !== item.id)).slice(0, 3).map((a) => animeTitle(a));
      qs.push({
        prompt: 'คีย์วิชวลนี้มาจากอนิเมะเรื่องใด?', bg: tone(item.h), img: item.image, sil: false, song: false,
        hint: '[ KEY VISUAL ]', opts: shuffle([title, ...wrong]), answer: title,
      });
    } else {
      const wrong = shuffle(anime.filter((a) => a.id !== item.id)).slice(0, 3).map((a) => 'OP: ' + a.en);
      qs.push({
        prompt: 'กดเล่นเพลง แล้วทายว่าเป็นเพลงเปิดของเรื่องใด?', bg: tone(item.h), img: item.image, sil: true, song: true,
        seed: item.id, hint: '[ ♪ OPENING THEME ]', opts: shuffle(['OP: ' + item.en, ...wrong]), answer: 'OP: ' + item.en,
      });
    }
  }
  return qs;
}
