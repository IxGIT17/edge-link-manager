import { z } from 'zod'
import { sanitizeUrl, normalizeText } from './sanitize'

const urlSchema = z
  .string()
  .trim()
  .min(1, 'URL is required')
  .max(2048, 'URL is too long')
  .transform((val, ctx) => {
    const clean = sanitizeUrl(val)
    if (!clean) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid or unsupported URL' })
      return z.NEVER
    }
    return clean
  })

const titleSchema = z
  .string()
  .trim()
  .min(1, 'Title is required')
  .max(200, 'Title is too long')
  .transform(normalizeText)

const descriptionSchema = z
  .string()
  .max(1000, 'Description is too long')
  .transform((v) => normalizeText(v))
  .optional()
  .default('')

const categorySchema = z
  .string()
  .max(60, 'Category is too long')
  .transform(normalizeText)
  .optional()
  .default('General')

export const createLinkSchema = z.object({
  title: titleSchema,
  url: urlSchema,
  description: descriptionSchema,
  category: categorySchema,
  pinned: z.boolean().optional().default(false),
})

export const updateLinkSchema = z
  .object({
    title: titleSchema.optional(),
    url: urlSchema.optional(),
    description: z
      .string()
      .max(1000, 'Description is too long')
      .transform(normalizeText)
      .optional(),
    category: z.string().max(60).transform(normalizeText).optional(),
    pinned: z.boolean().optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, { message: 'No fields to update' })

export const pinSchema = z.object({
  pinned: z.boolean(),
})

export const searchQuerySchema = z.object({
  q: z.string().max(200).optional().default(''),
})

export const idParamSchema = z.object({
  id: z.string().uuid('Invalid id'),
})

export type CreateLinkSchema = z.infer<typeof createLinkSchema>
export type UpdateLinkSchema = z.infer<typeof updateLinkSchema>
