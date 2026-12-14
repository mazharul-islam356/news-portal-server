"use client";

import BreakingTicker from "../components/news/BreakingTicker";
import HeroSection from "../components/HeroBanner";
import PoliticsPage from "../components/Politics";
import JatiyoPage from "../components/Jatiyo";

import National from "../components/National";

import Buissness from "./news/Buissness";
import AdBanner from "../components/AdBanner";
import FeaturedGrid from "../components/news/FeaturedGrid";
import ForYouSection from "./news/ForYouSection";
import AdBanner2 from "../components/AdBanner2";
import LatestNews from "../components/news/LatestNews";
import World from "../components/news/World";
import Entertainment from "../components/Entertainment";
export const categories = [
  { name: "Politics", slug: "politics" },
  { name: "Technology", slug: "technology" },
  { name: "Sports", slug: "sports" },
  { name: "International", slug: "international" },
  { name: "Business", slug: "business" },
  { name: "Entertainment", slug: "entertainment" },
];

export default function HomePage() {
  return (
    <div>
      <BreakingTicker />

      <HeroSection />
      <AdBanner imageUrl="/1941257753831324090.jpg" />
      <LatestNews />
      <Buissness />
      <PoliticsPage />
      <JatiyoPage />
      <AdBanner2 imageUrl="/larevad.jpg" />
      <World />
      <Entertainment />
      <National />
      <AdBanner imageUrl="/15921561955530599699.gif" />

      <FeaturedGrid />
      <ForYouSection />
    </div>
  );
}
