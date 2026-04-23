export default function EntityTable({ title, columns, rows, emptyText = "No data" }) {
  return (
    <section className="card data-card">
      <div className="data-card-head">
        <h3>{title}</h3>
        <span className="pill">{rows.length} rows</span>
      </div>

      {rows.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} scope="col">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id ?? `${title}-${index}`}>
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-table">{emptyText}</p>
      )}
    </section>
  );
}
