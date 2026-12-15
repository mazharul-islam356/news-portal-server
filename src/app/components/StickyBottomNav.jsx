"use client";
import { useLanguage } from "@/context/lagnguageContext";
import { getTranslatedValue } from "@/hooks/getTranslatedValue";
import { CalendarDays, Globe, Menu, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useState } from "react";
import SearchOverlay from "./news/SearchOverlay";
import CalendarModal from "./news/CalendarModal";

const StickyBottomNav = ({ categories }) => {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeCalendar = useCallback(() => setOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const { lang, toggleLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const t = {
    title: {
      en: "Latest",
      bn: "সর্বশেষ",
    },
  };

  const c = {
    title: {
      en: "Calendar",
      bn: "ক্যালেন্ডার",
    },
  };

  const s = {
    title: {
      en: "Search",
      bn: "খুঁজুন",
    },
  };
  return (
    <div>
      <nav className="flex items-center justify-between md:mt-0 mt-4">
        {/* Desktop Menu */}
        <div className="hidden lg:flex flex-1 items-center gap-6 pl-3">
          <Link href="/" className="py-5 text-lg font-semibold text-red-700">
            {t.title[lang]}
          </Link>

          {categories.slice(0, 6).map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="py-5 text-lg font-medium text-black hover:text-red-500 transition"
            >
              {getTranslatedValue(category.name, lang)}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center  border-l border-gray-200">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label={s.title[lang]}
            title={s.title[lang]}
            className="px-6 py-5 border-r border-gray-200 hover:bg-gray-50 hover:text-red-600 transition cursor-pointer"
          >
            <Search size={26} />
          </button>

          <>
            {/* Button */}
            <button
              onClick={() => setOpen(true)}
              className="px-6 py-5 border-r border-gray-200 flex items-center gap-2 cursor-pointer hover:bg-gray-50"
            >
              <CalendarDays size={22} />
              <span className="text-lg">{c.title[lang]}</span>
            </button>

            {/* Modal */}
            <CalendarModal open={open} onClose={closeCalendar} />
          </>

          <button
            onClick={toggleLanguage}
            className="px-6 py-5 border-r border-gray-200 flex items-center gap-2 hover:bg-gray-50 cursor-pointer"
          >
            <Globe size={22} />
            <span className="text-lg">
              {lang === "en" ? "বাংলা" : "English"}
            </span>
          </button>

          <>
            {/* MENU BUTTON */}
            <button
              onClick={() => setIsOpen(true)}
              className="px-6 cursor-pointer py-5 hover:bg-gray-50"
            >
              <Menu size={26} />
            </button>

            {/* OVERLAY */}
            <div
              onClick={() => setIsOpen(false)}
              className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
                isOpen ? "opacity-100 visible" : "opacity-0 invisible"
              }`}
            />

            {/* SIDEBAR */}
            <div
              className={`fixed top-0 right-0 h-full w-[300px] bg-white z-50 shadow-lg transform transition-transform duration-300 ${
                isOpen ? "translate-x-0" : "translate-x-full"
              }`}
            >
              {/* HEADER */}
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <Image
                  src="/newsportalLogo.png"
                  alt="logo"
                  width={120}
                  height={120}
                />
                <button onClick={() => setIsOpen(false)}>
                  <X size={24} />
                </button>
              </div>

              {/* CATEGORY LIST */}
              <div className="flex flex-col px-5 py-4 space-y-3">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/category/${category.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="py-3 text-lg font-medium text-black hover:text-red-500 transition border-b"
                  >
                    {getTranslatedValue(category.name, lang)}
                  </Link>
                ))}
              </div>
            </div>
          </>
        </div>

        {/* Mobile Header */}
        <div className="lg:hidden flex w-full items-center justify-between px-4 ">
          <Link href="/" className="flex items-center w-16">
            <Image
              src="/newsportalLogo.png"
              alt="logo"
              width={160}
              height={160}
            />
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label={s.title[lang]}
              className="px-1.5 mb-2 cursor-pointer hover:text-red-600"
            >
              <Search size={18} />
            </button>

            <button
              onClick={() => setOpen(true)}
              aria-label={c.title[lang]}
              className="px-1.5 mb-2 cursor-pointer hover:text-red-600"
            >
              <CalendarDays size={18} />
            </button>

            <button
              onClick={toggleLanguage}
              className="border-r border-gray-200 flex items-center gap-0.5 mb-2 hover:bg-gray-50 cursor-pointer"
            >
              <Globe size={16} />
              <span className="text-sm">{lang === "en" ? "বাং" : "En"}</span>
            </button>

            <div>
              {/* MENU BUTTON */}
              <button
                onClick={() => setIsOpen(true)}
                className="px-2 cursor-pointer hover:bg-gray-50"
              >
                <Menu size={22} />
              </button>

              {/* OVERLAY */}
              <div
                onClick={() => setIsOpen(false)}
                className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
                  isOpen ? "opacity-100 visible" : "opacity-0 invisible"
                }`}
              />

              {/* SIDEBAR */}
              <div
                className={`fixed top-0 right-0 h-full w-[300px] bg-white z-50 shadow-lg transform transition-transform duration-300 ${
                  isOpen ? "translate-x-0" : "translate-x-full"
                }`}
              >
                {/* HEADER */}
                <div className="flex items-center justify-between px-5 py-4 border-b">
                  <Image
                    src="/newsportalLogo.png"
                    alt="logo"
                    width={100}
                    height={100}
                  />
                  <button onClick={() => setIsOpen(false)}>
                    <X size={24} />
                  </button>
                </div>

                {/* CATEGORY LIST */}
                <div className="flex flex-col px-5 py-4 space-y-3">
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/category/${category.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="py-3 text-lg font-medium text-black hover:text-red-500 transition border-b"
                    >
                      {getTranslatedValue(category.name, lang)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </div>
  );
};

export default StickyBottomNav;
