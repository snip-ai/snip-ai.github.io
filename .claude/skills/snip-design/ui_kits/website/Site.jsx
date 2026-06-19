/* snip website — shell: header nav + footer + page routing */

function Header({ page, onNav }) {
  const { Button } = window.SnipDesignSystem_f68b89;
  const link = (label, key) => (
    <button onClick={() => onNav(key)} style={{
      background: "none", border: "none", cursor: "pointer", padding: "6px 2px",
      fontFamily: "var(--font-mono)", fontSize: 14,
      color: page === key ? "var(--text-strong)" : "var(--text-muted)",
      fontWeight: page === key ? 600 : 400,
      borderBottom: page === key ? "2px solid var(--red-500)" : "2px solid transparent",
    }}>{label}</button>
  );
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 10, background: "rgba(251,252,253,0.85)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--border-subtle)" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 32px", height: 64, display: "flex", alignItems: "center", gap: 28 }}>
        <button onClick={() => onNav("home")} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <img src="../../assets/logo.svg" alt="snip" style={{ width: 30, height: 30, imageRendering: "pixelated" }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, letterSpacing: "-0.03em", color: "var(--text-strong)" }}>snip<span style={{ color: "var(--red-500)" }}>_</span></span>
        </button>
        <nav style={{ display: "flex", gap: 22, marginLeft: 12 }}>
          {link("Home", "home")}
          {link("Docs", "docs")}
        </nav>
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>Apache-2.0</span>
        <Button variant="secondary" size="sm" iconLeft={<span style={{ fontFamily: "var(--font-mono)" }}>⎇</span>} href="https://github.com/snip-ai/snip">GitHub</Button>
      </div>
    </header>
  );
}

function Footer() {
  const cols = [
    ["Docs", ["Installation", "Slash-commands", "Surfaces", "Configuration"]],
    ["Project", ["GitHub", "Releases", "Changelog", "License (Apache-2.0)"]],
    ["Community", ["Discussions", "Contributing", "Security", "Code of conduct"]],
  ];
  return (
    <footer style={{ background: "var(--ink-900)", color: "var(--text-on-dark)", marginTop: 8 }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "56px 32px 40px", display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 32 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <img src="../../assets/logo.svg" alt="snip" style={{ width: 32, height: 32, imageRendering: "pixelated" }} />
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, color: "var(--mist-50)" }}>snip<span style={{ color: "var(--red-400)" }}>_</span></span>
          </div>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: 13, lineHeight: 1.6, color: "var(--slate-300)", maxWidth: 280, margin: 0 }}>unified token/context optimizer<br />for Claude Code · zero markdown injected.</p>
        </div>
        {cols.map(([title, items]) => (
          <div key={title}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--slate-400)", marginBottom: 14 }}>{title}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {items.map((i) => <a key={i} href="#" style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--slate-300)", textDecoration: "none" }}>{i}</a>)}
            </div>
          </div>
        ))}
      </div>
      <div style={{ borderTop: "1px solid var(--ink-700)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "18px 32px", display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--slate-400)" }}>
          <span>Apache-2.0 © 2026 snip-ai</span>
          <span>Built in Rust · for Claude Code</span>
        </div>
      </div>
    </footer>
  );
}

function Site() {
  const [page, setPage] = React.useState("home");
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--surface-page)" }}>
      <Header page={page} onNav={setPage} />
      <div style={{ flex: 1 }}>
        {page === "home" ? <Landing /> : <Docs />}
      </div>
      <Footer />
    </div>
  );
}

Object.assign(window, { Site });
