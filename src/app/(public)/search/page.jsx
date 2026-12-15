"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Loader2, Search, X } from "lucide-react";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import { searchNews } from "@/service/newsApi";
import { newsUrl } from "@/utils/newsHelpers";
import {
  dayRangeFromParam,
  formatLongDate,
  formatNewsTime,
  getErrorMessage,
  getNewsDate,
} from "@/utils/dateUtils";

const PAGE_SIZE = 12;

const t = {
  title: { bn: "খবর খুঁজুন", en: "Search news" },
  placeholder: { bn: "শিরোনাম, বিষয় বা ট্যাগ লিখুন…", en: "Title, topic or tag…" },
  search: { bn: "খুঁজুন", en: "Search" },
  resultsFor: { bn: "এর ফলাফল", en: "Results for" },
  newsOf: { bn: "তারিখের খবর", en: "News of" },
  found: { bn: "টি খবর পাওয়া গেছে", en: " news found" },
  noResult: { bn: "কোনো খবর পাওয়া যায়নি", en: "No news found" },
  noResultHint: {
    bn: "অন্য শব্দ বা অন্য তারিখ দিয়ে চেষ্টা করুন।",
    en: "Try another word or another date.",
  },
  noDateNews: {
    bn: "এই তারিখে কোনো খবর প্রকাশিত হয়নি।",
    en: "No news was published on this date.",
  },
  start: {
    bn: "কী খুঁজছেন লিখুন, অথবা ক্যালেন্ডার থেকে একটি তারিখ বেছে নিন।",
    en: "Type what you are looking for, or pick a date from the calendar.",
  },
  minChars: { bn: "কমপক্ষে ২টি অক্ষর লিখুন।", en: "Type at least 2 characters." },
  invalidDate: { bn: "তারিখটি সঠিক নয়।", en: "This date is not valid." },
  loadMore: { bn: "আরও খবর", en: "Load more" },
  error: {
    bn: "খোঁজা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।",
    en: "Search failed. Please refresh and try again.",
  },
  clearDate: { bn: "তারিখ বাদ দিন", en: "Clear date" },
};

const toBnDigits = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

function SearchContent() {
  const { lang } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();

  const q = (params.get("q") || "").trim();
  const dateParam = params.get("date") || "";
  const range = dayRangeFromParam(dateParam);

  const [input, setInput] = useState(q);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const canSearch = q.length >= 2 || !!range;

  // keep the input in sync when the URL changes (e.g. search from the navbar)
  useEffect(() => {
    setInput(q);
  }, [q]);

  useEffect(() => {
    if (!canSearch) {
      setItems([]);
      setTotal(0);
      setHasMore(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await searchNews({
          q,
          from: range?.from,
          to: range?.to,
          page: 1,
          limit: PAGE_SIZE,
        });
        if (cancelled) return;
        setItems(res?.data || []);
        setTotal(res?.total || 0);
        setHasMore(!!res?.hasMore);
        setPage(1);
      } catch (err) {
        if (cancelled) return;
        setItems([]);
        setTotal(0);
        setHasMore(false);
        setError(getErrorMessage(err, t.error[lang]));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // range is derived from dateParam
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, dateParam, canSearch]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = page + 1;
      const res = await searchNews({
        q,
        from: range?.from,
        to: range?.to,
        page: next,
        limit: PAGE_SIZE,
      });
      setItems((prev) => [...prev, ...(res?.data || [])]);
      setHasMore(!!res?.hasMore);
      setPage(next);
    } catch (err) {
      setError(getErrorMessage(err, t.error[lang]));
    } finally {
      setLoadingMore(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const value = input.trim();
    const sp = new URLSearchParams();
    if (value) sp.set("q", value);
    if (dateParam) sp.set("date", dateParam);
    router.push(`/search${sp.toString() ? `?${sp}` : ""}`);
  };

  const clearDate = () => {
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const countText =
    lang === "bn" ? `${toBnDigits(total)}${t.found.bn}` : `${total}${t.found.en}`;

  let message = "";
  if (dateParam && !range) message = t.invalidDate[lang];
  else if (!q && !range) message = t.start[lang];
  else if (q && q.length < 2 && !range) message = t.minChars[lang];

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 md:py-10 min-h-[60vh]">
      {/* Search box */}
      <form
        onSubmit={submit}
        className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm focus-within:border-red-300 focus-within:ring-4 focus-within:ring-red-100 transition"
      >
        <Search size={20} className="ml-2 text-red-600 shrink-0" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.placeholder[lang]}
          maxLength={100}
          className="flex-1 bg-transparent px-1 py-2 text-base outline-none placeholder:text-gray-400"
        />
        <button
          type="submit"
          className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 active:scale-[0.98] transition"
        >
          {t.search[lang]}
        </button>
      </form>

      {/* Heading */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {q && (
          <h1 className="text-lg md:text-xl font-bold text-gray-900">
            {lang === "bn" ? (
              <>
                “{q}” <span className="font-normal text-gray-500">{t.resultsFor.bn}</span>
              </>
            ) : (
              <>
                <span className="font-normal text-gray-500">{t.resultsFor.en}</span> “{q}”
              </>
            )}
          </h1>
        )}
        {range && (
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700">
            <CalendarDays size={15} />
            {formatLongDate(range.start, lang)}
            <button
              onClick={clearDate}
              aria-label={t.clearDate[lang]}
              title={t.clearDate[lang]}
              className="rounded-full p-0.5 hover:bg-red-100"
            >
              <X size={14} />
            </button>
          </span>
        )}
        {canSearch && !loading && !error && (
          <span className="text-sm text-gray-500 md:ml-auto">{countText}</span>
        )}
      </div>

      {/* States */}
      {message && (
        <p className="mt-10 text-center text-gray-500">{message}</p>
      )}

      {error && !loading && (
        <p className="mt-10 text-center text-red-600">{error}</p>
      )}

      {loading && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="animate-pulse rounded-xl border border-gray-100 p-3">
              <div className="aspect-video rounded-lg bg-gray-200" />
              <div className="mt-3 h-4 w-5/6 rounded bg-gray-200" />
              <div className="mt-2 h-3 w-1/3 rounded bg-gray-200" />
            </li>
          ))}
        </ul>
      )}

      {canSearch && !loading && !error && items.length === 0 && (
        <div className="mt-14 text-center">
          <p className="text-lg font-semibold text-gray-800">{t.noResult[lang]}</p>
          <p className="mt-1 text-sm text-gray-500">
            {range && !q ? t.noDateNews[lang] : t.noResultHint[lang]}
          </p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <li
              key={item._id}
              className="search-item-in"
              style={{ animationDelay: `${(i % PAGE_SIZE) * 30}ms` }}
            >
              <Link
                href={newsUrl(item)}
                className="group block h-full rounded-xl border border-gray-100 bg-white p-3 hover:shadow-lg hover:-translate-y-0.5 transition duration-300"
              >
                <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-100">
                  <Image
                    src={item?.featuredImage?.[0] || "/noimg.jpg"}
                    alt={getTranslatedValue(item.title, lang) || "news"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h2 className="mt-3 font-semibold text-gray-900 line-clamp-2 group-hover:text-red-700 transition">
                  {getTranslatedValue(item.title, lang)}
                </h2>
                <p className="mt-1.5 text-xs text-gray-500">
                  {getTranslatedValue(item.category, lang) && (
                    <span className="font-medium text-red-600">
                      {getTranslatedValue(item.category, lang)} ·{" "}
                    </span>
                  )}
                  {formatNewsTime(getNewsDate(item), lang)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!loading && hasMore && (
        <div className="mt-8 text-center">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-6 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 transition"
          >
            {loadingMore && <Loader2 size={16} className="animate-spin" />}
            {t.loadMore[lang]}
          </button>
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<main className="min-h-[60vh]" />}>
      <SearchContent />
    </Suspense>
  );
}
