"use client";

import { getBreakingNews, getFeaturedNews } from "@/service/newsApi";
import { newsUrl } from "@/utils/newsHelpers";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import Image from "next/image";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import { Skeleton } from "@/components/ui/skeleton";

export default function HeroSection() {
  const [breaking, setBreaking] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const { lang } = useLanguage();

  useEffect(() => {
    const load = async () => {
      // one failing request should not hide the other section
      const [breakingRes, featuredRes] = await Promise.allSettled([
        getBreakingNews(),
        getFeaturedNews(),
      ]);
      if (breakingRes.status === "fulfilled")
        setBreaking(Array.isArray(breakingRes.value) ? breakingRes.value : []);
      if (featuredRes.status === "fulfilled")
        setFeatured(Array.isArray(featuredRes.value) ? featuredRes.value : []);
      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="grid max-w-7xl mx-auto grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="lg:col-span-2 w-full md:h-105 h-60 md:rounded-md rounded-none" />
        <div className="flex flex-col gap-2 px-2 md:px-0">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-3 p-2 border border-gray-100 rounded-lg">
              <Skeleton className="md:w-28 md:h-20 w-24 h-16 flex-shrink-0" />
              <div className="flex-1 space-y-2 py-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const t = {
    readMore: {
      en: "Read more →",
      bn: "বিস্তারিত পড়ুন →",
    },
  };
  return (
    <div className="grid max-w-7xl mx-auto grid-cols-1 lg:grid-cols-3 gap-6">
      {/* LEFT: Featured */}
      <div className="lg:col-span-2 relative">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          autoplay={{ delay: 4000 }}
          loop={true}
          pagination={{ clickable: true }}
          className="md:rounded-md overflow-hidden"
        >
          {featured.slice(0, 3).map((item, index) => (
            <SwiperSlide key={index}>
              <div className="relative">
                <Image
                  width={1200}
                  height={800}
                  alt={getTranslatedValue(item.title, lang) || "news"}
                  src={item.featuredImage?.[0] || "/noimg.jpg"}
                  className="w-full md:h-105 h-60 object-cover"
                />

                {/* overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* content */}
                <div className="absolute bottom-0 p-6 text-white">
                  <h1 className="text-2xl md:text-3xl font-bold leading-snug">
                    {getTranslatedValue(item.title, lang)}
                  </h1>

                  <Link href={newsUrl(item)}>
                    <span className="inline-block my-3 text-sm underline hover:text-blue-300 transition">
                      {t.readMore[lang]}
                    </span>
                  </Link>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* RIGHT: Trending */}
      <div className="flex flex-col md:gap-2 gap-0">
        {breaking?.slice(0, 4).map((item) => (
          <Link key={item?._id} href={newsUrl(item)}>
            <div className="flex gap-3 group cursor-pointer bg-white border border-gray-100 md:rounded-lg rounded-xs p-2 hover:shadow-md transition">
              <Image
                width={500}
                height={500}
                alt={getTranslatedValue(item.title, lang) || "news"}
                src={item.featuredImage?.[0] || "/noimg.jpg"}
                className="md:w-28 md:h-20 w-24 h-16 object-cover md:rounded-sm rounded-xs flex-shrink-0"
              />

              <div className="flex flex-col justify-center">
                <p className="text-sm font-medium line-clamp-2 group-hover:text-red-600 font-bangla">
                  {getTranslatedValue(item.title, lang)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
