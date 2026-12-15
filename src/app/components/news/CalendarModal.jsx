"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Calendar from "react-calendar";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "@/context/lagnguageContext";
import { formatLongDate, toDateParam } from "@/utils/dateUtils";

const t = {
  title: { bn: "তারিখ অনুযায়ী খবর", en: "News by date" },
  subtitle: {
    bn: "একটি তারিখ বেছে নিন, ওই দিনের সব খবর দেখুন",
    en: "Pick a date to see all news from that day",
  },
  today: { bn: "আজ", en: "Today" },
  show: { bn: "এই দিনের খবর দেখুন", en: "Show news of this day" },
  close: { bn: "বন্ধ করুন", en: "Close" },
};

export default function CalendarModal({ open, onClose }) {
  const { lang } = useLanguage();
  const router = useRouter();
  const [value, setValue] = useState(() => new Date());

  // lock scroll + Esc to close
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const showNews = (date = value) => {
    onClose();
    router.push(`/search?date=${toDateParam(date)}`);
  };

  const today = new Date();

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-all duration-300 ${
        open ? "visible" : "invisible pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Card */}
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full max-w-[380px] rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 overflow-hidden transition-all duration-300 ease-out ${
          open ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-3"
        }`}
      >
        {/* Header */}
        <div className="relative bg-gradient-to-br from-red-700 via-red-600 to-rose-500 px-5 pt-5 pb-6 text-white">
          <button
            onClick={onClose}
            aria-label={t.close[lang]}
            className="absolute top-3 right-3 rounded-full p-1.5 text-white/80 hover:text-white hover:bg-white/15 transition"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 text-white/85 text-xs font-medium uppercase tracking-wider">
            <CalendarDays size={14} />
            {t.title[lang]}
          </div>

          {/* selected date, animates on change */}
          <p
            key={value.toDateString() + lang}
            className="calendar-date-in mt-2 text-xl font-bold leading-snug"
          >
            {formatLongDate(value, lang)}
          </p>
          <p className="mt-1 text-xs text-white/75">{t.subtitle[lang]}</p>
        </div>

        {/* Calendar */}
        <div className="px-3 pt-3 pb-1">
          <Calendar
            className="np-calendar"
            value={value}
            onChange={(d) => setValue(d)}
            onClickDay={(d) => setValue(d)}
            maxDate={today}
            locale={lang === "bn" ? "bn-BD" : "en-US"}
            prevLabel={<ChevronLeft size={18} />}
            nextLabel={<ChevronRight size={18} />}
            prev2Label={null}
            next2Label={null}
            minDetail="year"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-gray-100 px-4 py-3">
          <button
            onClick={() => setValue(new Date())}
            className="rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition"
          >
            {t.today[lang]}
          </button>
          <button
            onClick={() => showNews()}
            className="group flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 active:scale-[0.98] transition"
          >
            {t.show[lang]}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
