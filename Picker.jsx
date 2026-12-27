import React, { useState, useEffect, useRef } from "react";
import { moneyError } from "./presentation.mjs";
import { fields } from "./validation.mjs";
import { amountWords } from "./amountWords.mjs";
const sectors = [
  "AgriTech",
  "AI & machine learning",
  "Clean energy",
  "Climate",
  "Consumer goods",
  "E-commerce",
  "Education",
  "FinTech",
  "Food & beverage",
  "HealthTech",
  "Logistics",
  "Manufacturing",
  "Mobility",
  "Real estate",
  "SaaS",
  "Textiles",
];
const amounts = [1, 2, 5, 10, 15, 20, 25, 50, 75, 100, 200, 500, 1000].map(
  (lakhs) => String(lakhs * 100000),
);
const percentages = [
  1, 2, 2.5, 3, 4, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50,
].map(String);

export function Picker({
  value = "",
  change,
  existing = [],
  name = "sector",
  label = "Sector",

  prompt = "Select or type",
  inputMode,
}) {
  const [open, show] = useState(false);
  const [index, highlight] = useState(-1);
  const [filtering, filter] = useState(false);
  const input = useRef(null);
  const presets =
    name === "amount" ? amounts : name === "equity" ? percentages : null;
  const numeric = !!presets;
  const format = (v) =>
    name === "amount" ? "₹" + Number(v).toLocaleString("en-IN") : v + "%";
  const [touched, touch] = useState(false);
  const valid = numeric ? !moneyError(name, value) : !!value.trim();
  const error =
    valid || (!touched && !value)
      ? ""
      : !value.trim()
        ? "Enter " + name + "."
        : moneyError(name, value);
  useEffect(() => {
    input.current.setCustomValidity(error);
  }, [error]);
  const names = numeric
    ? presets
    : [
        ...new Map(
          [...existing, ...sectors].map((n) => [n.toLowerCase(), n]),
        ).values(),
      ].sort((a, b) => a.localeCompare(b));
  const query = value.trim().toLowerCase();
  const exact = names.find((n) => n.toLowerCase() === query);
  const matches = names.filter(
    (n) => !filtering || n.toLowerCase().includes(query),
  );
  const options =
    numeric && query && valid
      ? [value.trim(), ...matches.filter((item) => item !== value.trim())]
      : query && valid && !exact
        ? [...matches, value.trim()]
        : matches;
  function close() {
    show(false);
    highlight(-1);
    filter(false);
  }
  function pick(name) {
    change(numeric && name && valid ? String(Number(name)) : name);
    close();
  }
  function keys(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
    if (e.key === "Enter" && open) {
      e.preventDefault();
      pick(options[index] ?? exact ?? value.trim());
      return;
    }
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      show(true);
      if (!options.length) return;
      highlight(
        e.key === "ArrowDown"
          ? (index + 1) % options.length
          : index <= 0
            ? options.length - 1
            : index - 1,
      );
    }
  }
  useEffect(() => {
    if (open && index >= 0)
      document
        .getElementById(name + "-" + index)
        ?.scrollIntoView({ block: "nearest" });
  }, [index, open]);
  return (
    <div className={"picker choice " + name + (open ? " active" : "")}>
      <label htmlFor={name}>{label}</label>
      <div className="pickerEntry">
        <input
          id={name}
          inputMode={inputMode}
          aria-invalid={!!error}
          ref={input}
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={open && options.length ? name + "Options" : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            open && index >= 0 ? name + "-" + index : undefined
          }
          autoComplete="off"
          placeholder={prompt}
          name={name}
          required
          maxLength={numeric ? 24 : fields.sector[1]}
          value={numeric && !open && valid && value ? format(value) : value}
          onFocus={() => show(true)}
          onClick={() => show(true)}
          onBlur={() => {
            touch(true);
            pick(exact ?? value.trim());
          }}
          onInvalid={() => touch(true)}
          aria-describedby={error ? name + "-error" : undefined}
          onKeyDown={keys}
          onChange={(e) => {
            const raw = e.target.value;
            change(
              name === "amount"
                ? raw.replace(/^₹/, "").replaceAll(",", "").trim()
                : name === "equity"
                  ? raw.replace(/%$/, "").trim()
                  : raw,
            );
            show(true);
            filter(true);
            highlight(-1);
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={"Show " + name + " options"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (open) close();
            else {
              input.current.focus();
              show(true);
            }
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M3 6l5 5 5-5"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </button>
      </div>
      {error && (
        <span className="fieldError" id={name + "-error"} aria-live="polite">
          {error}
        </span>
      )}
      {open && options.length > 0 && (
        <div
          id={name + "Options"}
          role="listbox"
          className="pickerOptions"
          aria-label={label}
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.map((item, i) => (
            <div
              role="option"
              id={name + "-" + i}
              key={item}
              aria-selected={index === i}
              onClick={() => pick(item)}
            >
              {numeric
                ? (!names.includes(item) ? "＋ Use " : "") + format(item)
                : i >= matches.length
                  ? "＋ Add “" + item + "”"
                  : item}
              {name === "amount" && (
                <span className="amountWords">{amountWords(item)}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
