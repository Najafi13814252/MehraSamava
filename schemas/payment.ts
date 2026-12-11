import { z } from "zod";

export const createPaymentSchema = z.object({
    bookId: z.string().min(1),
    method: z.literal("mehra"),
});