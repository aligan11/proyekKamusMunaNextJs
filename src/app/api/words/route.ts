import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/api-guard";
import { getWords } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { formatZodError, wordInputSchema } from "@/lib/validation";

// GET /api/words — daftar kosakata (publik) dengan pencarian, filter, paginasi.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q") ?? undefined;
    const categoryParam = searchParams.get("category");
    const pageParam = Number(searchParams.get("page") ?? "1");

    const categoryId = categoryParam ? Number(categoryParam) : undefined;
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

    const result = await getWords({
      q,
      categoryId: categoryId && Number.isFinite(categoryId) ? categoryId : undefined,
      page,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/words gagal:", error);
    return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}

// POST /api/words — buat kosakata baru (khusus admin).
export async function POST(request: Request) {
  const guard = await requireAdmin("Akses ditolak. Hanya admin yang dapat menambah kosakata.");
  if (!guard.ok) {
    return guard.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = wordInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data tidak valid.", fields: formatZodError(parsed.error) },
      { status: 400 },
    );
  }

  try {
    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Data tidak valid.", fields: { categoryId: "Kategori tidak ditemukan." } },
        { status: 400 },
      );
    }

    const word = await prisma.vocabulary.create({
      data: parsed.data,
      include: { category: true },
    });

    return NextResponse.json({ data: word }, { status: 201 });
  } catch (error) {
    console.error("POST /api/words gagal:", error);
    return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}
