// ---------- Data (15 made-up claims, kept inside the page) ----------
const claims = [
  { claimNo: "WC-1001", serial: "MB12-240518-0042", model: "MB-12V-100Ah", city: "Mysuru",     date: "2026-11-28", status: "Inspection" },
  { claimNo: "WC-1002", serial: "MB12-240611-0107", model: "MB-12V-100Ah", city: "Bengaluru",  date: "2026-11-29", status: "New" },
  { claimNo: "WC-1003", serial: "MB24-240702-0015", model: "MB-24V-150Ah", city: "Chennai",    date: "2026-11-30", status: "Approved" },
  { claimNo: "WC-1004", serial: "MB12-240715-0233", model: "MB-12V-75Ah",  city: "Hyderabad",  date: "2026-12-01", status: "Rejected" },
  { claimNo: "WC-1005", serial: "MB12-240801-0310", model: "MB-12V-100Ah", city: "Pune",       date: "2026-12-01", status: "New" },
  { claimNo: "WC-1006", serial: "MB48-240822-0004", model: "MB-48V-200Ah", city: "Mumbai",     date: "2026-12-02", status: "Inspection" },
  { claimNo: "WC-1007", serial: "MB12-240905-0451", model: "MB-12V-75Ah",  city: "Kochi",      date: "2026-12-02", status: "New" },
  { claimNo: "WC-1008", serial: "MB24-240918-0089", model: "MB-24V-150Ah", city: "Coimbatore", date: "2026-12-03", status: "Approved" },
  { claimNo: "WC-1009", serial: "MB12-241003-0522", model: "MB-12V-100Ah", city: "Mangaluru",  date: "2026-12-03", status: "Inspection" },
  { claimNo: "WC-1010", serial: "MB48-241020-0011", model: "MB-48V-200Ah", city: "Delhi",      date: "2026-12-04", status: "New" },
  { claimNo: "WC-1011", serial: "MB12-241107-0638", model: "MB-12V-75Ah",  city: "Hubballi",   date: "2026-12-04", status: "Rejected" },
  { claimNo: "WC-1012", serial: "MB24-241125-0097", model: "MB-24V-150Ah", city: "Vijayawada", date: "2026-12-05", status: "New" },
  { claimNo: "WC-1013", serial: "MB12-241209-0714", model: "MB-12V-100Ah", city: "Mysuru",     date: "2026-12-05", status: "Inspection" },
  { claimNo: "WC-1014", serial: "MB48-250114-0023", model: "MB-48V-200Ah", city: "Ahmedabad",  date: "2026-12-06", status: "New" },
  { claimNo: "WC-1015", serial: "MB12-250130-0805", model: "MB-12V-75Ah",  city: "Belagavi",   date: "2026-12-06", status: "Approved" }
];

const STATUSES = ["New", "Inspection", "Approved", "Rejected"];

// ---------- State ----------
let searchText = "";
let statusFilter = "All";

// ---------- Elements ----------
const cardsEl  = document.getElementById("cards");
const tbodyEl  = document.getElementById("tbody");
const emptyEl  = document.getElementById("empty");
const shownEl  = document.getElementById("shown");
const searchEl = document.getElementById("search");
const filterEl = document.getElementById("statusFilter");

// ---------- Helpers ----------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Move a claim to its next stage.
// New -> Inspection, Inspection -> Approved or Rejected (a decision is needed).
function moveClaim(claimNo, newStatus) {
  const claim = claims.find(c => c.claimNo === claimNo);
  if (!claim) return;
  claim.status = newStatus;
  render();
}

function visibleClaims() {
  const q = searchText.trim().toLowerCase();
  return claims.filter(c => {
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesSearch = !q ||
      c.claimNo.toLowerCase().includes(q) ||
      c.serial.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
}

// ---------- Rendering ----------
function renderCards() {
  cardsEl.textContent = "";
  const items = [["All", "Total claims", claims.length]].concat(
    STATUSES.map(s => [s, s, claims.filter(c => c.status === s).length])
  );
  items.forEach(([status, label, count]) => {
    const card = el("button", "card" + (statusFilter === status ? " active" : ""));
    card.type = "button";
    card.dataset.status = status;
    card.title = "Show " + (status === "All" ? "all claims" : status + " claims");
    card.append(el("div", "label", label), el("div", "count", String(count)));
    card.addEventListener("click", () => {
      statusFilter = status;
      filterEl.value = status;
      render();
    });
    cardsEl.appendChild(card);
  });
}

function actionCell(claim) {
  const td = el("td");
  const box = el("div", "actions");

  if (claim.status === "New") {
    const b = el("button", "act", "Start inspection");
    b.type = "button";
    b.addEventListener("click", () => moveClaim(claim.claimNo, "Inspection"));
    box.appendChild(b);
  } else if (claim.status === "Inspection") {
    const a = el("button", "act approve", "Approve");
    a.type = "button";
    a.addEventListener("click", () => moveClaim(claim.claimNo, "Approved"));
    const r = el("button", "act reject", "Reject");
    r.type = "button";
    r.addEventListener("click", () => moveClaim(claim.claimNo, "Rejected"));
    box.append(a, r);
  } else {
    box.appendChild(el("span", "done", "Closed"));
  }
  td.appendChild(box);
  return td;
}

function renderTable() {
  const rows = visibleClaims();
  tbodyEl.textContent = "";

  rows.forEach(c => {
    const tr = el("tr");
    tr.appendChild(el("td", "mono", c.claimNo));
    tr.appendChild(el("td", "mono", c.serial));
    tr.appendChild(el("td", "", c.model));
    tr.appendChild(el("td", "", c.city));
    tr.appendChild(el("td", "", c.date));

    const statusTd = el("td");
    statusTd.appendChild(el("span", "badge " + c.status, c.status));
    tr.appendChild(statusTd);

    tr.appendChild(actionCell(c));
    tbodyEl.appendChild(tr);
  });

  emptyEl.style.display = rows.length ? "none" : "block";
  shownEl.textContent = "Showing " + rows.length + " of " + claims.length + " claims";
}

function render() {
  renderCards();
  renderTable();
}

// ---------- Events ----------
searchEl.addEventListener("input", e => { searchText = e.target.value; renderTable(); });
filterEl.addEventListener("change", e => { statusFilter = e.target.value; render(); });

render();
