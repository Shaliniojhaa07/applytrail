import { STATUSES } from '../api.js';

export default function StatsBar({ stats, active, onSelect }) {
  return (
    <nav className="stats" aria-label="Filter by status">
      <button className={!active ? 'stat on' : 'stat'} onClick={() => onSelect('')}>
        <strong>{stats?.total ?? 0}</strong> All
      </button>
      {STATUSES.map((s) => (
        <button
          key={s}
          className={`stat s-${s.toLowerCase()} ${active === s ? 'on' : ''}`}
          onClick={() => onSelect(active === s ? '' : s)}
        >
          <strong>{stats?.byStatus?.[s] ?? 0}</strong> {s}
        </button>
      ))}
    </nav>
  );
}
