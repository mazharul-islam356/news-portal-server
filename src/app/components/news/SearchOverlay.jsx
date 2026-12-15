"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import { searchNews } from "@/service/newsApi";
import { newsUrl } from "@/utils/newsHelpers";
import { formatNewsTime, getErrorMessage, getNewsDate } from "@/utils/dateUtils";

const MIN_CHARS = 2;
const PREVIEW_LIMIT = 6;

const t = {
  placeholder: { bn: "খবর খুঁজুন…", en: "Search news…" },
  hint: {
    bn: "কমপক্ষে ২টি অক্ষর লিখুন",
    en: "Type at least 2 characters",
  },
  noResult: { bn: "কোনো খবর পাওয়া যায়নি", en: "No news found" },
  tryOther: {
    bn: "অন্য শব্দ দিয়ে চেষ্টা করুন।",
    en: "Try a different word.",
  },
  seeAll: { bn: "সব ফলাফল দেখুন", en: "See all results" },
  results: { bn: "টি ফলাফল", en: " results" },
  close: { bn: "বন্ধ করুন", en: "Close" },
  error: {
    bn: "খোঁজা যায়নি। আবার চেষ্টা করুন।",
    en: "Search failed. Please try again.",
  },
  esc: { bn: "বন্ধ করতে Esc চাপুন", en: "Press Esc to close" },
};

const toBnDigits = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

export default function SearchOverlay({ open, onClose }) {
  const { lang } = useLanguage();
  const router = useRouter();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trimmed = query.trim();

  // focus input, lock page scroll, close on Esc
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 80);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // live search (debounced)
  useEffect(() => {
    if (!open || trimmed.length < MIN_CHARS) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await searchNews(
          { q: trimmed, limit: PREVIEW_LIMIT },
          { signal: controller.signal },
        );
        setResults(res?.data || []);
        setTotal(res?.total || 0);
      } catch (err) {
        if (err?.name === "CanceledError") return;
        setResults([]);
        setTotal(0);
        setError(getErrorMessage(err, t.error[lang]));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, open, lang]);

  const goToResults = () => {
    if (trimmed.length < MIN_CHARS) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const showResults = trimmed.length >= MIN_CHARS;
  const countText =
    lang === "bn" ? `${toBnDigits(total)}${t.results.bn}` : `${total}${t.results.en}`;

  return (
    <div
      className={`fixed inset-0 z-[60] transition-all duration-300 ${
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

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        className={`relative mx-auto mt-4 md:mt-20 w-[calc(100%-1.5rem)] max-w-2xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 overflow-hidden transition-all duration-300 ease-out ${
          open
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 -translate-y-4 scale-[0.98]"
        }`}
      >
        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goToResults();
          }}
          className="flex items-center gap-3 px-4 md:px-5 border-b border-gray-100"
        >
          <Search size={22} className="text-red-600 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder[lang]}
            maxLength={100}
            className="flex-1 py-4 md:py-5 text-base md:text-lg outline-none placeholder:text-gray-400 bg-transparent"
          />
          {loading && <Loader2 size={20} className="animate-spin text-gray-400" />}
          {query && !loading && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              aria-label={t.close[lang]}
            >
              <X size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden md:inline-flex text-xs font-medium text-gray-500 border border-gray-200 rounded-md px-2 py-1 hover:bg-gray-50"
          >
            Esc
          </button>
        </form>

        {/* Body */}
        <div className="max-h-[65vh] overflow-y-auto">
          {!showResults && (
            <p className="px-5 py-8 text-center text-sm text-gray-500">
              {t.hint[lang]}
            </p>
          )}

          {showResults && error && !loading && (
            <p className="px-5 py-8 text-center text-sm text-red-600">{error}</p>
          )}

          {showResults && !error && !loading && results.length === 0 && (
            <div className="px-5 py-10 text-center">
              <p className="font-semibold text-gray-800">{t.noResult[lang]}</p>
              <p className="text-sm text-gray-500 mt-1">{t.tryOther[lang]}</p>
            </div>
          )}

          {showResults && loading && results.length === 0 && (
            <ul className="p-3 space-y-2">
              {[1, 2, 3].map((i) => (
                <li key={i} className="flex gap-3 p-2 animate-pulse">
                  <div className="w-20 h-14 rounded-md bg-gray-200" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3.5 w-5/6 rounded bg-gray-200" />
                    <div className="h-3 w-1/3 rounded bg-gray-200" />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {showResults && results.length > 0 && (
            <>
              <p className="px-5 pt-4 pb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
                {countText}
              </p>
              <ul className={`p-2 transition-opacity ${loading ? "opacity-60" : ""}`}>
                {results.map((item, i) => (
                  <li
                    key={item._id}
                    className="search-item-in"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <Link
                      href={newsUrl(item)}
                      onClick={onClose}
                      className="group flex gap-3 rounded-xl p-2 hover:bg-red-50/70 transition"
                    >
                      <div className="relative w-20 h-14 shrink-0 overflow-hidden rounded-md bg-gray-100">
                        <Image
                          src={item?.featuredImage?.[0] || "/noimg.jpg"}
                          alt={getTranslatedValue(item.title, lang) || "news"}
                          fill
                          sizes="80px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm md:text-[15px] font-semibold text-gray-900 line-clamp-2 group-hover:text-red-700 transition">
                          {getTranslatedValue(item.title, lang)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {getTranslatedValue(item.category, lang) && (
                            <span className="text-red-600 font-medium">
                              {getTranslatedValue(item.category, lang)} ·{" "}
                            </span>
                          )}
                          {formatNewsTime(getNewsDate(item), lang)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>

              {total > results.length && (
                <button
                  onClick={goToResults}
                  className="w-full flex items-center justify-center gap-2 border-t border-gray-100 py-3.5 text-sm font-semibold text-red-700 hover:bg-red-50 transition"
                >
                  {t.seeAll[lang]} <ArrowRight size={16} />
                </button>
              )}
            </>
          )}
        </div>

        <p className="hidden md:block border-t border-gray-100 bg-gray-50/70 px-5 py-2 text-[11px] text-gray-400">
          {t.esc[lang]}
        </p>
      </div>
    </div>
  );
}
