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

/**
 * Time label for news cards, in the selected language.
 *  - under 1 minute: "এইমাত্র" / "Just now"
 *  - under 24 hours: "১৩ মিনিট আগে" / "13 minutes ago"
 *  - older: "১০ ডিসেম্বর ২০২৬" / "December 10, 2026"
 */
export const formatNewsTime = (date, lang = "bn") => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const locale = LOCALES[lang] || LOCALES.bn;
  const diffSec = Math.round((Date.now() - d.getTime()) / 1000);

  if (diffSec >= 0 && diffSec < 60) {
    return lang === "en" ? "Just now" : "এইমাত্র";
  }

  if (diffSec >= 0 && diffSec < 60 * 60 * 24) {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "always" });
    if (diffSec < 3600) return rtf.format(-Math.floor(diffSec / 60), "minute");
    return rtf.format(-Math.floor(diffSec / 3600), "hour");
  }

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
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
