"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import NewsForm, { newsToFormValues } from "@/app/components/admin/NewsForm";
import { getErrorMessage } from "@/utils/dateUtils";

export default function EditNews() {
  const { id } = useParams();
  const router = useRouter();

  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchNews = async () => {
      try {
        setLoading(true);
        setLoadError("");
        // /news/news/:id does not increase the view count
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/news/news/${id}`,
        );
        setNews(res.data);
      } catch (err) {
        console.error("FETCH NEWS ERROR:", err);
        const msg = getErrorMessage(err, "Could not load this news. Please try again.");
        setLoadError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [id]);

  const handleUpdate = async (formData) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You are not logged in. Please log in again.");
      router.push("/login");
      return false;
    }

    try {
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/news/${id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      toast.success(res.data?.message || "News updated successfully.");
      router.push("/admin/news");
      return false;
    } catch (err) {
      console.error("UPDATE NEWS ERROR:", err);
      if (err?.response?.status === 401) router.push("/login");
      toast.error(getErrorMessage(err, "Could not update the news. Please try again."));
      return false;
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto md:p-6 pt-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-3 grid md:grid-cols-2 gap-4">
            <Skeleton className="h-9" />
            <Skeleton className="h-9" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
          <Skeleton className="h-56" />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      </div>
    );
  }

  if (loadError || !news) {
    return (
      <div className="max-w-xl mx-auto p-10 text-center space-y-4">
        <p className="text-red-600">{loadError || "News not found."}</p>
        <Link href="/admin/news" className="underline text-sm">
          ← Back to news list
        </Link>
      </div>
    );
  }

  const images = Array.isArray(news.featuredImage)
    ? news.featuredImage
    : news.featuredImage
      ? [news.featuredImage]
      : [];

  return (
    <NewsForm
      key={news._id}
      isEdit
      initialValues={newsToFormValues(news)}
      initialImages={images}
      onSubmit={handleUpdate}
      submitLabel="Update News"
      submittingLabel="Updating..."
    />
  );
}
