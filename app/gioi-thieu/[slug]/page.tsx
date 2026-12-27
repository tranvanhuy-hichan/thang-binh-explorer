import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPerson } from "@/shared/content/content.model";
import { getT } from "@/shared/i18n/server";
import { SITE_URL } from "@/shared/lib/site-url";
import About from "../(list)/page";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

/* Địa chỉ riêng của từng người để máy tìm kiếm thấy được: vẫn là trang Giới thiệu, mở sẵn hộp thoại của người đó. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const person = await getPerson((await params).slug);
  if (!person) return {};
  return {
    title: t("{name} · Thăng Bình Quê Tôi", { name: person.name }),
    description: person.summary,
    alternates: { canonical: `${SITE_URL}/gioi-thieu/${person.slug}` },
  };
}

export default async function PersonPage({ params }: Props) {
  const person = await getPerson((await params).slug);
  if (!person) notFound();
  return <About />;
}
