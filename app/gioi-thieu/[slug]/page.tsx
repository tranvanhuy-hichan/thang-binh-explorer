import { notFound, redirect } from "next/navigation";
import { getPerson } from "@/lib/content";

export const dynamic = "force-dynamic";

/** Liên kết cũ của từng người: chuyển về trang Giới thiệu và mở hộp thoại. */
export default async function PersonPage({ params }: { params: Promise<{ slug: string }> }) {
  const person = await getPerson((await params).slug);
  if (!person) notFound();
  redirect(`/gioi-thieu?nguoi=${encodeURIComponent(person.slug)}`);
}
