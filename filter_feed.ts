import ICAL from "ical.js";

const FEED_URL = process.env.FEED_URL;

async function main(): Promise<void> {
  if (!FEED_URL) {
    throw new Error("FEED_URL environment variable must be set to the source iCal feed URL");
  }
  const res = await fetch(FEED_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch feed: ${res.status} ${res.statusText}`);
  }
  const calendar = new ICAL.Component(ICAL.parse(await res.text()));

  // Remove non-standard (X-) properties from the calendar and all components
  const strip = (comp: ICAL.Component): void => {
    for (const prop of comp.getAllProperties()) {
      if (prop.name.startsWith("x-")) {
        comp.removeProperty(prop);
      }
    }
    comp.getAllSubcomponents().forEach(strip);
  };
  strip(calendar);

  process.stdout.write(calendar.toString());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
