"use client";

// components/FeaturedGrid.jsx

import Image from "next/image";
import { useEffect, useState } from "react";
import { getNewsByCategory } from "@/service/newsApi";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import Link from "next/link";
import { newsUrl } from "@/utils/newsHelpers";
import { Skeleton } from "@/components/ui/skeleton";

export default function FeaturedGrid() {
  const { lang } = useLanguage();

  const [entertainment, setEntertainment] = useState([]);
  const [business, setBusiness] = useState([]);
  const [corruption, setCorruption] = useState([]);
  const [world, setWorld] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [entertainmentData, businessData, corruptionData, worldData] =
          await Promise.all([
            getNewsByCategory("entertainment", "en"),
            getNewsByCategory("business", "en"),
            getNewsByCategory("corruption", "en"),
            getNewsByCategory("world", "en"),
          ]);

        setEntertainment(entertainmentData?.data || []);
        setBusiness(businessData?.data || []);
        setCorruption(corruptionData?.data || []);
        setWorld(worldData?.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // prottek category theke first news
  const data = [entertainment[4], business[0], corruption[1], world[4]].filter(
    Boolean,
  );

  return (
    <section className="bg-[#e9e3e3] py-8 mt-14">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading &&
          [1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="md:h-32 h-20 rounded-xs bg-gray-300" />
          ))}
        {data.map((item, index) => (
          <Link
            href={newsUrl(item)}
            key={item?._id || index}
            className="relative md:h-32 h-20 rounded-xs overflow-hidden group block"
          >
            {/* Background Image */}
            <Image
              src={item?.featuredImage?.[0] || "/noimg.jpg"}
              alt={getTranslatedValue(item?.title, lang) || "news"}
              fill
              className="object-cover group-hover:scale-105 transition duration-300"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40"></div>

            {/* Content */}
            <div className="absolute inset-0 p-4 flex flex-col justify-end">
              {/* Category */}
              <span className="text-yellow-400 text-sm font-semibold mb-1">
                {typeof item?.category === "object"
                  ? item?.category?.[lang]
                  : item?.category}
              </span>

              {/* Description */}
              <h3 className="text-white text-sm leading-snug font-medium line-clamp-2">
                {getTranslatedValue(item?.content, lang)}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
