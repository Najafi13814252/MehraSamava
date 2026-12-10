import { z } from "zod"

export const questionSchema = z.object({
    id: z.string().optional(),
    text: z.string().trim().min(2, "متن سؤال را وارد کنید").max(300),
    options: z.array(z.string().trim().min(1, "همه‌ی گزینه‌ها را پر کنید").max(150)).length(4),
    correctIndex: z.number().int().min(0).max(3),
})

export const prizeSchema = z.object({
    id: z.string().optional(),
    title: z.string().trim().min(2, "عنوان جایزه را وارد کنید").max(150),
    description: z.string().trim().max(300).optional(),
    quantity: z.number().int().min(1).max(1000),
})

export const contestSchema = z
    .object({
        bookId: z.string().min(1, "کتاب را انتخاب کنید"),
        title: z.string().trim().min(2, "عنوان را وارد کنید").max(150),
        description: z.string().trim().max(1000).optional(),
        startsAt: z.coerce.date(),
        endsAt: z.coerce.date(),
        minScore: z.number().int().min(0).max(50),
        isActive: z.boolean(),
        questions: z.array(questionSchema).max(50),
        prizes: z.array(prizeSchema).min(1, "حداقل یک جایزه لازم است").max(30),
    })
    .refine((d) => d.endsAt > d.startsAt, {
        message: "زمان پایان باید بعد از شروع باشد",
        path: ["endsAt"],
    })

// نوع state فرم (تاریخ‌ها به‌صورت رشته‌ی datetime-local)
export type ContestFormValues = {
    bookId: string
    title: string
    description: string
    startsAt: string
    endsAt: string
    minScore: number
    isActive: boolean
    questions: { id?: string; text: string; options: string[]; correctIndex: number }[]
    prizes: { id?: string; title: string; description?: string; quantity: number }[]
}