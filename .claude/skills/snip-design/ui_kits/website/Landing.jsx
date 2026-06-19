/* snip website — Landing page (hero, before/after compaction, NET stats, surfaces) */

function Hero() {
  const { Button, Badge, Terminal } = window.SnipDesignSystem_f68b89;
  const green = { color: "var(--term-green)" };
  const dim = { color: "var(--slate-300)" };
  const cyan = { color: "var(--term-cyan)" };
  return (
    <section style={{ display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 56, alignItems: "center", padding: "72px 0 60px" }}>
      <div>
        <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
          <Badge variant="accent">v0.3.0</Badge>
          <Badge variant="neutral">Apache-2.0</Badge>
          <Badge variant="dark">Claude Code plugin</Badge>
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 58, lineHeight: 1.05, letterSpacing: "-0.025em", color: "var(--text-strong)", margin: 0 }}>
          Reclaim your<br /><span style={{ color: "var(--red-500)" }}>context window</span>.
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 19, lineHeight: 1.55, color: "var(--text-body)", margin: "22px 0 26px", maxWidth: 500 }}>
          snip is a unified token optimizer for Claude Code — one native binary that compacts <strong style={{ color: "var(--text-strong)", fontWeight: 600 }}>Read, Bash, Grep &amp; Glob</strong> output through hooks, with <strong style={{ color: "var(--text-strong)", fontWeight: 600 }}>zero markdown injected</strong> into the model's context.
        </p>
        <div style={{ maxWidth: 460, marginBottom: 22 }}>
          <Terminal title="Claude Code" lights={false} padding={16}>
<span style={cyan}>/plugin</span>{` marketplace add snip-ai/snip
`}<span style={cyan}>/plugin</span>{` install snip@snip`}
          </Terminal>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Button variant="primary" size="lg" href="#docs">Get started</Button>
          <Button variant="outline" size="lg" href="#docs">Read the docs</Button>
        </div>
      </div>

      <Terminal title="claude — /snip-gain">
{`snip — gain `}<span style={dim}>(NET)</span>{`
═══════════════════════════════════

`}<span style={dim}>{`Surface  Reads  Gross   Net     Reduction
───────  ─────  ──────  ──────  ─────────`}</span>{`
Read     214    61.2K   `}<span style={green}>54.8K</span>{`   ~38%
Grep     38     12.4K   `}<span style={green}>12.4K</span>{`   ~78%
Bash     52     9.1K    `}<span style={green}>8.3K</span>{`    ~44%

`}<span style={green}>{`███████████████░░░░░`}</span>{`  NET 75.5K saved

`}<span style={dim}>{`# net = input saved − induced re-reads
# directionally honest, not billing-exact`}</span>
      </Terminal>
    </section>
  );
}

function BeforeAfter() {
  const { Terminal, Badge } = window.SnipDesignSystem_f68b89;
  const red = { color: "var(--red-300)" };
  const green = { color: "var(--term-green)" };
  const dim = { color: "var(--slate-400)" };
  const kw = { color: "var(--term-cyan)" };
  return (
    <section style={{ padding: "8px 0 60px" }}>
      <SectionHead eyebrow="How it works" title="Same signal. A fraction of the tokens." />
      <p style={{ fontFamily: "var(--font-body)", fontSize: 17, lineHeight: 1.6, color: "var(--text-body)", maxWidth: 620, margin: "16px 0 0" }}>
        On <strong>Read</strong>, snip strips comments via tree-sitter but keeps code <strong>byte-identical</strong> — so the model reads less, and your Edits still apply. On <strong>Grep</strong>, it rewrites repetitive output structurally.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 30 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>Read · dispatcher.rs — before</span>
            <Badge variant="dark">1496 tok</Badge>
          </div>
          <Terminal title="read · raw" lights={false}>
<span style={red}>{`// Build the registry once per run — one
// Optimizer per active surface. Deps point
// inward to domain; lookup stays O(1).`}</span>{`
`}<span style={kw}>pub fn</span>{` build(s: Surface) -> Registry {
    `}<span style={kw}>let</span>{` specs = builtin::specs_for(s);
    Registry::from_specs(specs)
}`}
          </Terminal>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>Read · soft mode — after</span>
            <Badge variant="solid">~46% off · Edit-safe</Badge>
          </div>
          <Terminal title="read · snip" lights={false}>
<span style={kw}>pub fn</span>{` build(s: Surface) -> Registry {
    `}<span style={kw}>let</span>{` specs = builtin::specs_for(s);
    Registry::from_specs(specs)
}

`}<span style={dim}>{`# comments stripped, code byte-identical
# edit-fix maps your old_string back to
# real bytes — Edits apply unchanged`}</span>
          </Terminal>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const { StatCard } = window.SnipDesignSystem_f68b89;
  return (
    <section style={{ padding: "0 0 60px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        <StatCard value="29" label="Languages — Read" bar={1} footnote="tree-sitter · Edit-safe" />
        <StatCard value="<15ms" label="Hot-path budget" footnote="no SQLite/tiktoken on path" />
        <StatCard value="~80%" label="Grep / find reduction" bar={0.8} footnote="structural rewrite" />
        <StatCard value="NET" label="Savings accounting" accent footnote="input saved − induced cost" />
      </div>
    </section>
  );
}

function Surfaces() {
  const { Badge } = window.SnipDesignSystem_f68b89;
  const rows = [
    ["Read", "PostToolUse", "read", "AST comment-strip across 29 languages. soft = byte-identical; medium / high collapse code. Edit-safe."],
    ["Bash", "PreToolUse", "command", "Segments POSIX lines, rewrites via sentinels, injects structured flags. base · git · per-language catalog."],
    ["Grep", "PostToolUse", "search", "Groups matches by file & directory, dedupes, then truncates — declarative, no regex."],
    ["Glob", "PostToolUse", "search", "Collapses the filenames path array, grouped by directory via the auto group key."],
  ];
  return (
    <section style={{ padding: "0 0 72px" }}>
      <SectionHead eyebrow="One framework, every surface" title="Four token-heavy surfaces. One optimizer." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 30 }}>
        {rows.map(([surface, hook, opt, desc]) => (
          <div key={surface} style={{ padding: "22px 24px", background: "var(--surface-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-xs)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 21, color: "var(--text-strong)", letterSpacing: "-0.01em" }}>{surface}</span>
              <Badge variant="neutral" size="sm">{hook}</Badge>
              <Badge variant="accent" size="sm">{opt}</Badge>
            </div>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 15, lineHeight: 1.55, color: "var(--text-body)", margin: 0 }}>{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title }) {
  return (
    <div>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--red-500)", marginBottom: 10 }}>{eyebrow}</div>
      <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 34, letterSpacing: "-0.02em", color: "var(--text-strong)", margin: 0 }}>{title}</h2>
    </div>
  );
}

function Landing() {
  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 32px" }}>
      <Hero />
      <BeforeAfter />
      <Stats />
      <Surfaces />
    </div>
  );
}

Object.assign(window, { Landing, SectionHead });
