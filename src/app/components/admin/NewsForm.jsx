"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { localInputToISO, toDateTimeLocal } from "@/utils/dateUtils";

export const NEWS_CATEGORIES = [
  { bn: "বাংলাদেশ", en: "Bangladesh" },
  { bn: "বিশ্ব", en: "World" },
  { bn: "আন্তর্জাতিক", en: "International" },
  { bn: "রাজনীতি", en: "Politics" },
  { bn: "মতামত", en: "Opinion" },
  { bn: "জাতীয়", en: "National" },
  { bn: "বাণিজ্য", en: "Business" },
  { bn: "অর্থনীতি", en: "Economy" },
  { bn: "প্রযুক্তি", en: "Technology" },
  { bn: "বিজ্ঞান", en: "Science" },
  { bn: "খেলা", en: "Sports" },
  { bn: "বিনোদন", en: "Entertainment" },
  { bn: "লাইফস্টাইল", en: "Lifestyle" },
  { bn: "শিক্ষা", en: "Education" },
  { bn: "চাকরি", en: "Jobs" },
  { bn: "ধর্ম", en: "Religion" },
  { bn: "দুর্নীতি", en: "corruption" },
  { bn: "স্বাস্থ্য", en: "Health" },
  { bn: "পরিবেশ", en: "Environment" },
  { bn: "অপরাধ", en: "Crime" },
  { bn: "আইন ও আদালত", en: "Law & Court" },
  { bn: "গণমাধ্যম", en: "Media" },
  { bn: "প্রবাস", en: "Diaspora" },
];

export const EMPTY_NEWS_FORM = {
  title_bn: "",
  title_en: "",
  content_bn: "",
  content_en: "",
  writer_bn: "",
  writer_en: "",
  publishedAt: "", // "YYYY-MM-DDTHH:mm" local time (datetime-local value)
  status: "draft",
  tags: "",
  category_en: "",
  category_bn: "",
  isBreaking: 0,
  isBreakingTop: 0,
  isLatest: 0,
  isTrending: 0,
  isFeatured: 0,
};

const FLAGS = [
  { key: "isBreakingTop", label: "Breaking Top" },
  { key: "isBreaking", label: "Breaking" },
  { key: "isLatest", label: "Latest News" },
  { key: "isTrending", label: "Trending" },
  { key: "isFeatured", label: "Featured" },
];

const MAX_IMAGES = 5;
const MAX_IMAGE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Convert a news document from the API into form values. */
export const newsToFormValues = (data) => ({
  title_bn: data?.title?.bn || "",
  title_en: data?.title?.en || "",
  content_bn: data?.content?.bn || "",
  content_en: data?.content?.en || "",
  writer_bn: data?.writer?.bn || "",
  writer_en: data?.writer?.en || "",
  // local time, so the picker shows exactly what was picked before
  publishedAt: toDateTimeLocal(data?.publishedAt),
  status: data?.status || "draft",
  tags: Array.isArray(data?.tags) ? data.tags.join(", ") : "",
  category_en: data?.category?.en || "",
  category_bn: data?.category?.bn || "",
  isBreaking: Number(data?.isBreaking) === 1 ? 1 : 0,
  isBreakingTop: Number(data?.isBreakingTop) === 1 ? 1 : 0,
  isLatest: Number(data?.isLatest) === 1 ? 1 : 0,
  isTrending: Number(data?.isTrending) === 1 ? 1 : 0,
  isFeatured: Number(data?.isFeatured) === 1 ? 1 : 0,
});

/**
 * Shared form for creating and editing news.
 * `onSubmit(formData)` receives a ready-to-send FormData and must return a promise.
 * Return `true` from onSubmit to reset the form (used after create).
 */
export default function NewsForm({
  initialValues = EMPTY_NEWS_FORM,
  initialImages = [],
  isEdit = false,
  submitLabel,
  submittingLabel,
  onSubmit,
}) {
  const [form, setForm] = useState(initialValues);
  const [existingImages, setExistingImages] = useState(initialImages);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // free preview object URLs when the form unmounts
  const previewsRef = useRef(previews);
  previewsRef.current = previews;
  useEffect(
    () => () => previewsRef.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const setFlag = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleCategory = (e) => {
    const selected = NEWS_CATEGORIES.find((c) => c.en === e.target.value);
    setForm((prev) => ({
      ...prev,
      category_en: selected?.en || "",
      category_bn: selected?.bn || "",
    }));
  };

  const handleFileChange = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = null;
    if (!picked.length) return;

    const room = MAX_IMAGES - existingImages.length - files.length;
    if (room <= 0) {
      toast.error(`You can add up to ${MAX_IMAGES} images. Remove one first.`);
      return;
    }

    const valid = [];
    for (const file of picked) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`"${file.name}" is not supported. Use jpg, png or webp.`);
        continue;
      }
      if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        toast.error(`"${file.name}" is larger than ${MAX_IMAGE_MB} MB.`);
        continue;
      }
      valid.push(file);
    }

    if (valid.length > room) {
      toast.warning(`Only ${room} more image(s) allowed — extra images were skipped.`);
    }

    const accepted = valid.slice(0, room);
    setFiles((prev) => [...prev, ...accepted]);
    setPreviews((prev) => [...prev, ...accepted.map((f) => URL.createObjectURL(f))]);
  };

  const removeNewImage = (index) => {
    URL.revokeObjectURL(previews[index]);
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    if (!form.title_bn.trim()) return "Please write the Bangla title.";
    if (!form.content_bn.trim()) return "Please write the Bangla content.";
    if (!form.category_en || !form.category_bn) return "Please select a category.";

    if (form.publishedAt && !localInputToISO(form.publishedAt)) {
      return "The publish date is not valid. Please pick it again.";
    }
    if (form.status === "scheduled") {
      if (!form.publishedAt) return "Pick a date & time to schedule this news.";
      if (new Date(form.publishedAt) <= new Date()) {
        return "Schedule time is in the past. Choose a future time, or select 'Publish' to publish with this date.";
      }
    }
    if (!isEdit && existingImages.length + files.length === 0) {
      return "Please upload at least one image.";
    }
    return null;
  };

  const buildFormData = () => {
    const data = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      if (key === "publishedAt") return;
      data.append(key, value ?? "");
    });

    // send the exact moment the admin picked (with timezone)
    data.append("publishedAt", localInputToISO(form.publishedAt));

    if (isEdit) {
      data.append("imagesChanged", "1");
      existingImages.forEach((img) => data.append("existingImages", img));
    }
    files.forEach((file) => data.append("images", file));

    return data;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();

    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    try {
      setSubmitting(true);
      const shouldReset = await onSubmit(buildFormData());
      if (shouldReset) {
        previews.forEach((url) => URL.revokeObjectURL(url));
        setForm(EMPTY_NEWS_FORM);
        setFiles([]);
        setPreviews([]);
        setExistingImages([]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const dateHint =
    form.status === "scheduled"
      ? "The news will appear on the site at this exact date & time."
      : form.status === "published"
        ? form.publishedAt
          ? "The news will show exactly this date & time."
          : isEdit
            ? "No date picked — the saved publish date is kept (or the current time if it never had one)."
            : "No date picked — the current time will be used."
        : "Draft is not visible on the site. The picked date is kept for later.";

  return (
    <form onSubmit={handleSubmit} className="max-w-7xl mx-auto md:p-6 pt-10 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* LEFT */}
        <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
          <Input
            name="title_bn"
            value={form.title_bn}
            onChange={handleChange}
            placeholder="Title (Bangla) *"
          />
          <Input
            name="title_en"
            value={form.title_en}
            onChange={handleChange}
            placeholder="Title (English)"
          />
          <Textarea
            rows={8}
            name="content_bn"
            value={form.content_bn}
            onChange={handleChange}
            placeholder="Content (Bangla) *"
          />
          <Textarea
            rows={8}
            name="content_en"
            value={form.content_en}
            onChange={handleChange}
            placeholder="Content (English)"
          />
        </div>

        {/* RIGHT: images */}
        <div className="border p-4 col-span-1 rounded-sm bg-gray-50 space-y-3">
          <input
            type="file"
            id="news-images"
            className="hidden"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
          />
          <label
            htmlFor="news-images"
            className="block border border-dashed p-4 text-center cursor-pointer text-sm hover:bg-white"
          >
            Upload images
            <span className="block text-xs text-gray-500 mt-1">
              jpg / png / webp, max {MAX_IMAGE_MB} MB, up to {MAX_IMAGES}
            </span>
          </label>

          {existingImages.length > 0 && (
            <div>
              <p className="text-xs text-gray-600 mb-2">Current images</p>
              <div className="grid grid-cols-2 gap-2">
                {existingImages.map((img, i) => (
                  <div key={`existing-${img}-${i}`} className="relative">
                    <Image
                      alt="news image"
                      width={500}
                      height={500}
                      src={img}
                      className="h-20 w-full object-cover rounded-sm border"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(i)}
                      className="absolute top-1 right-1 text-xs bg-red-500 text-white px-2 rounded-sm"
                      aria-label="Remove image"
                    >
                      X
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {previews.length > 0 && (
            <div>
              {isEdit && <p className="text-xs text-gray-600 mb-2">New images</p>}
              <div className="grid grid-cols-2 gap-2">
                {previews.map((img, i) => (
                  <div key={img} className="relative">
                    <Image
                      alt="news image preview"
                      width={500}
                      height={500}
                      src={img}
                      unoptimized
                      className="h-20 w-full object-cover rounded-sm border"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(i)}
                      className="absolute top-1 right-1 text-xs bg-red-500 text-white px-2 rounded-sm"
                      aria-label="Remove image"
                    >
                      X
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isEdit && existingImages.length + files.length === 0 && (
            <p className="text-xs text-amber-600">
              This news has no image. Cards on the site will show a blank image.
            </p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* FLAGS */}
        <div className="border p-4 rounded-sm space-y-4">
          <h2 className="text-sm font-semibold">News Flags</h2>
          {FLAGS.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-sm">{label}</span>
              <div className="flex gap-3 text-sm">
                {[
                  { v: 1, t: "Yes" },
                  { v: 0, t: "No" },
                ].map(({ v, t }) => (
                  <label key={v} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name={key}
                      checked={form[key] === v}
                      onChange={() => setFlag(key, v)}
                    />
                    <span className="ml-1">{t}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* META */}
        <div className="border p-4 space-y-3 rounded-sm">
          <div className="md:flex items-center gap-2 space-y-2 md:space-y-0">
            <Input
              name="writer_bn"
              value={form.writer_bn}
              onChange={handleChange}
              placeholder="Writer Name (Bangla)"
            />
            <Input
              name="writer_en"
              value={form.writer_en}
              onChange={handleChange}
              placeholder="Writer Name (English)"
            />
          </div>

          <label className="block text-xs font-medium text-gray-600">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border px-3 py-2 text-sm rounded-sm"
          >
            <option value="draft">Draft</option>
            <option value="published">Publish</option>
            <option value="scheduled">Schedule</option>
          </select>

          <label className="block text-xs font-medium text-gray-600">
            Publish date & time
          </label>
          <div className="flex gap-2">
            <Input
              type="datetime-local"
              name="publishedAt"
              value={form.publishedAt}
              onChange={handleChange}
            />
            {form.publishedAt && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm((prev) => ({ ...prev, publishedAt: "" }))}
              >
                Clear
              </Button>
            )}
          </div>
          <p className="text-xs text-gray-500">{dateHint}</p>

          <label className="block text-xs font-medium text-gray-600">Category *</label>
          <select
            value={form.category_en}
            onChange={handleCategory}
            className="w-full border px-3 py-2 text-sm rounded-sm"
          >
            <option value="">Select category</option>
            {NEWS_CATEGORIES.map((c) => (
              <option key={c.en} value={c.en}>
                {c.bn}
              </option>
            ))}
          </select>

          <Input
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="Tags (comma separated)"
          />
        </div>
      </div>

      <Button type="submit" disabled={submitting} className="w-full py-5">
        {submitting ? submittingLabel : submitLabel}
      </Button>
    </form>
  );
}
