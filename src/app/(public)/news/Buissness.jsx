"use client";
import NewsSection from "@/app/components/NewsSection";

import { getNewsByCategory } from "@/service/newsApi";
import React, { useEffect, useState } from "react";

const Buissness = () => {
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getNewsByCategory("business", "en");

        setBusiness(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const t = {
    title: {
      en: "Business",
      bn: "বাণিজ্য",
    },
  };

  return (
    <div>
      <NewsSection title={t} data={business} loading={loading} />
    </div>
  );
};

export default Buissness;
