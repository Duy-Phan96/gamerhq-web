"use client";

export default function GlobalError({ reset }: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#0b0d12",
          color: "#f5f7fb",
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <main
          role="alert"
          style={{
            width: "min(620px, 100%)",
            padding: 24,
            border: "1px solid #252d3d",
            borderRadius: 16,
            background: "#121722",
          }}
        >
          <p style={{ color: "#9aa4b5", textTransform: "uppercase" }}>
            GamerHQ Web
          </p>
          <h1>Something went wrong</h1>
          <p style={{ color: "#9aa4b5", lineHeight: 1.6 }}>
            This page could not be loaded. If you just changed something, reload
            and check whether it arrived.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              border: "1px solid #7c5cff",
              borderRadius: 10,
              padding: "10px 14px",
              background: "#7c5cff",
              color: "#f5f7fb",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
