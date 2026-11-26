'use client';
export default function DataTable({ columns, rows, empty = 'Nothing here yet.' }) {
  if (!rows.length) return <p className="muted">{empty}</p>;
  return (<div className="tablewrap"><table>
    <thead><tr>{columns.map(c => <th key={c.id || c.label}>{c.label}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={r._id || i}>{columns.map(c => <td key={c.id || c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>)}</tbody>
  </table></div>);
}
