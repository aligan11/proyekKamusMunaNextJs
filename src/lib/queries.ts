import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/** Jumlah entri per halaman katalog — selaras dengan paginasi Laravel (24). */
export const PAGE_SIZE = 24;

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  icon: true,
} satisfies Prisma.CategorySelect;

export const wordCardSelect = {
  id: true,
  categoryId: true,
  arabicText: true,
  latinText: true,
  meaning: true,
  description: true,
  exampleSentence: true,
  imagePath: true,
  audioPath: true,
  isTrending: true,
  category: { select: categorySelect },
} satisfies Prisma.VocabularySelect;

export type WordCard = Prisma.VocabularyGetPayload<{ select: typeof wordCardSelect }>;
export type CategoryItem = Prisma.CategoryGetPayload<{ select: typeof categorySelect }>;

export function getCategories(): Promise<CategoryItem[]> {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export function getPromoSlides() {
  return prisma.promoSlide.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
}

export type WordFilter = {
  q?: string;
  categoryId?: number;
  page?: number;
};

export async function getWords({ q, categoryId, page = 1 }: WordFilter) {
  const where: Prisma.VocabularyWhereInput = {};
  const term = q?.trim();

  // Pencarian pada arti, teks Arab, maupun transliterasi latin (scopeSearch Laravel).
  if (term) {
    where.OR = [
      { meaning: { contains: term } },
      { arabicText: { contains: term } },
      { latinText: { contains: term } },
    ];
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }

  const [total, items] = await Promise.all([
    prisma.vocabulary.count({ where }),
    prisma.vocabulary.findMany({
      where,
      select: wordCardSelect,
      orderBy: [{ isTrending: "desc" }, { meaning: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return {
    total,
    items,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

/** Kosakata trending secara acak untuk banner "Kata Hari Ini". */
export async function getTrending(limit = 7): Promise<WordCard[]> {
  const rows = await prisma.vocabulary.findMany({
    where: { isTrending: true },
    select: wordCardSelect,
    take: limit * 4,
  });
  return rows.sort(() => Math.random() - 0.5).slice(0, limit);
}

export function getWord(id: number): Promise<WordCard | null> {
  return prisma.vocabulary.findUnique({ where: { id }, select: wordCardSelect });
}

export function getRelated(
  categoryId: number,
  excludeId: number,
  limit = 8,
): Promise<WordCard[]> {
  return prisma.vocabulary.findMany({
    where: { categoryId, id: { not: excludeId } },
    select: wordCardSelect,
    orderBy: [{ isTrending: "desc" }, { meaning: "asc" }],
    take: limit,
  });
}
