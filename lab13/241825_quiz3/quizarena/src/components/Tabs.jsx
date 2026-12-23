export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button key={t} className={t === active ? "tab active" : "tab"} onClick={() => onChange(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}
