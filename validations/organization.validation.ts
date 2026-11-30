import { z } from "zod";
import { emptyToUndefined } from "./common";

// Menerima URL absolut, path root (/...), maupun path relatif (images/logo.png)
// sesuai nilai yang tersimpan di database.
const logoUrlSchema = z
  .string()
  .trim()
  .min(1, "Logo wajib diisi")
  .max(255, "Logo terlalu panjang")
  .refine(
    (v) =>
      v.startsWith("/") ||
      /^https?:\/\/\S+$/i.test(v) ||
      /^[A-Za-z0-9._/-]+$/.test(v),
    "Format logo tidak valid"
  );

export const organizationQuerySchema = z.object({
    name: z.preprocess(emptyToUndefined, z.string().trim().max(150).optional()),
});

export const organizationBodySchema = z.object({
    name: z.string().trim().min(1).max(150),
    // Form memperbolehkan deskripsi kosong; kolom DB NOT NULL tapi bukan wajib terisi.
    description: z.string().trim(),
    vision: z.string().trim().nullish(),
    mission: z.string().trim().nullish(),
    email: z.string().trim().email().max(150),
    logo_url: logoUrlSchema,
});