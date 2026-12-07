import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/api-guard";
import { prisma } from "@/lib/prisma";
import { formatZodError, wordInputSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/words/[id] — detail kosakata (publik).
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const wordId = parseId(id);

  if (!wordId) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  try {
    const word = await prisma.vocabulary.findUnique({
      where: { id: wordId },
      include: { category: true },
    });

    if (!word) {
      return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ data: word });
  } catch (error) {
    console.error("GET /api/words/[id] gagal:", error);
    return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}

// PUT/PATCH /api/words/[id] — perbarui kosakata (khusus admin).
export async function PUT(request: Request, { params }: RouteContext) {
  const guard = await requireAdmin("Akses ditolak. Hanya admin yang dapat mengubah kosakata.");
  if (!guard.ok) {
    return guard.response;
  }

  const { id } = await params;
  const wordId = parseId(id);
  if (!wordId) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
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
    const existing = await prisma.vocabulary.findUnique({
      where: { id: wordId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
    }

    const word = await prisma.vocabulary.update({
      where: { id: wordId },
      data: parsed.data,
      include: { category: true },
    });

    return NextResponse.json({ data: word });
  } catch (error) {
    console.error("PUT /api/words/[id] gagal:", error);
    return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}

export const PATCH = PUT;

// DELETE /api/words/[id] — hapus kosakata (khusus admin).
export async function DELETE(_request: Request, { params }: RouteContext) {
  const guard = await requireAdmin("Akses ditolak. Hanya admin yang dapat menghapus kosakata.");
  if (!guard.ok) {
    return guard.response;
  }

  const { id } = await params;
  const wordId = parseId(id);
  if (!wordId) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  try {
    const existing = await prisma.vocabulary.findUnique({
      where: { id: wordId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
    }

    await prisma.vocabulary.delete({ where: { id: wordId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/words/[id] gagal:", error);
    return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}
