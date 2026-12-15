"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/context/lagnguageContext";
import { getNewsByCategory } from "@/service/newsApi";
import { newsUrl } from "@/utils/newsHelpers";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNewsTime, getNewsDate } from "@/utils/dateUtils";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";

export default function NewsSection() {
  const [entertainment, setEntertainment] = useState([]);
  const [corruption, setCorruption] = useState([]);
  const [national, setNational] = useState([]);

  const { lang } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 3 ta category ekshathe fetch — ekta fail korleo baki gula dekhabe
        const [entertainmentRes, corruptionRes, nationalRes] =
          await Promise.allSettled([
            getNewsByCategory("entertainment", "en"),
            getNewsByCategory("corruption", "en"),
            getNewsByCategory("national", "en"),
          ]);

        const pick = (res) =>
          res.status === "fulfilled" ? res.value?.data || [] : [];

        setEntertainment(pick(entertainmentRes));
        setCorruption(pick(corruptionRes));
        setNational(pick(nationalRes));

        if ([entertainmentRes, corruptionRes, nationalRes].every((r) => r.status === "rejected")) {
          throw new Error("All categories failed");
        }
      } catch (error) {
        console.error(error);
        setError({ en: "Could not load news. Please refresh the page.", bn: "খবর লোড করা যায়নি। পেজটি রিফ্রেশ করুন।" });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // API returns each category newest first (sorted by publish date).
  // ===== TOP BIG CARD ===== latest news of each category
  const largeNews = [entertainment[0], corruption[0], national[0]].filter(
    Boolean,
  );

  // ===== BOTTOM SMALL CARD ===== second latest news of each category
  const smallNews = [entertainment[1], corruption[1], national[1]].filter(
    Boolean,
  );

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-gray-200">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 space-y-3 border-b lg:border-b-0 md:border-r">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="w-full h-[260px]" />
              <Skeleton className="h-5 w-5/6" />
            </div>
          ))}
        </div>
        <div className="border-t my-5"></div>
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 border border-gray-200">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 p-4 md:border-r">
              <Skeleton className="w-[110px] h-[90px] flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return <div className="text-center py-10 text-red-500">{error[lang]}</div>;
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      {/* ===== TOP GRID (BIG CARD) ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-gray-200">
        {largeNews.map((item, index) => (
          <div
            key={item?._id || index}
            className="p-4 border-b lg:border-b-0 md:border-r group cursor-pointer"
          >
            {/* Category + Date */}
            <div className="mb-3">
              <p className="text-red-600 text-sm font-semibold">
                {getTranslatedValue(item?.category, lang)}
              </p>

              <p className="text-xs text-gray-500">
                {formatNewsTime(getNewsDate(item), lang)}
              </p>
            </div>

            {/* Image */}
            <Link
              href={newsUrl(item)}
              className="overflow-hidden"
            >
              <Image
                src={item?.featuredImage?.[0] || "/noimg.jpg"}
                alt={getTranslatedValue(item?.title, lang) || "news"}
                width={600}
                height={400}
                className="w-full h-[260px] object-cover group-hover:scale-105 transition duration-300"
              />
            </Link>

            {/* Title */}
            <Link href={newsUrl(item)}>
              <h2 className="mt-4 text-xl font-semibold leading-snug group-hover:text-red-600 transition">
                {typeof item?.title === "object"
                  ? item?.title?.[lang]
                  : item?.title}
              </h2>
            </Link>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="border-t my-5"></div>

      {/* ===== BOTTOM GRID (SMALL CARD) ===== */}
      <div className=" grid-cols-1 hidden md:grid md:grid-cols-2 lg:grid-cols-3 border border-gray-200">
        {smallNews.map((item, index) => (
          <div
            key={item?._id || index}
            className="flex gap-4 md:items-center p-4 border-b lg:border-b-0 md:border-r group cursor-pointer"
          >
            {/* Image */}
            <Link href={newsUrl(item)}>
              <Image
                src={item?.featuredImage?.[0] || "/noimg.jpg"}
                alt={getTranslatedValue(item?.title, lang) || "news"}
                width={120}
                height={100}
                className="w-[110px] h-[90px] object-cover rounded-sm"
              />
            </Link>

            {/* Content */}
            <div>
              <Link href={newsUrl(item)}>
                <h3 className="text-base font-semibold leading-snug group-hover:text-red-600 transition">
                  {typeof item?.title === "object"
                    ? item?.title?.[lang]
                    : item?.title}
                </h3>
              </Link>

              <p className="text-xs text-gray-500 mt-1">
                {formatNewsTime(getNewsDate(item), lang)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
