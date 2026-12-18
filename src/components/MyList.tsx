import { coverBg } from '../data';
import type { Store } from '../store';
import type { WatchStatus } from '../types';

const GROUPS: [WatchStatus, string, string][] = [
  ['want', 'อยากดู', '#2a6fdb'],
  ['watching', 'กำลังดู', '#d9892b'],
  ['done', 'ดูจบ', '#1f7a3d'],
];

export default function MyList({ s }: { s: Store }) {
  const byId = (id: number) => s.anime.find((a) => a.id === id);
  const entries = Object.keys(s.mylist).filter((id) => s.mylist[id] && s.mylist[id].status);
  const empty = entries.length === 0;

  const ratingStars = (r: number | undefined) =>
    r ? '★'.repeat(r) + '☆'.repeat(5 - r) : 'ยังไม่ให้คะแนน';

  return (
    <div className="slidein">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <h2 style={{ fontFamily: "'Anton'", fontSize: 30 }}>ลิสต์ของฉัน <span style={{ color: '#d83a2b' }}>MY LIST</span></h2>
        <div className="rhide" style={{ flex: 1, height: 4, background: 'repeating-linear-gradient(90deg,#15130e 0 9px,transparent 9px 14px)' }} />
      </div>

      {empty && (
        <div style={{ background: 'var(--paper)', border: '3px dashed #15130e', padding: 46, textAlign: 'center' }}>
          <div style={{ fontFamily: "'Bangers'", fontSize: 30, color: '#8c8678' }}>ยังว่างอยู่เลย</div>
          <p style={{ color: 'var(--text2)', fontSize: 14, margin: '8px 0 16px' }}>เข้าไปที่หน้ารายละเอียดอนิเมะ แล้วกด "อยากดู / กำลังดู / ดูจบ" เพื่อเพิ่มลงลิสต์</p>
          <button onClick={() => s.go('browse')}
            style={{ background: '#15130e', color: '#efebe0', border: 'none', fontFamily: "'Anton'", fontSize: 15, padding: '11px 20px', cursor: 'pointer' }}>ไปดูคลังอนิเมะ →</button>
        </div>
      )}

      {GROUPS.map(([key, label, color]) => {
        const items = entries.filter((id) => s.mylist[id].status === key);
        if (items.length === 0) return null;
        return (
          <div key={key} style={{ marginBottom: 24 }}>
            <div style={{ display: 'inline-block', background: color, color: '#fff', fontFamily: "'Anton'", fontSize: 16, padding: '5px 14px', marginBottom: 12 }}>{label} · {items.length}</div>
            <div className="rgrid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
              {items.map((id) => {
                const a = byId(parseInt(id, 10));
                if (!a) return null;
                const e = s.mylist[id];
                return (
                  <div key={id} style={{ background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '4px 4px 0 #15130e' }}>
                    <div onClick={() => s.openAnime(a.id)} style={{ cursor: 'pointer', position: 'relative', height: 150, background: coverBg(a), overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.22) 1px,transparent 1px) 0 0/6px 6px' }} />
                      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent,rgba(0,0,0,.7))', padding: '16px 8px 6px', color: '#fff', fontWeight: 700, fontSize: 13 }}>{a.en}</div>
                    </div>
                    <div style={{ padding: '8px 9px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, color: '#d83a2b', fontWeight: 700 }}>{ratingStars(e.rating)}</span>
                      <button className="hv-remove" onClick={() => s.removeFromList(a.id)}
                        style={{ background: 'none', border: '1px solid #8c8678', color: '#8c8678', fontSize: 10, padding: '2px 7px', cursor: 'pointer' }}>ลบ</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
