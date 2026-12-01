import { useState } from "react";

// columns: [{ key, label, render?(row) }]
export default function DataTable({ columns, rows, pageSize = 10 }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const slice = rows.slice(safePage * pageSize, safePage * pageSize + pageSize);

  return (
    <div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {slice.length === 0 && (
              <tr><td colSpan={columns.length} className="muted center">No data</td></tr>
            )}
            {slice.map((row, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : String(row[c.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <span className="muted">{rows.length} rows</span>
        <div>
          <button className="btn btn-ghost" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>Prev</button>
          <span className="pager-info">{safePage + 1} / {pages}</span>
          <button className="btn btn-ghost" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
