import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().trim().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  phone: z
    .string()
    .trim()
    .regex(/^01[0125][0-9]{8}$/, "رقم الهاتف المصري غير صحيح"),
  address: z.string().trim().min(5, "العنوان يجب أن يكون أوضح"),
  items: z.string().min(1, "السلة فارغة"),
  total: z.number().positive("إجمالي الطلب غير صحيح"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جداً"),
  email: z.string().trim().email("البريد الإلكتروني غير صحيح"),
  message: z.string().trim().min(5, "الرسالة قصيرة جداً"),
});