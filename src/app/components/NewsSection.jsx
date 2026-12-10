"use client";

import Image from "next/image";
import SectionHeader from "./SectionHeader";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import { newsUrl } from "@/utils/newsHelpers";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNewsTime, getNewsDate } from "@/utils/dateUtils";

export default function NewsSection({ title, data = [], loading = false }) {
  const { lang } = useLanguage();

  // ধরলাম data হচ্ছে array of news
  const mainNews = data?.data || [];

  const sideNews = mainNews.slice(1, 5);
  const firstNews = mainNews[0];

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-10">
        <Skeleton className="h-7 w-40 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-3">
            <Skeleton className="w-full h-[260px]" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="w-24 h-16 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-2 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <SectionHeader title={title.title[lang]} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* ================= LEFT BIG CARD ================= */}
        <div className="lg:col-span-2">
          {firstNews && (
            <div>
              <Link href={newsUrl(firstNews)}>
                <div className="relative w-full h-[260px]">
                  <Image
                    src={firstNews?.featuredImage?.[0] || "/noimg.jpg"}
                    alt={getTranslatedValue(firstNews?.title, lang)}
                    fill
                    className="object-cover rounded-md"
                  />
                </div>
              </Link>
              <Link href={newsUrl(firstNews)}>
                <h3 className="text-xl font-semibold mt-3 leading-snug">
                  {getTranslatedValue(firstNews?.title, lang)}
                </h3>
              </Link>

              <p className="text-gray-600 mt-2 text-sm line-clamp-3">
                {getTranslatedValue(firstNews?.content, lang)}
              </p>

              <p className="text-xs text-gray-500 mt-2">
                {formatNewsTime(getNewsDate(firstNews), lang)}
              </p>
            </div>
          )}
        </div>

        {/* ================= RIGHT SMALL LIST ================= */}
        <div className="space-y-4">
          {sideNews?.map((item, i) => (
            <div key={i} className="flex gap-3">
              <div className="relative w-24 h-16 flex-shrink-0">
                <Image
                  src={item?.featuredImage?.[0] || "/noimg.jpg"}
                  alt={getTranslatedValue(item?.title, lang)}
                  fill
                  className="object-cover rounded"
                />
              </div>

              <div>
                <Link href={newsUrl(item)}>
                  <h4 className="text-sm text-ellipsis line-clamp-2 font-medium leading-snug">
                    {getTranslatedValue(item?.content, lang)}
                  </h4>
                </Link>

                <p className="text-xs text-gray-500 mt-1">
                  {formatNewsTime(getNewsDate(item), lang)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
