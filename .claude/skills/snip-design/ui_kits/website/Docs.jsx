/* snip website — Docs page (sidebar + wiki-style content) */

const DOCS_NAV = [
  { group: "Getting started", items: ["Installation", "Slash-commands"] },
  { group: "Surfaces", items: ["Read", "Bash", "Grep & Glob"] },
  { group: "Reference", items: ["Configuration", "Architecture"] },
];

function DocsSidebar({ active, onPick }) {
  return (
    <aside style={{ width: 240, flex: "none", borderRight: "1px solid var(--border-subtle)", padding: "40px 24px 40px 0" }}>
      {DOCS_NAV.map((sec) => (
        <div key={sec.group} style={{ marginBottom: 26 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-faint)", marginBottom: 10 }}>{sec.group}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {sec.items.map((item) => {
              const on = item === active;
              return (
                <button key={item} onClick={() => onPick(item)} style={{
                  textAlign: "left", padding: "7px 12px", border: "none", cursor: "pointer",
                  borderRadius: "var(--radius-sm)", fontFamily: "var(--font-body)", fontSize: 14.5,
                  fontWeight: on ? 600 : 400,
                  background: on ? "var(--red-50)" : "transparent",
                  color: on ? "var(--red-600)" : "var(--text-body)",
                  borderLeft: on ? "2px solid var(--red-500)" : "2px solid transparent",
                }}>{item}</button>
              );
            })}
          </div>
        </div>
      ))}
    </aside>
  );
}

function H2({ children }) {
  return <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 30, letterSpacing: "-0.02em", color: "var(--text-strong)", margin: "0 0 14px" }}>{children}</h2>;
}
function H3({ children }) {
  return <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 20, color: "var(--text-strong)", margin: "34px 0 12px" }}>{children}</h3>;
}
function P({ children }) {
  return <p style={{ fontFamily: "var(--font-body)", fontSize: 16, lineHeight: 1.65, color: "var(--text-body)", margin: "0 0 16px", maxWidth: 660 }}>{children}</p>;
}
function Code({ children }) {
  return <code style={{ fontFamily: "var(--font-mono)", fontSize: "0.9em", background: "var(--surface-sunken)", color: "var(--red-600)", padding: "2px 6px", borderRadius: "var(--radius-xs)", border: "1px solid var(--border-subtle)" }}>{children}</code>;
}

function DocInstallation() {
  const { Terminal, Callout, Badge } = window.SnipDesignSystem_f68b89;
  const cyan = { color: "var(--term-cyan)" };
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <Badge variant="accent">Getting started</Badge>
        <Badge variant="neutral">~1 min</Badge>
      </div>
      <H2>Installation</H2>
      <P>snip is distributed <strong>only</strong> as a Claude Code plugin — install and updates both flow through the plugin. Run these two commands inside Claude Code:</P>
      <div style={{ maxWidth: 560, marginBottom: 18 }}>
        <Terminal title="Claude Code" lights={false} padding={16}>
<span style={cyan}>/plugin</span>{` marketplace add snip-ai/snip
`}<span style={cyan}>/plugin</span>{` install snip@snip`}
        </Terminal>
      </div>
      <P>On first run the plugin downloads the prebuilt binary for your platform from the matching GitHub release, verifies its checksum, and installs it under your OS data dir. Hooks then run it by absolute path.</P>
      <Callout variant="tip" title="No installer, no settings.json edits">There is no separate installer, and snip <strong>never patches your <Code>settings.json</Code></strong>. To remove it, uninstall the plugin.</Callout>
      <H3>Platforms</H3>
      <P>macOS (arm64 / x64), Linux (x64), Windows (x64). Hooks run through bash; on Windows that means Git Bash. With no POSIX shell or supported binary, hooks degrade to pass-through.</P>
    </div>
  );
}

function DocSlashCommands() {
  const { Badge, Callout } = window.SnipDesignSystem_f68b89;
  const rows = [
    ["/snip-gain", "Token-savings analytics — NET (input saved − induced cost)"],
    ["/snip-status", "Version, master switch, per-optimizer state"],
    ["/snip-config", "Get / set / list / reset configuration (dotted paths)"],
    ["/snip-enable", "Turn the master switch on"],
    ["/snip-disable", "Turn the master switch off"],
    ["/snip-update", "Reconcile the binary with the installed plugin version"],
  ];
  return (
    <div>
      <H2>Slash-commands</H2>
      <P>snip surfaces its meta-commands as Claude Code slash-commands. Type them in the prompt.</P>
      <div style={{ border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", overflow: "hidden", maxWidth: 660 }}>
        {rows.map(([cmd, desc], i) => (
          <div key={cmd} style={{ display: "flex", gap: 16, alignItems: "center", padding: "13px 16px", background: i % 2 ? "var(--surface-sunken)" : "var(--white)", borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
            <code style={{ fontFamily: "var(--font-mono)", fontSize: 13.5, color: "var(--red-600)", flex: "none", width: 130 }}>{cmd}</code>
            <span style={{ fontFamily: "var(--font-body)", fontSize: 14.5, color: "var(--text-body)" }}>{desc}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 18 }}>
        <Callout variant="note">Every snip hook <strong>exits 0 no matter what</strong> — if optimization can't run, you get the original output unchanged.</Callout>
      </div>
    </div>
  );
}

function DocRead() {
  const { Terminal, Callout, Badge } = window.SnipDesignSystem_f68b89;
  const dim = { color: "var(--slate-400)" };
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <Badge variant="accent">Surface</Badge>
        <Badge variant="dark">29 languages</Badge>
        <Badge variant="success" dot>Edit-safe</Badge>
      </div>
      <H2>Read</H2>
      <P>The flagship optimizer. snip strips comments from source files via tree-sitter, keeping code lines <strong>byte-identical</strong> so the model's Edits still apply. Three modes trade compaction against fidelity:</P>
      <div style={{ maxWidth: 660, marginBottom: 18 }}>
        <Terminal title="claude — /snip-config" lights={false}>
{`optimizers.read.mode = `}<span style={{ color: "var(--term-cyan)" }}>soft</span>{`

`}<span style={dim}>{`soft    comments only — byte-identical, safest
medium  + collapse code (origin-map view)
high    + maximal collapse  · up to ~46%`}</span>
        </Terminal>
      </div>
      <P>Whatever the mode, <Code>edit-fix</Code> and the live <Code>snip resolve</Code> map a compacted <Code>old_string</Code> back to real bytes — AST-anchored fuzzy match (LCS 0.85 + length-ratio 0.80) for soft, the origin map for medium / high.</P>
      <Callout variant="warning"><Code>write-guard</Code> asks before a Write would reproduce the stripped view. Identical re-reads dedupe to a session notice, cleared at <Code>PreCompact</Code>.</Callout>
    </div>
  );
}

function DocConfiguration() {
  const { Terminal, Callout, Badge } = window.SnipDesignSystem_f68b89;
  const dim = { color: "var(--slate-400)" };
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <Badge variant="accent">Reference</Badge>
        <Badge variant="dark">no regex · no scripting</Badge>
      </div>
      <H2>Configuration</H2>
      <P>Optimizers are <strong>declarative data</strong> (an <Code>OptimizerSpec</Code> with a closed transform vocabulary) — overridable without recompiling. Config resolves in three layers:</P>
      <div style={{ maxWidth: 660, marginBottom: 18 }}>
        <Terminal title="config layers" lights={false}>
{`built-in   `}<span style={dim}>shipped specs</span>{`
   ↓
user       `}<span style={dim}>~/… data dir · config set</span>{`
   ↓
project    `}<span style={dim}>.snip/config.json · opt-in, trust-gated</span>
        </Terminal>
      </div>
      <P>Set values by dotted path with <Code>/snip-config</Code>. The repo-local project layer is off by default and trust-gated by <Code>name</Code>.</P>
      <Callout variant="note">No markers in-band, no regex or scripting in specs, and a no-inflation guard: snip never emits a view larger than the original.</Callout>
    </div>
  );
}

function DocGeneric({ title }) {
  const { Callout } = window.SnipDesignSystem_f68b89;
  return (
    <div>
      <H2>{title}</H2>
      <P>This section mirrors the project docs in <strong>snip-ai/snip</strong>. The full prose for <strong>{title}</strong> lives upstream (<code>docs/</code> + <code>.claude/rules/</code>) — this UI kit recreates the docs shell and representative pages, not the entire manual.</P>
      <Callout variant="note">See <code>docs/ARCHITECTURE.md</code> and <code>docs/competitive.md</code> in the repo for the complete {title} reference.</Callout>
    </div>
  );
}

function Docs() {
  const [active, setActive] = React.useState("Installation");
  let content;
  if (active === "Installation") content = <DocInstallation />;
  else if (active === "Slash-commands") content = <DocSlashCommands />;
  else if (active === "Read") content = <DocRead />;
  else if (active === "Configuration") content = <DocConfiguration />;
  else content = <DocGeneric title={active} />;

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 32px", display: "flex", gap: 48 }}>
      <DocsSidebar active={active} onPick={setActive} />
      <main style={{ flex: 1, padding: "40px 0 80px", minWidth: 0 }}>{content}</main>
    </div>
  );
}

Object.assign(window, { Docs });
