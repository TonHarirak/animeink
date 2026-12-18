import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save } from './persist';
import { buildQuestions, DIFF_SECS } from './quiz';
import { playOP } from './audio';
import type {
  Anime, Character, Difficulty, MyList, Page, Question, QuizMode, QuizView, Stats, Theme, WatchStatus,
} from './types';

const TIMEOUT = '__timeout__';

export type CharView = 'browse' | 'series' | 'detail';

export interface Store {
  anime: Anime[];
  characters: Character[];
  seasonal: Anime[];

  page: Page;
  selId: number;
  charId: number;
  charView: CharView;
  /** series chosen on the character browse page (0 = none selected yet) */
  charAnimeId: number;
  query: string;
  quiz: QuizView;
  qi: number;
  score: number;
  picked: string | null;
  filter: string;
  sort: string;
  diff: Difficulty;
  qcount: number;
  topicAnimeId: number;
  timeLeft: number;
  timeTotal: number;
  theme: Theme;
  mylist: MyList;
  stats: Stats;
  questions: Question[];

  go: (p: Page) => void;
  setQuery: (q: string) => void;
  toggleTheme: () => void;
  setFilter: (f: string) => void;
  setSort: (s: string) => void;
  setDiff: (d: Difficulty) => void;
  setQcount: (n: number) => void;
  setTopic: (id: number) => void;
  openAnime: (id: number) => void;
  openChar: (id: number) => void;
  openCharBrowse: () => void;
  selectCharAnime: (id: number) => void;
  setStatus: (id: number, s: WatchStatus) => void;
  setRating: (id: number, r: number) => void;
  removeFromList: (id: number) => void;
  startMode: (mode: QuizMode) => void;
  pickAns: (opt: string, correct: string) => void;
  nextQuestion: (isLast: boolean) => void;
  goQuizHub: () => void;
  restartQuiz: () => void;
}

export function useStore(anime: Anime[], characters: Character[], seasonal: Anime[]): Store {
  const [page, setPage] = useState<Page>('home');
  const [selId, setSelId] = useState(() => anime[0]?.id ?? 0);
  const [charId, setCharId] = useState(() => characters[0]?.id ?? 0);
  const [charView, setCharView] = useState<CharView>('browse');
  const [charAnimeId, setCharAnimeId] = useState(0);
  const [query, setQuery] = useState('');
  const [quiz, setQuiz] = useState<QuizView>('hub');
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('rank');
  const [diff, setDiff] = useState<Difficulty>('normal');
  const [qcount, setQcount] = useState(5);
  const [topicAnimeId, setTopic] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeTotal, setTimeTotal] = useState(12);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [theme, setTheme] = useState<Theme>(() => load<Theme>('animeink_theme', 'light'));
  const [mylist, setMylist] = useState<MyList>(() => load<MyList>('animeink_mylist', {}));
  const [stats, setStats] = useState<Stats>(() =>
    load<Stats>('animeink_stats', { games: 0, totalScore: 0, totalQ: 0, best: {} }),
  );

  const timerRef = useRef<number | null>(null);
  const modeRef = useRef<QuizMode>('char');
  const diffRef = useRef(diff);
  diffRef.current = diff;
  // keep the latest data/options reachable from stable callbacks
  const dataRef = useRef({ anime, characters, qcount, topicAnimeId });
  dataRef.current = { anime, characters, qcount, topicAnimeId };

  const buildSet = useCallback((mode: QuizMode) => {
    const { anime: a, characters: c, qcount: n, topicAnimeId: t } = dataRef.current;
    return buildQuestions({ anime: a, characters: c, mode, count: n, topicAnimeId: t });
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    const secs = DIFF_SECS[diffRef.current] ?? 12;
    setTimeLeft(secs);
    setTimeTotal(secs);
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopTimer();
          setPicked((p) => (p === null ? TIMEOUT : p));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [stopTimer]);

  useEffect(() => stopTimer, [stopTimer]);

  const go = useCallback((p: Page) => {
    stopTimer();
    setPage(p);
    setQuery('');
    window.scrollTo(0, 0);
  }, [stopTimer]);

  const openAnime = useCallback((id: number) => {
    stopTimer();
    setSelId(id);
    setPage('detail');
    setQuery('');
    window.scrollTo(0, 0);
  }, [stopTimer]);

  const openChar = useCallback((id: number) => {
    stopTimer();
    setCharId(id);
    setCharView('detail');
    setPage('char');
    setQuery('');
    window.scrollTo(0, 0);
  }, [stopTimer]);

  const openCharBrowse = useCallback(() => {
    stopTimer();
    setCharView('browse');
    setPage('char');
    setQuery('');
    window.scrollTo(0, 0);
  }, [stopTimer]);

  const selectCharAnime = useCallback((id: number) => {
    setCharAnimeId(id);
    setCharView('series');
    setPage('char');
    window.scrollTo(0, 0);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === 'dark' ? 'light' : 'dark';
      save('animeink_theme', next);
      return next;
    });
  }, []);

  const setStatus = useCallback((id: number, st: WatchStatus) => {
    setMylist((ml) => {
      const cur = ml[id] || {};
      const next = { ...ml, [id]: { ...cur, status: cur.status === st ? null : st } };
      save('animeink_mylist', next);
      return next;
    });
  }, []);

  const setRating = useCallback((id: number, r: number) => {
    setMylist((ml) => {
      const cur = ml[id] || {};
      const next = { ...ml, [id]: { ...cur, rating: cur.rating === r ? 0 : r } };
      save('animeink_mylist', next);
      return next;
    });
  }, []);

  const removeFromList = useCallback((id: number) => {
    setMylist((ml) => {
      const next = { ...ml };
      delete next[id];
      save('animeink_mylist', next);
      return next;
    });
  }, []);

  const saveStats = useCallback((mode: QuizMode, sc: number, total: number) => {
    setStats((prev) => {
      const next: Stats = {
        games: (prev.games || 0) + 1,
        totalScore: (prev.totalScore || 0) + sc,
        totalQ: (prev.totalQ || 0) + total,
        best: { ...(prev.best || {}) },
      };
      const pct = Math.round((sc / total) * 100);
      next.best[mode] = Math.max(next.best[mode] || 0, pct);
      save('animeink_stats', next);
      return next;
    });
  }, []);

  const startMode = useCallback((mode: QuizMode) => {
    modeRef.current = mode;
    const qs = buildSet(mode);
    setQuestions(qs);
    setQuiz('play');
    setQi(0);
    setScore(0);
    setPicked(null);
    window.scrollTo(0, 0);
    startTimer();
    if (mode === 'song') setTimeout(() => playOP(qs[0].seed), 300);
  }, [buildSet, startTimer]);

  const pickAns = useCallback((opt: string, correct: string) => {
    stopTimer();
    setPicked(opt);
    setScore((s) => (opt === correct ? s + 1 : s));
  }, [stopTimer]);

  const nextQuestion = useCallback((isLast: boolean) => {
    if (isLast) {
      stopTimer();
      setScore((finalScore) => {
        saveStats(modeRef.current, finalScore, questions.length);
        return finalScore;
      });
      setQuiz('done');
      window.scrollTo(0, 0);
      return;
    }
    setPicked(null);
    setQi((prev) => {
      const nextIdx = prev + 1;
      const q = questions[nextIdx];
      if (q && q.song) setTimeout(() => playOP(q.seed), 300);
      return nextIdx;
    });
    startTimer();
  }, [questions, saveStats, startTimer, stopTimer]);

  const goQuizHub = useCallback(() => {
    stopTimer();
    setQuiz('hub');
    window.scrollTo(0, 0);
  }, [stopTimer]);

  const restartQuiz = useCallback(() => {
    const qs = buildSet(modeRef.current);
    setQuestions(qs);
    setQuiz('play');
    setQi(0);
    setScore(0);
    setPicked(null);
    window.scrollTo(0, 0);
    startTimer();
    if (modeRef.current === 'song') setTimeout(() => playOP(qs[0].seed), 300);
  }, [buildSet, startTimer]);

  return {
    anime, characters, seasonal,
    page, selId, charId, charView, charAnimeId, query, quiz, qi, score, picked, filter, sort, diff, qcount, topicAnimeId,
    timeLeft, timeTotal, theme, mylist, stats, questions,
    go, setQuery, toggleTheme, setFilter, setSort, setDiff, setQcount, setTopic,
    openAnime, openChar, openCharBrowse, selectCharAnime, setStatus, setRating, removeFromList,
    startMode, pickAns, nextQuestion, goQuizHub, restartQuiz,
  };
}
