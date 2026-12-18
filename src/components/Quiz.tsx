import { useMemo } from 'react';
import { playOP } from '../audio';
import { topicUsable } from '../quiz';
import type { Store } from '../store';
import type { Difficulty, QuizMode } from '../types';

const MODES: { key: QuizMode; icon: string; title: string; en: string; desc: string; bg: string; fg: string }[] = [
  { key: 'char', icon: '人', title: 'ทายชื่อตัวละคร', en: 'GUESS THE CHARACTER', desc: 'ดูเงาตัวละครแล้วเลือกชื่อให้ถูก', bg: '#15130e', fg: '#efebe0' },
  { key: 'anime', icon: '絵', title: 'ทายอนิเมะจากภาพ', en: 'GUESS FROM IMAGE', desc: 'ดูคีย์วิชวลแล้วทายว่าเรื่องอะไร', bg: '#d83a2b', fg: '#fff' },
  { key: 'song', icon: '♪', title: 'ทายเพลงเปิด', en: 'GUESS THE OP', desc: 'กดเล่นเพลงเปิด แล้วทายว่าเรื่องใด', bg: 'var(--paper)', fg: 'var(--text)' },
];

const DIFFS: [Difficulty, string][] = [['easy', 'ง่าย'], ['normal', 'ปกติ'], ['hard', 'ยาก']];
const COUNTS = [5, 8, 10, 15, 20];
const LB_BASE = [
  { name: 'KageMaster', pts: 47 }, { name: 'OtakuQueen', pts: 44 }, { name: 'Sora_99', pts: 40 },
  { name: 'NeonR0', pts: 36 }, { name: 'mangaLvr', pts: 30 },
];

function Hub({ s }: { s: Store }) {
  const best = s.stats.best || {};
  const acc = s.stats.totalQ ? Math.round((s.stats.totalScore / s.stats.totalQ) * 100) : 0;
  const bestOverall = Math.max(0, ...Object.values(best));
  const statCards = [
    { k: 'เล่นไปแล้ว', v: s.stats.games || 0 },
    { k: 'ตอบถูกรวม', v: s.stats.totalScore || 0 },
    { k: 'ความแม่นยำ', v: `${acc}%` },
    { k: 'สถิติดีสุด', v: `${bestOverall}%` },
  ];

  const leaderboard = useMemo(() => {
    const you = { name: 'คุณ (YOU)', pts: s.stats.totalScore || 0, you: true };
    return [...LB_BASE.map((p) => ({ ...p, you: false })), you]
      .sort((a, b) => b.pts - a.pts)
      .map((p, i) => ({ ...p, rank: i + 1 }));
  }, [s.stats.totalScore]);

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: 22 }}>
        <div style={{ fontFamily: "'Bangers'", fontSize: 60, color: '#d83a2b', textShadow: '4px 4px 0 #15130e', lineHeight: '.9' }}>ANIME QUIZ</div>
        <p style={{ fontWeight: 600, color: 'var(--text2)', marginTop: 6 }}>ทดสอบความเป็นโอตาคุ — จับเวลาต่อข้อ มีคะแนน เฉลยทันที และไต่กระดานผู้นำ</p>
      </div>

      <div className="rgrid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 18 }}>
        {statCards.map((c) => (
          <div key={c.k} style={{ background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '4px 4px 0 #15130e', padding: 12, textAlign: 'center' }}>
            <div style={{ fontFamily: "'Anton'", fontSize: 28, color: '#d83a2b', lineHeight: 1 }}>{c.v}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#8c8678', marginTop: 3 }}>{c.k}</div>
          </div>
        ))}
      </div>

      <div className="rgrid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 }}>
        <div style={{ background: 'var(--paper)', border: '3px solid #15130e', padding: 13 }}>
          <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 8 }}>ระดับความยาก (เวลา/ข้อ)</div>
          <div style={{ display: 'flex', gap: 7 }}>
            {DIFFS.map(([k, l]) => {
              const on = s.diff === k;
              return (
                <button key={k} onClick={() => s.setDiff(k)}
                  style={{ flex: 1, fontWeight: 700, fontSize: 12, padding: 9, cursor: 'pointer', border: '2px solid #15130e', background: on ? '#d83a2b' : 'var(--paper)', color: on ? '#fff' : 'var(--text)' }}>{l}</button>
              );
            })}
          </div>
        </div>
        <div style={{ background: 'var(--paper)', border: '3px solid #15130e', padding: 13 }}>
          <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 8 }}>จำนวนข้อ</div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {COUNTS.map((n) => {
              const on = s.qcount === n;
              return (
                <button key={n} onClick={() => s.setQcount(n)}
                  style={{ flex: '1 0 16%', fontWeight: 700, fontSize: 12, padding: 9, cursor: 'pointer', border: '2px solid #15130e', background: on ? '#15130e' : 'var(--paper)', color: on ? '#efebe0' : 'var(--text)' }}>{n}</button>
              );
            })}
          </div>
        </div>
      </div>

      {/* topic selector — applies to the character mode */}
      <div style={{ background: 'var(--paper)', border: '3px solid #15130e', padding: 13, marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: 12 }}>หัวข้อตัวละคร (เลือกเฉพาะเรื่อง)</span>
          <span style={{ fontSize: 11, color: '#8c8678', fontWeight: 600 }}>· ใช้กับโหมด “ทายชื่อตัวละคร”</span>
        </div>
        <select value={s.topicAnimeId} onChange={(e) => s.setTopic(Number(e.target.value))}
          style={{ width: '100%', fontFamily: "'IBM Plex Sans Thai'", fontWeight: 700, fontSize: 13, padding: '9px 11px', cursor: 'pointer', border: '2px solid #15130e', background: s.topicAnimeId ? '#d83a2b' : 'var(--paper)', color: s.topicAnimeId ? '#fff' : 'var(--text)' }}>
          <option value={0}>ทุกเรื่อง (ALL)</option>
          {s.anime.filter((a) => topicUsable(s.characters, a.id)).map((a) => (
            <option key={a.id} value={a.id}>{a.en}</option>
          ))}
        </select>
      </div>

      <div className="rgrid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {MODES.map((m) => (
          <div key={m.key} className="hv-quizmode" onClick={() => s.startMode(m.key)}
            style={{ cursor: 'pointer', background: m.bg, border: '4px solid #15130e', boxShadow: '7px 7px 0 #15130e', padding: 20, color: m.fg, position: 'relative', overflow: 'hidden' }}>
            <div style={{ fontFamily: "'Anton'", fontSize: 38, lineHeight: 1 }}>{m.icon}</div>
            <div style={{ fontFamily: "'Anton'", fontSize: 21, marginTop: 8, lineHeight: 1 }}>{m.title}</div>
            <div style={{ fontSize: 11, opacity: 0.85, fontWeight: 600, marginTop: 3 }}>{m.en}</div>
            <p style={{ fontSize: 12, lineHeight: 1.5, marginTop: 9, opacity: 0.9 }}>{m.desc}</p>
            <div style={{ marginTop: 11, fontWeight: 700, fontSize: 12 }}>เริ่ม ▶ · ดีสุด {best[m.key] || 0}%</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--paper)', border: '4px solid #15130e', boxShadow: '7px 7px 0 #15130e' }}>
        <div style={{ background: '#15130e', color: '#efebe0', fontFamily: "'Anton'", fontSize: 18, padding: '9px 16px', letterSpacing: 1 }}>🏆 กระดานผู้นำ · LEADERBOARD</div>
        <div style={{ padding: '6px 14px 14px' }}>
          {leaderboard.map((p) => (
            <div key={p.rank} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 10px', marginTop: 6, background: p.you ? '#d83a2b' : 'transparent', color: p.you ? '#fff' : 'var(--text)', border: '2px solid #15130e' }}>
              <div style={{ fontFamily: "'Anton'", fontSize: 18, width: 26 }}>{p.rank}</div>
              <div style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>{p.name}</div>
              <div style={{ fontFamily: "'Anton'", fontSize: 18 }}>{p.pts} <span style={{ fontSize: 11, opacity: 0.7 }}>pts</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Play({ s }: { s: Store }) {
  const qs = s.questions;
  const cq = qs[s.qi] || qs[0];
  const answered = s.picked !== null;
  const correct = cq.answer;
  const isLast = s.qi === qs.length - 1;
  const timeLow = s.timeLeft <= Math.ceil(s.timeTotal * 0.34);
  const timeColor = timeLow ? '#d83a2b' : '#15130e';

  let feedback = '';
  if (answered) {
    if (s.picked === '__timeout__') feedback = `⏱ หมดเวลา! เฉลย: ${correct}`;
    else feedback = s.picked === correct ? '✓ ถูกต้อง!' : `✕ เฉลย: ${correct}`;
  }
  const feedbackColor = s.picked === correct ? '#1f7a3d' : '#d83a2b';

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <button onClick={s.goQuizHub} style={{ background: 'none', border: '2px solid #15130e', fontWeight: 700, fontSize: 12, padding: '6px 12px', cursor: 'pointer', color: 'var(--text)' }}>✕ ออก</button>
        <div style={{ fontFamily: "'Anton'", fontSize: 15 }}>ข้อ {s.qi + 1} / {qs.length}</div>
        <div style={{ background: '#15130e', color: '#efebe0', fontFamily: "'Anton'", padding: '5px 14px' }}>คะแนน {s.score}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
        <span style={{ fontFamily: "'Anton'", fontSize: 15, color: timeColor }}>⏱ {s.timeLeft}s</span>
        <div style={{ flex: 1, height: 9, background: 'var(--paper)', border: '2px solid #15130e' }}>
          <div style={{ height: '100%', background: timeColor, width: `${Math.round((s.timeLeft / s.timeTotal) * 100)}%`, transition: 'width 1s linear' }} />
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--paper)', border: '2px solid #15130e', marginBottom: 16 }}>
        <div style={{ height: '100%', background: '#15130e', width: `${Math.round((s.qi / qs.length) * 100)}%`, transition: 'width .3s' }} />
      </div>

      <div style={{ background: 'var(--paper)', border: '4px solid #15130e', boxShadow: '8px 8px 0 #15130e', padding: 22, animation: 'pop .3s ease' }}>
        <div style={{ fontFamily: "'Anton'", fontSize: 20, marginBottom: 14 }}>{cq.prompt}</div>
        <div style={{ height: 320, background: cq.bg, border: '3px solid #15130e', position: 'relative', overflow: 'hidden', marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {cq.img && (
            <div style={{ position: 'absolute', inset: 0, background: `center/contain no-repeat url("${cq.img}")` }} />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.2) 1.4px,transparent 1.4px) 0 0/8px 8px' }} />
          {cq.song && (
            <button className="hv-playbtn" onClick={() => playOP(cq.seed)}
              style={{ position: 'relative', background: '#15130e', color: '#fff', border: '3px solid #efebe0', borderRadius: '50%', width: 70, height: 70, fontSize: 26, cursor: 'pointer' }}>▶</button>
          )}
          <div style={{ position: 'absolute', bottom: 7, left: 8, fontFamily: 'monospace', fontSize: 10, color: 'rgba(255,255,255,.65)' }}>{cq.hint}</div>
        </div>

        <div className="rgrid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {cq.opts.map((o, i) => {
            let bg = 'var(--paper)', fg = 'var(--text)', mark = '';
            if (answered) {
              if (o === correct) { bg = '#1f7a3d'; fg = '#fff'; mark = '✓'; }
              else if (o === s.picked) { bg = '#d83a2b'; fg = '#fff'; mark = '✕'; }
              else { bg = 'var(--dot)'; fg = '#9a9484'; }
            }
            return (
              <button key={o} onClick={() => (answered ? null : s.pickAns(o, correct))}
                style={{ textAlign: 'left', fontFamily: "'IBM Plex Sans Thai'", fontWeight: 700, fontSize: 14, padding: '13px 15px', cursor: 'pointer', border: '3px solid #15130e', background: bg, color: fg, display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ fontFamily: "'Anton'", fontSize: 15, opacity: 0.6 }}>{['A', 'B', 'C', 'D'][i]}</span>
                {o} <span style={{ marginLeft: 'auto' }}>{mark}</span>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 42, gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: feedbackColor }}>{feedback}</div>
          {answered && (
            <button className="hv-featbtn" onClick={() => s.nextQuestion(isLast)}
              style={{ background: '#15130e', color: '#efebe0', border: 'none', fontFamily: "'Anton'", fontSize: 16, padding: '11px 22px', cursor: 'pointer' }}>
              {isLast ? 'ดูผลคะแนน' : 'ข้อต่อไป'} →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Done({ s }: { s: Store }) {
  const total = s.questions.length || 1;
  const pct = Math.round((s.score / total) * 100);
  let rank = 'นักดูมือใหม่', msg = 'ลองดูเพิ่มอีกนิด แล้วกลับมาใหม่!';
  if (pct >= 100) { rank = 'โอตาคุระดับเทพ 👑'; msg = 'สมบูรณ์แบบ! ความรู้อนิเมะของคุณคือของจริง'; }
  else if (pct >= 80) { rank = 'แฟนตัวยง'; msg = 'เก่งมาก! เกือบเต็มแล้ว'; }
  else if (pct >= 60) { rank = 'สายดูจริงจัง'; msg = 'ไม่เลวเลย ผ่านสบายๆ'; }
  else if (pct >= 30) { rank = 'สายดูเล่นๆ'; msg = 'ยังมีอนิเมะให้ดูอีกเยอะนะ!'; }

  return (
    <div style={{ maxWidth: 540, margin: '20px auto', textAlign: 'center', background: '#15130e', border: '4px solid #15130e', boxShadow: '10px 10px 0 #d83a2b', padding: 34 }}>
      <div style={{ fontFamily: "'Bangers'", color: '#d83a2b', fontSize: 30, letterSpacing: 2 }}>RESULT</div>
      <div style={{ fontFamily: "'Anton'", color: '#efebe0', fontSize: 80, lineHeight: 1 }}>{s.score}<span style={{ fontSize: 34, color: '#8c8678' }}>/{s.questions.length}</span></div>
      <div style={{ fontFamily: "'Zen Kaku Gothic New'", color: '#fff', fontWeight: 900, fontSize: 24, margin: '6px 0' }}>{rank}</div>
      <p style={{ color: '#cfc9ba', fontSize: 14, marginBottom: 22 }}>{msg}</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={s.restartQuiz} style={{ background: '#d83a2b', color: '#fff', border: 'none', fontFamily: "'Anton'", fontSize: 16, padding: '12px 22px', cursor: 'pointer' }}>เล่นอีกครั้ง ↺</button>
        <button onClick={s.goQuizHub} style={{ background: '#efece2', color: '#15130e', border: 'none', fontFamily: "'Anton'", fontSize: 16, padding: '12px 22px', cursor: 'pointer' }}>เลือกโหมดอื่น</button>
      </div>
    </div>
  );
}

export default function Quiz({ s }: { s: Store }) {
  return (
    <div className="slidein">
      {s.quiz === 'hub' && <Hub s={s} />}
      {s.quiz === 'play' && s.questions.length > 0 && <Play s={s} />}
      {s.quiz === 'done' && <Done s={s} />}
    </div>
  );
}
