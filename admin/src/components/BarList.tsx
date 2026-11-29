type Item = { name: string; count: number; detail?: string };

/** A ranked list: every value is printed, and the thin bar shows its share of the largest. */
export function BarList({ items, empty = "Nothing yet in this period." }: { items: Item[]; empty?: string }) {
  if (!items.length) return <p className="empty">{empty}</p>;
  const max = Math.max(...items.map((i) => i.count), 1);
  return (
    <ol className="bars">
      {items.map((item) => (
        <li key={item.name}>
          <div className="bar-label">
            <span className="name">{item.name}</span>
            <span className="count">{item.count.toLocaleString("en-IN")}</span>
          </div>
          <div className="bar-track" aria-hidden>
            <div className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }} />
          </div>
          {item.detail && <span className="bar-detail">{item.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
