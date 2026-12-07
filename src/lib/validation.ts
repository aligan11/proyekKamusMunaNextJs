import { z } from "zod";

// Teks opsional: string kosong / null / undefined dinormalkan menjadi null.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null));

const optionalUrl = optionalText(2048);

export const wordInputSchema = z.object({
  categoryId: z.coerce
    .number()
    .int()
    .positive({ message: "Kategori wajib dipilih." }),
  arabicText: z
    .string()
    .trim()
    .min(1, "Teks Arab wajib diisi.")
    .max(255),
  latinText: z
    .string()
    .trim()
    .min(1, "Transliterasi latin wajib diisi.")
    .max(255),
  meaning: z
    .string()
    .trim()
    .min(1, "Arti wajib diisi.")
    .max(255),
  description: optionalText(5000),
  exampleSentence: optionalText(5000),
  imagePath: optionalUrl,
  audioPath: optionalUrl,
  isTrending: z.boolean().optional().default(false),
});

export type WordInput = z.infer<typeof wordInputSchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1, "Nama kategori wajib diisi.").max(100),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi.")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  icon: z.string().trim().min(1).max(100).default("book-open"),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

/** Merapikan pesan error Zod menjadi peta field → pesan pertama. */
export function formatZodError(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}
