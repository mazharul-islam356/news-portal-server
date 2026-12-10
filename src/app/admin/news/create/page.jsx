"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import NewsForm from "@/app/components/admin/NewsForm";
import { getErrorMessage } from "@/utils/dateUtils";

export default function CreateNews() {
  const router = useRouter();

  const handleCreate = async (formData) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You are not logged in. Please log in again.");
      router.push("/login");
      return false;
    }

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/news`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      toast.success(res.data?.message || "News created successfully.");
      return true; // reset the form
    } catch (err) {
      console.error("CREATE NEWS ERROR:", err);
      if (err?.response?.status === 401) router.push("/login");
      toast.error(getErrorMessage(err, "Could not create the news. Please try again."));
      return false;
    }
  };

  return (
    <NewsForm
      onSubmit={handleCreate}
      submitLabel="Create News"
      submittingLabel="Saving..."
    />
  );
}
