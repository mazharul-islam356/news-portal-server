"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { newsUrl } from "@/utils/newsHelpers";
import axios from "axios";
import { toast } from "sonner";
import Image from "next/image";
import { Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFullDateTime, getErrorMessage } from "@/utils/dateUtils";

const STATUS_STYLE = {
  published: "bg-green-100 text-green-700",
  scheduled: "bg-blue-100 text-blue-700",
  draft: "bg-gray-200 text-gray-700",
};

const statusLabel = (item) => {
  if (item.status === "draft") return "Draft";
  if (item.publishedAt && new Date(item.publishedAt) > new Date())
    return "Scheduled";
  return "Published";
};

const slugify = (str = "") =>
  str.toLowerCase().replace(/&/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

const categoriesList = [
  { name: { bn: "বাংলাদেশ", en: "Bangladesh" }, slug: "bangladesh" },
  { name: { bn: "বিশ্ব", en: "World" }, slug: "world" },
  { name: { bn: "আন্তর্জাতিক", en: "International" }, slug: "international" },
  { name: { bn: "রাজনীতি", en: "Politics" }, slug: "politics" },
  { name: { bn: "জাতীয়", en: "National" }, slug: "national" },
  { name: { bn: "দুর্নীতি", en: "Corruption" }, slug: "corruption" },
  { name: { bn: "মতামত", en: "Opinion" }, slug: "opinion" },
  { name: { bn: "বাণিজ্য", en: "Business" }, slug: "business" },
  { name: { bn: "অর্থনীতি", en: "Economy" }, slug: "economy" },
  { name: { bn: "প্রযুক্তি", en: "Technology" }, slug: "technology" },
  { name: { bn: "বিজ্ঞান", en: "Science" }, slug: "science" },
  { name: { bn: "খেলা", en: "Sports" }, slug: "sports" },
  { name: { bn: "বিনোদন", en: "Entertainment" }, slug: "entertainment" },
  { name: { bn: "লাইফস্টাইল", en: "Lifestyle" }, slug: "lifestyle" },
  { name: { bn: "শিক্ষা", en: "Education" }, slug: "education" },
  { name: { bn: "চাকরি", en: "Jobs" }, slug: "jobs" },
  { name: { bn: "ধর্ম", en: "Religion" }, slug: "religion" },
  { name: { bn: "স্বাস্থ্য", en: "Health" }, slug: "health" },
  { name: { bn: "পরিবেশ", en: "Environment" }, slug: "environment" },
  { name: { bn: "অপরাধ", en: "Crime" }, slug: "crime" },
  { name: { bn: "আইন ও আদালত", en: "Law & Court" }, slug: "law-court" },
  { name: { bn: "গণমাধ্যম", en: "Media" }, slug: "media" },
  { name: { bn: "প্রবাস", en: "Diaspora" }, slug: "diaspora" },
];

export default function NewsList() {
  const [allNews, setAllNews] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchNews = async () => {
    try {
      setLoading(true);
      // all=true -> drafts and scheduled news are included for the admin
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/news?all=true`,
      );
      setAllNews(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(getErrorMessage(error, "Could not load the news list."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const news =
    selectedCategory === "all"
      ? allNews
      : allNews.filter(
          (item) => slugify(item.category?.en || "") === selectedCategory,
        );

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You are not logged in. Please log in again.");
      return;
    }

    try {
      setDeletingId(id);
      const res = await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/news/${id}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success(res.data?.message || "News deleted successfully.");
      setAllNews((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(getErrorMessage(error, "Could not delete the news."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <select
          className="border px-3 py-2 rounded text-sm bg-white w-full md:w-auto"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">সব ক্যাটাগরি</option>
          {categoriesList.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name.bn}
            </option>
          ))}
        </select>

        <Link href="/admin/news/create">
          <button className="bg-red-700 text-white px-4 py-2 rounded w-full md:w-auto">
            + Add News
          </button>
        </Link>
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">SL</th>
              <th className="p-3">Image</th>
              <th className="p-3">Title</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Publish date</th>
              <th className="p-3">Views</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              [1, 2, 3, 4, 5].map((i) => (
                <tr key={i} className="border-t">
                  <td colSpan="8" className="p-3">
                    <Skeleton className="h-14 w-full" />
                  </td>
                </tr>
              ))
            ) : news.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-5 text-center text-gray-500">
                  No news found in this category.
                </td>
              </tr>
            ) : (
              news.map((item, index) => (
                <tr key={item._id || index} className="border-t">
                  <td className="pl-5">{index + 1}</td>

                  <td className="p-3">
                    <Image
                      src={item.featuredImage?.[0] || "/noimg.jpg"}
                      alt="news"
                      width={100}
                      height={70}
                      className="rounded-md"
                    />
                  </td>

                  <td className="p-3">{item.title?.bn}</td>

                  <td className="p-3">
                    <span className="px-2 py-1 text-xs rounded bg-teal-100 text-teal-700">
                      {typeof item.category === "object"
                        ? item.category?.bn || item.category?.en
                        : item.category}
                    </span>
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        STATUS_STYLE[statusLabel(item).toLowerCase()]
                      }`}
                    >
                      {statusLabel(item)}
                    </span>
                  </td>

                  <td className="p-3 text-xs text-gray-600 whitespace-nowrap">
                    {item.publishedAt
                      ? formatFullDateTime(item.publishedAt, "en")
                      : "—"}
                  </td>

                  <td className="p-3 text-sm text-gray-500">{item?.views ?? 0}</td>

                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={newsUrl(item)}>
                        <Eye size={18} />
                      </Link>

                      <Link href={`/admin/news/${item._id}`}>
                        <button className="px-3 py-1 text-xs border rounded">
                          Edit
                        </button>
                      </Link>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="px-3 py-1 text-xs bg-red-50 text-red-600 rounded">
                            Delete
                          </button>
                        </AlertDialogTrigger>

                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this news?</AlertDialogTitle>
                            <AlertDialogDescription>
                              &quot;{item.title?.bn}&quot; will be removed permanently. This cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>

                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              disabled={deletingId === item._id}
                              onClick={() => handleDelete(item._id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="md:hidden space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : news.length === 0 ? (
          <p className="text-center text-gray-500">No news found in this category.</p>
        ) : (
          news.map((item, index) => (
            <div
              key={item._id || index}
              className="bg-white border rounded-xl p-4 shadow-sm"
            >
              <div className="flex gap-3">
                <Image
                  src={item.featuredImage?.[0] || "/noimg.jpg"}
                  alt="news"
                  width={80}
                  height={60}
                  className="rounded-md object-cover"
                />

                <div className="flex-1">
                  <h2 className="text-sm font-semibold line-clamp-2">
                    {item.title?.bn}
                  </h2>

                  <p className="text-xs text-gray-500 mt-1">
                    {typeof item.category === "object"
                      ? item.category?.bn || item.category?.en
                      : item.category}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {statusLabel(item)}
                    {item.publishedAt
                      ? ` · ${formatFullDateTime(item.publishedAt, "en")}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex justify-between mt-3">
                <Link href={newsUrl(item)}>
                  <button className="text-xs text-blue-600 flex items-center gap-1">
                    <Eye size={14} /> View
                  </button>
                </Link>

                <div className="flex gap-2">
                  <Link href={`/admin/news/${item._id}`}>
                    <button className="text-xs px-2 py-1 border rounded">
                      Edit
                    </button>
                  </Link>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded">
                        {deletingId === item._id ? "Deleting..." : "Delete"}
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this news?</AlertDialogTitle>
                        <AlertDialogDescription>
                          &quot;{item.title?.bn}&quot; will be removed permanently. This cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(item._id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
