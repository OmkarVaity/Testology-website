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
  id: "holiday-closure-2026-12-24-to-27",
  title: "Holiday Closure",
  lines: [
    "We are closed Thursday, December 24 through Sunday, December 27.",
    "We reopen on Monday, December 28, 2026.",
    "Happy Holidays from all of us at Testology!",
  ],
  short: "Closed Dec 24 to 27. We reopen Monday, Dec 28.",
  showUntil: "2026-12-28T00:00:00-05:00", // hides itself when Monday, Dec 28 starts
};

/** True while the notice should be shown. */
export function announcementActive(now: Date = new Date()): boolean {
  return announcement !== null && now < new Date(announcement.showUntil);
}
