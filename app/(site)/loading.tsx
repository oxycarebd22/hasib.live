export default function Loading() {
  return (
    <section className="section">
      <div className="container">
        <div className="grid three">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card post-card" style={{ minHeight: "280px" }}>
              <div
                className="post-cover"
                style={{
                  background: "var(--surface-2)",
                  animation: "pulse 1.5s ease-in-out infinite",
                }}
              />
              <div className="post-card-body">
                <div
                  style={{
                    height: "12px",
                    width: "60%",
                    background: "var(--surface-2)",
                    borderRadius: "4px",
                    marginBottom: "0.5rem",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
                <div
                  style={{
                    height: "20px",
                    width: "80%",
                    background: "var(--surface-2)",
                    borderRadius: "4px",
                    marginBottom: "0.5rem",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
                <div
                  style={{
                    height: "12px",
                    width: "100%",
                    background: "var(--surface-2)",
                    borderRadius: "4px",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
