export default function Loading() {
  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <div
            style={{
              height: "12px",
              width: "80px",
              background: "var(--surface-2)",
              borderRadius: "4px",
              marginBottom: "0.5rem",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <div
            style={{
              height: "32px",
              width: "200px",
              background: "var(--surface-2)",
              borderRadius: "4px",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
        </div>
      </div>
      <div className="grid four">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="card stat-card"
            style={{ minHeight: "80px", animation: "pulse 1.5s ease-in-out infinite" }}
          />
        ))}
      </div>
    </div>
  );
}
