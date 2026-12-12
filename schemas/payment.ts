import z from "zod";

export const createPaymentSchema = z.object({
    method: z.enum(["mehra", "online"]),
});
