import { Picker } from "./Picker.jsx";
import { moneyError, valuation, identity } from "./presentation.mjs";
import { amountWords } from "./amountWords.mjs";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Plus,
  X,
  LogOut,
  ChartPie,
  Landmark,
  Sprout,
  TrendingUp,
  CircleCheck,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { types, fields } from "./validation.mjs";

async function api(path, data) {
  const r = await fetch("/api/" + path, {
    signal: AbortSignal.timeout(12000),
    ...(data && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("The API is unavailable. Please try again later.");
  const json = await r.json();
  if (!r.ok) throw Error(json.error);
  return json;
}
function Network() {
  const points = Array.from({ length: 85 }, (_, i) => [
    (i * 317) % 1400,
    (i * i * 71) % 790,
  ]);
  return (
    <svg
      className="network"
      viewBox="0 0 1400 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {points.map(([x, y], i) => (
        <g key={i} style={{ "--delay": -(i % 13) * 0.53 + "s" }}>
          {points
            .slice(i + 1)
            .map(
              ([a, b], j) =>
                Math.hypot(x - a, y - b) < 158 && (
                  <line
                    key={j}
                    x1={x}
                    y1={y}
                    x2={a}
                    y2={b}
                    stroke="currentColor"
                    opacity=".17"
                  />
                ),
            )}
          <circle
            cx={x}
            cy={y}
            r={(i % 3) + 1.4}
            fill={["#40bdff", "#a48aff", "#46d8ce"][i % 3]}
          />
        </g>
      ))}
    </svg>
  );
}
function Login({ enter }) {
  const [show, toggle] = useState(false);
  return (
    <main className="login">
      <section>
        <small>
          <i /> Founder marketplace
        </small>
        <h1>
          Big ideas meet
          <br />
          <span>the right capital.</span>
        </h1>
        <p>
          Discover startups seeking funding or share your own ask with
          investors.
        </p>
        <nav>
          {[ChartPie, Landmark, Sprout].map((Icon, i) => (
            <small key={i}>
              <Icon />
              {types[i]}
            </small>
          ))}
        </nav>
      </section>
      <div className="glass panel">
        <h2>Welcome back</h2>
        <p>Sign in to explore the deal feed.</p>
        <Submit
          action={async (d) => {
            await api("login", d);
            enter();
          }}
          title="Sign in"
        >
          <label>
            Email address
            <div className="input">
              <Mail />
              <input
                required
                type="email"
                autoComplete="username"
                name="email"
                defaultValue="demo@ventureflow.test"
              />
            </div>
          </label>
          <label>
            Password
            <div className="input">
              <Lock />
              <input
                required
                type={show ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                defaultValue="Explore24!"
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => toggle(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
        </Submit>
        <footer>Demo account · Credentials prefilled</footer>
      </div>
    </main>
  );
}
function Submit({ action, title, children, onBusy, preview }) {
  const [busy, set] = useState(false),
    [error, warn] = useState("");
  async function send(e) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    set(true);
    onBusy?.(true);
    warn("");
    try {
      await action(data);
    } catch (err) {
      warn(
        err.name === "Error"
          ? err.message
          : onBusy
            ? "Connection interrupted. Refresh the feed before reposting to avoid a duplicate."
            : "Couldn’t connect. Check your connection and try signing in again.",
      );
    } finally {
      set(false);
      onBusy?.(false);
    }
  }
  return (
    <form onSubmit={send} aria-busy={busy}>
      <fieldset disabled={busy}>{children}</fieldset>
      {preview}
      {error && <div role="alert">{error}</div>}
      <button className="primary" disabled={busy}>
        {busy ? "Please wait…" : title}
        <ArrowRight />
      </button>
    </form>
  );
}

function Post({ done, initialType, existing }) {
  const [draft, update] = useState({});
  const [expanded, expand] = useState(false);
  const [equity, offer] = useState("");
  const [saving, setSaving] = useState(false);
  const [amount, setAmount] = useState("");
  const [pitch, setPitch] = useState("");
  const examples = {
    company: "HelioGrid",
    founder: "Aarav Mehta",

    pitch: "What do you build and who is it for?",
  };
  const [type, set] = useState(initialType);
  const validAmount = !moneyError("amount", amount);
  const postMoney = valuation(type, amount, equity);
  const [seen, mark] = useState({});
  const check = (e) => {
    const n = e.currentTarget.name;
    mark((old) => ({ ...old, [n]: true }));
  };
  const missing = (k) => seen[k] && !(k === "pitch" ? pitch : draft[k])?.trim();
  const preview = {
    company: draft.company?.trim() || "Your company",
    founder: draft.founder?.trim() || "Founder",
    sector: draft.sector?.trim() || "Sector",
    pitch: pitch.trim() || "Your one-line pitch will appear here.",
    type,
    amount: validAmount ? +amount : null,
    equity:
      type === "Equity"
        ? !moneyError("equity", equity)
          ? +equity
          : "—"
        : null,
  };
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        if (saving) e.preventDefault();
      }}
      onClose={() => done()}
      aria-label="Post an Ask"
    >
      <div className="row">
        <h2>Post an Ask</h2>
        <button
          disabled={saving}
          aria-label="Close"
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
      </div>
      <Submit
        title="Publish ask"
        preview={
          <aside className={expanded ? "preview expanded" : "preview"}>
            <button
              type="button"
              className="previewToggle"
              aria-expanded={expanded}
              aria-controls="investor-card"
              onClick={() => expand(!expanded)}
            >
              <Eye />
              {expanded ? "Hide preview" : "Preview as investor"}
            </button>
            <div id="investor-card">
              <div className="previewTitle">
                <i />
                Live preview
              </div>
              <Card d={preview} />
              <p>
                Only you can see this draft. Publishing adds it to the public
                feed.
              </p>
            </div>
          </aside>
        }
        onBusy={setSaving}
        action={async (data) =>
          done(
            await api("deals", {
              ...data,
              amount: +amount,
              ...(type === "Equity" && { equity: +equity }),
            }),
          )
        }
      >
        {Object.entries(fields).map(([key, [label, max]]) =>
          key === "sector" ? (
            <Picker
              key={key}
              existing={existing}
              value={draft.sector}
              change={(sector) => update({ ...draft, sector })}
            />
          ) : (
            <label key={key} className={key}>
              {label}
              {key === "pitch" ? (
                <>
                  <span className="counter" aria-hidden="true">
                    {pitch.length}/{max}
                  </span>
                  <textarea
                    onInput={(e) =>
                      e.target.setCustomValidity(
                        e.target.value.trim() ? "" : "Enter your pitch.",
                      )
                    }
                    aria-label="One-line pitch"
                    rows={2}
                    name={key}
                    onBlur={check}
                    onInvalid={check}
                    aria-invalid={!!missing(key)}
                    aria-describedby={missing(key) ? key + "-error" : undefined}
                    required
                    maxLength={max}
                    placeholder={examples[key]}
                    value={pitch}
                    onChange={(e) =>
                      setPitch(e.target.value.replace(/[\r\n]+/g, " "))
                    }
                  />
                </>
              ) : (
                <input
                  required
                  pattern=".*\S.*"
                  onChange={(e) => update({ ...draft, [key]: e.target.value })}
                  name={key}
                  onBlur={check}
                  onInvalid={check}
                  aria-invalid={!!missing(key)}
                  aria-describedby={missing(key) ? key + "-error" : undefined}
                  maxLength={max}
                  placeholder={examples[key]}
                />
              )}
              {missing(key) && (
                <span className="fieldError" id={key + "-error"}>
                  Enter {label.toLowerCase()}.
                </span>
              )}
            </label>
          ),
        )}
        <label>
          Funding type
          <select
            name="type"
            value={type}
            onChange={(e) => set(e.target.value)}
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <div className="row">
          <Picker
            label="Amount (₹)"
            name="amount"
            value={amount}
            change={setAmount}
            prompt="Select amount"

            inputMode="numeric"
          />
          {type === "Equity" && (
            <Picker
              label="Equity offered (%)"
              name="equity"
              value={equity}
              change={offer}
              prompt="Select %"

              inputMode="decimal"
            />
          )}
        </div>
        <div className="hint" aria-live="polite">
          {validAmount
            ? amountWords(amount) + " rupees"
            : amount
              ? null
              : "Enter ₹1,000 to ₹1,00,00,00,000 in whole rupees."}
        </div>
        {postMoney !== null && (
          <div className="valuation" role="status">
            <div
              className="stake"
              style={{ "--stake": Number(equity) + "%" }}
              aria-hidden="true"
            >
              <TrendingUp />
            </div>
            <div>
              Implied post-money valuation
              <strong>₹{postMoney.toLocaleString("en-IN")}</strong>
              <span>
                ₹{Number(amount).toLocaleString("en-IN")} ÷ {Number(equity)}%
                ownership · rounded to ₹1
              </span>
            </div>
          </div>
        )}
      </Submit>
    </dialog>
  );
}
function Card({ d, fresh }) {
  const { initials, hue } = identity(d.company);
  return (
    <article className={"glass" + (fresh ? " fresh" : "")}>
      <div className="row">
        <b className="avatar" aria-hidden="true" style={{ "--h": hue }}>
          {initials}
        </b>
        <small className={d.type}>{d.type}</small>
      </div>
      <h3>{d.company}</h3>
      <div>
        {d.founder} · {d.sector}
      </div>
      <p>{d.pitch}</p>
      <div className="row metrics">
        <div>
          Seeking
          <strong>
            {d.amount == null ? "—" : "₹" + d.amount.toLocaleString("en-IN")}
          </strong>
        </div>
        {d.equity && (
          <div>
            Equity offered
            <strong>{d.equity === "—" ? "—" : d.equity + "%"}</strong>
          </div>
        )}
      </div>
    </article>
  );
}
function Feed() {
  const [published, notify] = useState("");
  const trigger = useRef(null);
  useEffect(() => {
    if (!published) return;
    const timer = setTimeout(() => notify(""), 4500);
    return () => clearTimeout(timer);
  }, [published]);
  const [data, set] = useState(null),
    [filter, choose] = useState("All"),
    [open, post] = useState(false);
  function load() {
    set(null);
    api("deals")
      .then(set)
      .catch(() => set(false));
  }
  useEffect(load, []);
  const visible =
    data && data.filter((d) => filter === "All" || d.type === filter);
  return (
    <main className="feed">
      <div className="row">
        <h1>
          Deal <span>feed</span>
        </h1>
        <button
          ref={trigger}
          className="primary"
          disabled={!data}
          onClick={() => {
            notify("");
            post(true);
          }}
        >
          <Plus />
          Post an Ask
        </button>
      </div>
      <nav aria-label="Filter by funding type">
        {["All", ...types].map((t) => (
          <button key={t} aria-pressed={t === filter} onClick={() => choose(t)}>
            {t}
          </button>
        ))}
        {visible && (
          <div className="count" role="status">
            {visible.length} {visible.length === 1 ? "ask" : "asks"} · Newest
            first
          </div>
        )}
      </nav>
      {published && (
        <div className="notice" role="status">
          <CircleCheck />
          Published your ask for {published.company}
        </div>
      )}
      {data === null ? (
        <div className="grid" role="status" aria-label="Loading deals">
          {[1, 2, 3].map((n) => (
            <div className="glass skeleton" key={n} />
          ))}
        </div>
      ) : data === false ? (
        <button onClick={load}>Couldn’t load deals. Retry</button>
      ) : visible.length ? (
        <div className="grid">
          {visible.map((d) => (
            <Card fresh={published?.id === d.id} d={d} key={d.id} />
          ))}
        </div>
      ) : (
        "No asks in this category yet."
      )}
      {open && (
        <Post
          existing={data.map((d) => d.sector)}
          initialType={filter === "All" ? "Equity" : filter}
          done={(d) => {
            post(false);
            requestAnimationFrame(() =>
              trigger.current?.focus({ preventScroll: true }),
            );
            if (d) {
              notify(d);
              if (filter !== d.type) choose("All");
              set([d, ...data]);
              window.scrollTo(0, 0);
            }
          }}
        />
      )}
    </main>
  );
}
function App() {
  const [light, theme] = useState(localStorage.theme === "light"),
    [inside, login] = useState(localStorage.demo === "yes");
  function change(v) {
    localStorage.demo = v ? "yes" : "no";
    login(v);
  }
  return (
    <div className={light ? "app light" : "app"}>
      <Network />
      <header>
        <div className="brand">
          <svg viewBox="0 0 40 36" fill="currentColor">
            <path d="M0 3h10l10 18L30 3h10L23 34h-6Z" />
            <path fill="#a795ff" d="M14 3h12l-6 11Z" />
          </svg>
          Venture<span>Flow</span>
        </div>
        <button
          className="round"
          title={light ? "Dark mode" : "Light mode"}
          aria-label={light ? "Dark mode" : "Light mode"}
          onClick={() => {
            localStorage.theme = light ? "dark" : "light";
            theme(!light);
          }}
        >
          {light ? <Moon /> : <Sun />}
        </button>
        {inside && (
          <button
            className="round"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => change(false)}
          >
            <LogOut />
          </button>
        )}
      </header>
      {inside ? <Feed /> : <Login enter={() => change(true)} />}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
