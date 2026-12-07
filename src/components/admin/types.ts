// Tipe bersama untuk panel admin.

export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  icon: string;
};

export type AdminWord = {
  id: number;
  categoryId: number;
  arabicText: string;
  latinText: string;
  meaning: string;
  description: string | null;
  exampleSentence: string | null;
  imagePath: string | null;
  audioPath: string | null;
  isTrending: boolean;
  category: AdminCategory | null;
};

export type WordFormValues = {
  categoryId: string;
  arabicText: string;
  latinText: string;
  meaning: string;
  description: string;
  exampleSentence: string;
  imagePath: string;
  audioPath: string;
  isTrending: boolean;
};

export const EMPTY_WORD_FORM: WordFormValues = {
  categoryId: "",
  arabicText: "",
  latinText: "",
  meaning: "",
  description: "",
  exampleSentence: "",
  imagePath: "",
  audioPath: "",
  isTrending: false,
};

// Sama dengan PAGE_SIZE pada lib/queries.ts (API /api/words memakai nilai ini),
// diduplikasi agar tidak mengimpor modul server (Prisma) ke bundle klien.
export const PAGE_SIZE = 24;
