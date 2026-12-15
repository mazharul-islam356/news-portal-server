// Date helpers shared by the admin panel and the public site.
//
// Admin date picker (<input type="datetime-local">) works in the browser's
// local time and has no timezone. We always convert it to a full ISO string
// before sending it to the server, so the exact moment picked by the admin is
// stored — the server timezone (e.g. UTC on Vercel) can no longer shift it.

const pad = (n) => String(n).padStart(2, "0");

/** Date | string -> "YYYY-MM-DDTHH:mm" in the browser's local time (for datetime-local inputs). */
export const toDateTimeLocal = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
};

/** "YYYY-MM-DDTHH:mm" (local) -> ISO string with timezone, or "" if empty/invalid. */
export const localInputToISO = (value) => {
  if (!value) return "";
  const d = new Date(value); // parsed as local time
  return isNaN(d.getTime()) ? "" : d.toISOString();
};

/** The date a news item should show: its publish date, else when it was created. */
export const getNewsDate = (item) =>
  item?.publishedAt || item?.createdAt || null;

const LOCALES = { bn: "bn-BD", en: "en-US" };

const BN_DAY_PERIOD = { AM: "পূর্বাহ্ণ", PM: "অপরাহ্ণ" };

/**
 * Date label for news cards: always the real publish date & time, in the
 * selected language (no "just now" / "x hours ago").
 *  - bn: "১৪ ডিসেম্বর ২০২৬, ৯:০৩ অপরাহ্ণ"
 *  - en: "December 14, 2026, 9:03 PM"
 */
export const formatNewsTime = (date, lang = "bn") => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const locale = LOCALES[lang] || LOCALES.bn;

  const datePart = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);

  const timePart = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .formatToParts(d)
    .map((p) =>
      lang === "bn" && p.type === "dayPeriod"
        ? BN_DAY_PERIOD[p.value.toUpperCase()] || p.value
        : p.value,
    )
    .join("");

  return `${datePart}, ${timePart}`;
};

/** Full date + time, in the selected language (news details page, admin list). */
export const formatFullDateTime = (date, lang = "bn") => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(LOCALES[lang] || LOCALES.bn, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

/** Readable message from an axios/fetch error. */
export const getErrorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.status === 401)
    return "Your session has expired. Please log in again.";
  if (err?.response?.status === 403)
    return "You do not have permission to do this.";
  if (err?.code === "ERR_NETWORK" || err?.message === "Network Error")
    return "Cannot reach the server. Check your internet connection.";
  return fallback;
};

/** "YYYY-MM-DD" of a date in local time (used in the calendar → search link). */
export const toDateParam = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Start & end (ISO) of a local "YYYY-MM-DD" day, or null when invalid. */
export const dayRangeFromParam = (value) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!m) return null;
  const start = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
  if (isNaN(start.getTime()) || start.getDate() !== Number(m[3])) return null;
  const end = new Date(start);
  end.setHours(23, 59, 59, 999);
  return { start, end, from: start.toISOString(), to: end.toISOString() };
};

/** Long date only, e.g. "১৪ ডিসেম্বর ২০২৬, রবিবার" / "Sunday, December 14, 2026". */
export const formatLongDate = (date, lang = "bn") => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(LOCALES[lang] || LOCALES.bn, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
};
