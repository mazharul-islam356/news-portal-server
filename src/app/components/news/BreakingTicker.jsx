"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Marquee from "react-fast-marquee";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import { getFeaturedNews } from "@/service/newsApi";
import { newsUrl } from "@/utils/newsHelpers";

const MAX_HEADLINES = 10;

export default function BreakingTicker() {
  const { lang } = useLanguage();
  const [headlines, setHeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // Headlines = titles of the featured news (newest first)
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getFeaturedNews();
        setHeadlines(Array.isArray(data) ? data.slice(0, MAX_HEADLINES) : []);
      } catch (error) {
        console.error("Error fetching headlines:", error);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const t = {
    title: { en: "Headline", bn: "শিরোনাম" },
    empty: { en: "No headlines right now.", bn: "এই মুহূর্তে কোনো শিরোনাম নেই।" },
    error: {
      en: "Could not load headlines.",
      bn: "শিরোনাম লোড করা যায়নি।",
    },
  };

  // Only show news that have a title in the selected language (fallback handled by getTranslatedValue)
  const items = headlines.filter((item) => getTranslatedValue(item?.title, lang));

  return (
    <div className="bg-red-600 max-w-7xl mx-auto md:my-4 my-3 text-white flex items-center w-full overflow-hidden rounded-xs font-bangla">
      {/* LABEL */}
      <span className="px-4 py-2 font-semibold bg-red-800 whitespace-nowrap flex items-center gap-2 text-white">
        {/* Animated dot */}
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
        </span>

        {t.title[lang]}
      </span>

      {/* CONTENT */}
      <div className="flex-1 min-w-0">
        {loading ? (
          <div className="flex items-center gap-6 px-4 py-2 animate-pulse">
            {[1, 2, 3].map((i) => (
              <span key={i} className="h-3.5 w-48 rounded bg-white/30" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="px-4 py-2 text-sm text-white/90">
            {failed ? t.error[lang] : t.empty[lang]}
          </p>
        ) : (
          <Marquee pauseOnHover={true} speed={50} gradient={false}>
            <div className="flex items-center gap-6 px-4 py-2">
              {items.map((item, index) => (
                <div key={item._id || index} className="flex items-center gap-4">
                  <Link
                    href={newsUrl(item)}
                    className="whitespace-nowrap text-sm hover:underline"
                  >
                    {getTranslatedValue(item.title, lang)}
                  </Link>

                  {/* DOT SEPARATOR */}
                  {index !== items.length - 1 && (
                    <span className="text-white/70">●</span>
                  )}
                </div>
              ))}
            </div>
          </Marquee>
        )}
      </div>
    </div>
  );
}
