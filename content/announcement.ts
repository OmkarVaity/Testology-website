// Site-wide notice (holiday closures, snow days, changed hours). It pops up once when someone opens the website,
// and also appears in the orange notice bar on the homepage, until `showUntil`. After that it hides itself, so
// there's no need to remember to take it down.
//
// To post a new notice: edit the text and dates below, and change `id` (visitors who closed the old notice will
// then see the new one). To have no notice at all: `export const announcement: Announcement | null = null;`
export type Announcement = {
  /** Change this whenever the notice changes. */
  id: string;
  title: string;
  /** Paragraphs shown in the pop-up. */
  lines: string[];
  /** One short line for the homepage notice bar. */
  short: string;
  /** Hidden from this moment on. Boston time: -05:00 in winter (EST), -04:00 in summer (EDT). */
  showUntil: string;
};

export const announcement: Announcement | null = {
  id: "new-year-closure-2026-12-31-to-01-01",
  title: "New Year Closure",
  lines: [
    "We are closed Thursday, December 31, 2026 and Friday, January 1, 2027.",
    "We reopen on Saturday, January 2, 2027 with half day hours, 9AM to 2PM.",
    "Happy New Year from all of us at Testology!",
  ],
  short: "Closed Dec 31 and Jan 1. We reopen Saturday, Jan 2, 9AM to 2PM.",
  showUntil: "2027-01-02T14:00:00-05:00", // hides itself when we close on Saturday, Jan 2 at 2PM
};

/** True while the notice should be shown. */
export function announcementActive(now: Date = new Date()): boolean {
  return announcement !== null && now < new Date(announcement.showUntil);
}
