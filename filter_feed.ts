import ICAL from "ical.js";

const FEED =
  "https://www.fis-ski.com/DB/services/public/icalendar-feed-fis-events.html?seasoncode=2027&sectorcode=CC&categorycode=WC";
const ALLOWED_STATUS = new Set(["CONFIRMED", "TENTATIVE", "CANCELLED"]);

function keep(vevent: ICAL.Component): boolean {
  const summary = String(vevent.getFirstPropertyValue("summary") ?? "");
  return !summary.includes("Sprint"); // <- din filterregel
}

const res = await fetch(FEED);
if (!res.ok) throw new Error(`Feed svarade ${res.status}`);

const cal = new ICAL.Component(ICAL.parse(await res.text()));

for (const vevent of cal.getAllSubcomponents("vevent")) {
  if (!keep(vevent)) {
    cal.removeSubcomponent(vevent);
    continue;
  }
  const status = String(vevent.getFirstPropertyValue("status") ?? "").toUpperCase();
  if (!ALLOWED_STATUS.has(status)) {
    vevent.updatePropertyWithValue("status", "CONFIRMED");
  }
}

process.stdout.write(cal.toString());