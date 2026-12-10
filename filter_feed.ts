import ICAL from "ical.js";

const FEED =
  "https://www.fis-ski.com/DB/services/public/icalendar-feed-fis-events.html?seasoncode=2027&sectorcode=CC&categorycode=WC";
const ALLOWED_STATUS = new Set(["CONFIRMED", "TENTATIVE", "CANCELLED"]);

const res = await fetch(FEED);
if (!res.ok) throw new Error(`Feed svarade ${res.status}`);

const cal = new ICAL.Component(ICAL.parse(await res.text()));

for (const vevent of cal.getAllSubcomponents("vevent")) {
  const status = String(vevent.getFirstPropertyValue("status") ?? "").toUpperCase();
  if (status === "FREE") {
    vevent.addPropertyWithValue("x-fis-status", "FREE");
    vevent.updatePropertyWithValue("status", "CONFIRMED");
  } else if (!ALLOWED_STATUS.has(status)) {
    vevent.updatePropertyWithValue("status", "CONFIRMED");
  }
}

process.stdout.write(cal.toString());
