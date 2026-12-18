import { coverBg } from '../data';
import type { Store } from '../store';
import type { WatchStatus } from '../types';

const STATUS_META: Record<WatchStatus, [string, string]> = {
  want: ['อยากดู', '#2a6fdb'],
  watching: ['กำลังดู', '#d9892b'],
  done: ['ดูจบ', '#1f7a3d'],
};

export default function Detail({ s }: { s: Store }) {
  const sel = s.anime.find((a) => a.id === s.selId) ?? s.anime[0];
  const myE = s.mylist[sel.id] || {};
  const rating = myE.rating || 0;

  const stats: [string, string][] = [
    ['ประเภท', sel.type], ['จำนวนตอน', `${sel.eps} ตอน`], ['สถานะ', sel.status],
    ['สตูดิโอ', sel.studio], ['ปีฉาย', String(sel.year)], ['อันดับ', `#${sel.rank}`],
  ];
  const statusBtns: [WatchStatus, string][] = [['want', 'อยากดู'], ['watching', 'กำลังดู'], ['done', 'ดูจบ']];
  const detailChars = s.characters.filter((c) => c.animeId === sel.id).slice(0, 9);

  return (
    <div className="slidein">
      <button className="hv-outline" onClick={() => s.go('browse')}
        style={{ background: 'none', border: '2px solid #15130e', fontWeight: 700, fontSize: 12, padding: '6px 12px', cursor: 'pointer', marginBottom: 16, color: 'var(--text)' }}>← กลับ</button>

      <div className="rgrid-detail" style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24 }}>
        <div>
          <div style={{ height: 360, background: coverBg(sel), border: '4px solid #15130e', boxShadow: '7px 7px 0 #d83a2b', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.22) 1.3px,transparent 1.3px) 0 0/7px 7px' }} />
            <div style={{ position: 'absolute', bottom: 8, left: 8, fontFamily: 'monospace', fontSize: 9, color: 'rgba(255,255,255,.6)' }}>[ KEY VISUAL ]</div>
          </div>

          {/* watchlist */}
          <div style={{ background: 'var(--paper)', border: '3px solid #15130e', marginTop: 14, padding: 13 }}>
            <div style={{ fontFamily: "'Anton'", fontSize: 14, marginBottom: 9 }}>ลิสต์ของฉัน <span style={{ color: '#d83a2b' }}>MY LIST</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {statusBtns.map(([k, label]) => {
                const on = myE.status === k;
                return (
                  <button key={k} onClick={() => s.setStatus(sel.id, k)}
                    style={{ textAlign: 'left', fontSize: 13, fontWeight: 700, padding: '9px 11px', cursor: 'pointer', border: '2px solid #15130e', background: on ? STATUS_META[k][1] : 'var(--paper)', color: on ? '#fff' : 'var(--text)', display: 'flex', justifyContent: 'space-between' }}>
                    {label}<span>{on ? '✓' : ''}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 11, borderTop: '1px dashed #cdc7b7', paddingTop: 9 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#8c8678', marginBottom: 5 }}>ให้คะแนนของฉัน</div>
              <div style={{ display: 'flex', gap: 3 }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} onClick={() => s.setRating(sel.id, i)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 24, lineHeight: 1, color: i <= rating ? '#d83a2b' : '#bbb4a3', padding: 0 }}>
                    {i <= rating ? '★' : '☆'}
                  </button>
                ))}
                <span style={{ marginLeft: 8, fontWeight: 700, fontSize: 13, alignSelf: 'center' }}>{rating ? `${rating}/5` : 'ยังไม่ให้คะแนน'}</span>
              </div>
            </div>
          </div>

          <div style={{ background: '#15130e', color: '#efebe0', border: '4px solid #15130e', marginTop: 14, padding: 14 }}>
            {stats.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #322c22', fontSize: 13 }}>
                <span style={{ color: '#8c8678', fontWeight: 600 }}>{k}</span><span style={{ fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontFamily: "'Zen Kaku Gothic New'", fontWeight: 900, color: '#d83a2b', fontSize: 17 }}>{sel.jp}</div>
          <h1 className="rh1" style={{ fontFamily: "'Anton'", fontSize: 46, lineHeight: '.95', letterSpacing: '.5px' }}>{sel.en}</h1>
          <div style={{ display: 'flex', gap: 10, margin: '12px 0', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ background: '#d83a2b', color: '#fff', fontFamily: "'Anton'", fontSize: 22, padding: '5px 14px' }}>★ {sel.score}</div>
            <div style={{ fontSize: 12 }}><b>อันดับ #{sel.rank}</b> · {sel.members} สมาชิก</div>
            {sel.genres.map((g) => (
              <span key={g} style={{ border: '2px solid #15130e', fontSize: 11, fontWeight: 700, padding: '3px 9px', color: 'var(--text)' }}>{g}</span>
            ))}
          </div>
          <div style={{ background: 'var(--paper)', border: '3px solid #15130e', padding: 16, marginBottom: 18 }}>
            <div style={{ fontFamily: "'Anton'", fontSize: 13, color: '#d83a2b', letterSpacing: 1, marginBottom: 6 }}>เรื่องย่อ</div>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--text2)' }}>{sel.synopsis}</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <h2 style={{ fontFamily: "'Anton'", fontSize: 22 }}>ตัวละคร <span style={{ color: '#d83a2b' }}>CHARACTERS</span></h2>
            <div className="rhide" style={{ flex: 1, height: 3, background: 'repeating-linear-gradient(90deg,#15130e 0 8px,transparent 8px 12px)' }} />
          </div>
          <div className="rgrid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {detailChars.map((c) => (
              <div key={c.id} className="hv-row" onClick={() => s.openChar(c.id)}
                style={{ cursor: 'pointer', background: 'var(--paper)', border: '2px solid #15130e', display: 'flex', gap: 9, padding: 8 }}>
                <div style={{ width: 46, height: 60, flex: 'none', background: coverBg(c), border: '2px solid #15130e' }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.15 }}>{c.name}</div>
                  <div style={{ fontSize: 10, color: '#8c8678' }}>{c.jp}</div>
                  <div style={{ fontSize: 10, color: '#d83a2b', fontWeight: 700, marginTop: 3 }}>{c.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
