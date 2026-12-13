// Small date helpers. Dates are plain text like "2026-12-12" (same as the database DATE type).
function toISO(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function todayISO() { return toISO(new Date()); }

function parse(iso) { return new Date(iso + "T00:00:00Z"); }

function addDays(iso, n) {
    const d = parse(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}
// a - b in days
function diffDays(a, b) {
    return Math.round((parse(a) - parse(b)) / 86400000);
}
function isValidISO(s) {
    return /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !isNaN(parse(s));
}

module.exports = { toISO, todayISO, addDays, diffDays, isValidISO };
