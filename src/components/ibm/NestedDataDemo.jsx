import { useRef, useState } from "react";
import "./NestedDataDemo.css";

// Fictional data shared by both selectors, including their initial selection.
const fields = {
  Document: {
    id: null,
    type: null,
    Supplier: {
      name: null,
      taxId: null,
      Address: { Street: null, City: null, Province: null, PostalCode: null },
      Contact: { name: null, email: null, phone: null },
    },
    Invoice: { number: null, date: null, currency: null, subtotal: null, tax: null, total: null },
  },
  Customer: {
    id: null,
    name: null,
    email: null,
    Address: { street: null, city: null, province: null, postalCode: null },
  },
  Insurance: {
    Applicant: { name: null, dateOfBirth: null, occupation: null },
    Policy: { number: null, type: null, startDate: null, endDate: null, premium: null, deductible: null },
    Coverage: { type: null, limit: null, currency: null },
    Claim: { number: null, date: null, amount: null, status: null },
  },
};
const initialPath = ["Document", "Supplier", "Address", "City"];
const pathText = path => path.join(" / ");
function leafPaths(node, parent = []) {
  return Object.entries(node).flatMap(([name, children]) => {
    const path = [...parent, name];
    return children === null ? [path] : leafPaths(children, path);
  });
}
const allPaths = leafPaths(fields);
const searchText = text => text.toLowerCase().replace(/[\/›>]+/g, " ").trim().split(/\s+/).filter(Boolean);

// Reuse the Lucide Check/X paths and rounded strokes from the results prototype.
function SelectorIcon({ name, up = false }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === "check" ? <path d="M20 6 9 17l-5-5" />
      : name === "clear" ? <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>
      : name === "back" ? <><path d="m12 19-7-7 7-7" /><path d="M5 12h14" /></>
      : name === "next" ? <path d="m9 18 6-6-6-6" />
      : <path d={up ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />}
  </svg>;
}

function PathSelector({ progressive }) {
  const id = progressive ? "after-path" : "before-path";
  const [committed, setCommitted] = useState(initialPath);
  const [preview, setPreview] = useState(initialPath);
  const [parents, setParents] = useState([]);
  const [query, setQuery] = useState("");
  const [searchPointerFocus, setSearchPointerFocus] = useState(false);
  const [open, setOpen] = useState(true);
  const toggleRef = useRef(null);
  const terms = searchText(query);
  const searching = terms.length > 0;
  const matches = allPaths.filter(path => terms.every(term => searchText(pathText(path)).join(" ").includes(term)));
  const current = parents.reduce((node, name) => node[name], fields);
  const rows = !progressive || searching
    ? matches.map(path => ({ path, branch: false, label: pathText(path) }))
    : Object.entries(current).map(([name, children]) => ({ path: [...parents, name], branch: children !== null, label: name }));

  function openDropdown() {
    if (!open) {
      setPreview(committed);
      setParents([]);
      setQuery("");
      setOpen(true);
    }
  }

  function choose({ path, branch }) {
    if (branch) {
      setParents(path);
      setPreview(path);
    } else {
      setCommitted(path);
      setPreview(path);
      setParents(path.slice(0, -1));
      setQuery("");
      setOpen(false);
      toggleRef.current?.focus({ preventScroll: true });
    }
  }

  function back() {
    if (searching) {
      setQuery("");
    } else {
      const path = parents.slice(0, -1);
      setParents(path);
      setPreview(path);
    }
  }

  return (
    <section className="nested-selector" aria-label={`${progressive ? "After" : "Before"} path selector`}
      onKeyDown={event => {
        if (event.key === "Escape") {
          setOpen(false);
          toggleRef.current?.focus({ preventScroll: true });
        }
      }}>
      <div className="nested-prototype-label">
        <span className={progressive ? "after" : "before"}>{progressive ? "After" : "Before"}</span>
        <span aria-hidden="true">·</span>
        <h4>{progressive ? "Progressive Drill-down" : "Flat Paths"}</h4>
      </div>
      <span className="nested-path-label" id={`${id}-label`}>Path</span>
      <div className="nested-input-row">
        <button ref={toggleRef} id={id} type="button" className="nested-trigger"
          aria-labelledby={`${id}-label ${id}-value`} aria-expanded={open} aria-controls={`${id}-dropdown`}
          onClick={() => open ? setOpen(false) : openDropdown()}>
          <span id={`${id}-value`} className={committed.length ? undefined : "nested-placeholder"}>{committed.length ? pathText(committed) : "Select a field"}</span>
          <SelectorIcon up={open} />
        </button>
        {progressive && <button type="button" className="nested-clear" aria-label="Clear selected path"
          onClick={() => { setCommitted([]); setPreview([]); setParents([]); setQuery(""); setOpen(true); }}><SelectorIcon name="clear" /></button>}
      </div>
        <div className="nested-dropdown" id={`${id}-dropdown`} hidden={!open}>
          {progressive && <>
            <div className="nested-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
              <input type="search" aria-label="Search After fields" placeholder="Search fields…"
                data-pointer-focus={searchPointerFocus || undefined}
                onPointerDown={() => setSearchPointerFocus(true)} onBlur={() => setSearchPointerFocus(false)}
                value={query} onChange={event => setQuery(event.target.value)} />
            </div>
            <div className="nested-selected-path" aria-live="polite">
              <span>Selected Path</span>
              <output aria-label="Selected Path">{preview.length ? preview.join(" › ") : "All fields"}</output>
            </div>
            <div className="nested-back-row">
              <button type="button" onClick={back} disabled={!parents.length && !searching}><SelectorIcon name="back" />Back</button>
              <span>{searching ? "Search results" : parents.at(-1) || "All fields"}</span>
            </div>
          </>}
          <div className="nested-options" key={`${parents.join("/")}:${query}`} role="group" aria-label={progressive ? "After fields" : "Before fields"}>
            {rows.length ? rows.map(row => {
              const selected = pathText(row.path) === pathText(committed);
              return <button type="button" className={`nested-option${selected ? " is-selected" : ""}`}
                key={pathText(row.path)} aria-pressed={row.branch ? undefined : selected} onClick={() => choose(row)}>
                <span>{row.label}</span>
                <span className="nested-option-indicator">{row.branch ? <SelectorIcon name="next" /> : selected ? <SelectorIcon name="check" /> : null}</span>
              </button>;
            }) : <p className="nested-empty" role="status">No fields found.</p>}
          </div>
        </div>
    </section>
  );
}

export default function NestedDataDemo() {
  return (
    <>
      <section className="nested-problem" aria-label="Nested data: The Problem">
        <p className="nested-problem-label">The Problem</p>
        <p className="nested-problem-statement">The original selector listed nested fields as flat paths, making it <span>harder to find the right field and know what was selected.</span></p>
        <div className="nested-problem-columns">
          <div><span>01</span><h4>Hard to Follow</h4><p>Slash-separated paths made it difficult to see which fields belonged together.</p></div>
          <div><span>02</span><h4>Hard to Find</h4><p>Users had to scroll through a long list to find a specific field.</p></div>
          <div><span>03</span><h4>Unclear Selection</h4><p>The selected field was difficult to track while exploring other options.</p></div>
        </div>
      </section>
      <p>
        The new selector replaces flat paths with progressive navigation, revealing nested fields one level at a time while keeping the selected field visible as users explore.
      </p>
      <figure className="nested-interactive" aria-labelledby="nested-task">
        <header className="nested-task-header">
          <h4 id="nested-task">Curious about the difference?</h4>
          <p>Try finding <span className="nested-task-path">Insurance › Policy › Premium</span> using both selectors.</p>
        </header>
        <div className="nested-prototype-container">
          <div className="nested-selectors"><PathSelector /><PathSelector progressive /></div>
        </div>
        <figcaption className="case-source nested-caption">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M5.2 4.3 19.1 9.6q.9.4 0 .8l-6 2.2a1 1 0 0 0-.6.6l-2.2 6q-.4.9-.8 0L4.3 5.2q-.5-1.4.9-.9Z" /></svg>
          <span>Interactive prototypes. Explore both selectors to compare.</span>
        </figcaption>
      </figure>
    </>
  );
}
