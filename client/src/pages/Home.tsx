import { useMemo, useState } from "react";
import "./statecount.css";
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  RotateCcw,
  Sparkles,
} from "lucide-react";


type Business = {
  name: string;
  city: string;
  state: string;
};

type StateOption = {
  code: string;
  name: string;
};

const states: StateOption[] = [
  { code: "AL", name: "Alabama" }, { code: "AK", name: "Alaska" }, { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" }, { code: "CA", name: "California" }, { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" }, { code: "DE", name: "Delaware" }, { code: "DC", name: "District of Columbia" },
  { code: "FL", name: "Florida" }, { code: "GA", name: "Georgia" }, { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" }, { code: "IL", name: "Illinois" }, { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" }, { code: "KS", name: "Kansas" }, { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" }, { code: "ME", name: "Maine" }, { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" }, { code: "MI", name: "Michigan" }, { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" }, { code: "MO", name: "Missouri" }, { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" }, { code: "NV", name: "Nevada" }, { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" }, { code: "NM", name: "New Mexico" }, { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" }, { code: "ND", name: "North Dakota" }, { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" }, { code: "OR", name: "Oregon" }, { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" }, { code: "SC", name: "South Carolina" }, { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" }, { code: "TX", name: "Texas" }, { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" }, { code: "VA", name: "Virginia" }, { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" }, { code: "WI", name: "Wisconsin" }, { code: "WY", name: "Wyoming" },
];

const sampleBusinesses: Business[] = [
  { name: "Amazon", city: "Seattle", state: "WA" },
  { name: "Microsoft", city: "Redmond", state: "WA" },
  { name: "Apple", city: "Cupertino", state: "CA" },
  { name: "Nike", city: "Beaverton", state: "OR" },
  { name: "The Home Depot", city: "Atlanta", state: "GA" },
  { name: "Ford Motor Company", city: "Dearborn", state: "MI" },
  { name: "Target", city: "Minneapolis", state: "MN" },
  { name: "Dell Technologies", city: "Round Rock", state: "TX" },
  { name: "Marriott International", city: "Bethesda", state: "MD" },
  { name: "Adobe", city: "San Jose", state: "CA" },
];

function getStateName(code: string) {
  return states.find((state) => state.code === code)?.name ?? code;
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export default function Home() {
  const [businesses, setBusinesses] = useState<Business[]>(sampleBusinesses.map((business) => ({ ...business })));
  const [grouped, setGrouped] = useState(true);
  const [notice, setNotice] = useState("");
  const [triedToGroup, setTriedToGroup] = useState(false);

  const completedCount = businesses.filter(
    (business) => business.name.trim() && business.city.trim() && business.state,
  ).length;
  const isComplete = businesses.length === 10 && completedCount === 10;

  const groups = useMemo(() => {
    const byState = new Map<string, Business[]>();
    businesses.forEach((business) => {
      const code = business.state;
      if (!code) return;
      const entries = byState.get(code) ?? [];
      entries.push(business);
      byState.set(code, entries);
    });

    return [...byState.entries()]
      .map(([code, entries]) => ({
        code,
        name: getStateName(code),
        businesses: entries.toSorted((a, b) => a.name.localeCompare(b.name)),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [businesses]);

  const updateBusiness = (index: number, field: keyof Business, value: string) => {
    setBusinesses((current) => current.map((business, row) =>
      row === index ? { ...business, [field]: value } : business,
    ));
    setGrouped(false);
    setTriedToGroup(false);
    setNotice("");
  };

  const resetSamples = () => {
    setBusinesses(sampleBusinesses.map((business) => ({ ...business })));
    setGrouped(true);
    setTriedToGroup(false);
    setNotice("Sample businesses restored.");
  };

  const groupBusinesses = () => {
    setTriedToGroup(true);
    if (!isComplete) {
      setGrouped(false);
      setNotice(`Add the missing details to ${10 - completedCount} ${10 - completedCount === 1 ? "business" : "businesses"} to group all 10.`);
      return;
    }
    setGrouped(true);
    setNotice("Your businesses are grouped by state.");
  };

  const exportCsv = () => {
    if (!isComplete) {
      setTriedToGroup(true);
      setNotice("Complete all 10 business entries before exporting.");
      return;
    }
    const rows = [
      ["Business name", "City", "State", "State abbreviation"],
      ...[...businesses]
        .sort((a, b) => getStateName(a.state).localeCompare(getStateName(b.state)) || a.name.localeCompare(b.name))
        .map((business) => [business.name.trim(), business.city.trim(), getStateName(business.state), business.state]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "businesses-by-state.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("CSV downloaded: businesses-by-state.csv");
  };

  const showGroups = grouped && isComplete;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="StateCount home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span className="brand-name">statecount</span>
        </a>
        <div className="topbar-meta"><span className="privacy-dot" /> ALL WORK STAYS IN YOUR BROWSER</div>
      </header>

      <main id="top" className="page-wrap">
        <section className="intro-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> SMALL BUSINESS, SORTED</div>
            <h1>Your business list,<br /><em>in good order.</em></h1>
            <p className="intro-copy">Add ten US businesses. See them organized by state, with the count at a glance.</p>
          </div>
          <div className="intro-stamp" aria-label="Ten businesses, grouped by state">
            <span className="stamp-big">10</span>
            <span className="stamp-small">BUSINESSES<br />ONE CLEAR VIEW</span>
          </div>
        </section>

        <section className="workspace" aria-label="Business grouper">
          <div className="panel editor-panel">
            <div className="panel-heading">
              <div>
                <div className="section-kicker">01 <span>YOUR INPUT</span></div>
                <h2>Business details</h2>
              </div>
              <button className="text-button reset-button" type="button" onClick={resetSamples}>
                <RotateCcw size={14} strokeWidth={1.8} /> Reset samples
              </button>
            </div>

            <div className={`completion-bar ${isComplete ? "complete" : "incomplete"}`} aria-live="polite">
              <span className="completion-icon">{isComplete ? <Check size={13} /> : <CircleHelp size={13} />}</span>
              <span>{isComplete ? "Ready to group" : "Fill in every field to continue"}</span>
              <span className="completion-count">{completedCount}<span> / 10 complete</span></span>
            </div>

            <div className="editor-table-wrap">
              <table className="editor-table">
                <thead>
                  <tr>
                    <th className="row-number-head">#</th>
                    <th>Business name</th>
                    <th>City</th>
                    <th>State</th>
                  </tr>
                </thead>
                <tbody>
                  {businesses.map((business, index) => (
                    <tr key={index} className={triedToGroup && (!business.name.trim() || !business.city.trim() || !business.state) ? "row-invalid" : ""}>
                      <td className="row-number">{String(index + 1).padStart(2, "0")}</td>
                      <td>
                        <input
                          aria-label={`Business ${index + 1} name`}
                          value={business.name}
                          onChange={(event) => updateBusiness(index, "name", event.target.value)}
                          placeholder="e.g. Acme Co."
                          maxLength={80}
                        />
                      </td>
                      <td>
                        <input
                          aria-label={`Business ${index + 1} city`}
                          value={business.city}
                          onChange={(event) => updateBusiness(index, "city", event.target.value)}
                          placeholder="City"
                          maxLength={60}
                        />
                      </td>
                      <td>
                        <label className="select-wrap">
                          <span className="sr-only">Business {index + 1} state</span>
                          <select value={business.state} onChange={(event) => updateBusiness(index, "state", event.target.value)}>
                            <option value="">Select</option>
                            {states.map((state) => <option key={state.code} value={state.code}>{state.code}</option>)}
                          </select>
                          <ChevronDown className="select-chevron" size={13} aria-hidden="true" />
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="editor-footer">
              <span className="helper-copy">State abbreviations follow the USPS standard.</span>
              <button className="primary-button" type="button" onClick={groupBusinesses}>
                Group businesses <span aria-hidden="true">↗</span>
              </button>
            </div>
            {notice && <p className="notice" role="status">{notice}</p>}
          </div>

          <div className="panel results-panel">
            <div className="panel-heading results-heading">
              <div>
                <div className="section-kicker">02 <span>THE BREAKDOWN</span></div>
                <h2>Grouped by state</h2>
              </div>
              <button className="icon-button" type="button" onClick={exportCsv} disabled={!isComplete} aria-label="Download CSV" title="Download CSV">
                <Download size={17} strokeWidth={1.8} />
              </button>
            </div>

            {showGroups ? (
              <>
                <div className="summary-strip" aria-live="polite">
                  <div><strong>10</strong><span>BUSINESSES</span></div>
                  <div className="summary-divider" />
                  <div><strong>{groups.length}</strong><span>STATES</span></div>
                  <button className="export-link" type="button" onClick={exportCsv}><ArrowDownToLine size={14} /> Export CSV</button>
                </div>
                <div className="groups-list">
                  {groups.map((group) => (
                    <section className="state-group" key={group.code} aria-label={`${group.name}: ${group.businesses.length} ${group.businesses.length === 1 ? "business" : "businesses"}`}>
                      <div className="state-group-head">
                        <div className="state-title"><span className="state-code">{group.code}</span><h3>{group.name}</h3></div>
                        <span className="state-count"><strong>{group.businesses.length}</strong> {group.businesses.length === 1 ? "business" : "businesses"}</span>
                      </div>
                      <table className="result-table">
                        <thead><tr><th>BUSINESS</th><th>CITY</th></tr></thead>
                        <tbody>{group.businesses.map((business, index) => (
                          <tr key={`${business.name}-${index}`}><td>{business.name}</td><td>{business.city}</td></tr>
                        ))}</tbody>
                      </table>
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-results">
                <span className="empty-icon"><ChevronDown size={19} /></span>
                <h3>{triedToGroup && !isComplete ? "A few details are missing" : isComplete ? "Changes ready to group" : "Your grouped view starts here"}</h3>
                <p>{triedToGroup && !isComplete ? "Complete each business name, city, and state, then group again." : isComplete ? "Your input changed. Select “Group businesses” to refresh the state-by-state table." : "Finish the ten entries on the left, then select “Group businesses” to create your state-by-state view."}</p>
              </div>
            )}

            <div className="ai-note">
              <div className="ai-note-icon"><Sparkles size={15} /></div>
              <div><strong>How AI helped</strong><p>AI helped turn the request into this small, focused tool, and assisted with building its editable form, state-sorting logic, and CSV export. It also helped shape the validation and responsive layout. The sample businesses are examples only—replace them with your own list. No business data is sent to an AI service; grouping happens right here in your browser.</p></div>
            </div>
          </div>
        </section>

        <footer className="page-footer">
          <span>STATECOUNT <span className="footer-dot">·</span> A LITTLE ORDER FOR YOUR BUSINESS LIST</span>
          <span>10 ROWS <span className="footer-dot">·</span> 50 STATES + DC</span>
        </footer>
      </main>
    </div>
  );
}
