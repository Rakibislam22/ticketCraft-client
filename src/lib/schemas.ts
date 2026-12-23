import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(80, 'Name must be 80 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  role: z.enum(['attendee', 'organizer'], {
    message: 'Select attendee or organizer.',
  }),
});

export const eventFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters.')
    .max(120, 'Title must be 120 characters or fewer.'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(5000, 'Description must be 5000 characters or fewer.'),
  category: z.enum([
    'music',
    'tech',
    'sports',
    'food',
    'art',
    'business',
    'education',
    'other',
  ]),
  venue: z
    .string()
    .trim()
    .min(2, 'Venue must be at least 2 characters.')
    .max(120),
  city: z
    .string()
    .trim()
    .min(2, 'City must be at least 2 characters.')
    .max(120),
  startsAtLocal: z.string().min(1, 'Start date and time are required.'),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val),
      'Enter a valid http(s) URL or leave empty.',
    ),
  priceDecimal: z
    .string()
    .trim()
    .refine((val) => {
      const n = Number(val);
      return val !== '' && Number.isFinite(n) && n >= 0;
    }, 'Enter a valid price (0 for free).'),
  totalSeats: z.coerce
    .number()
    .int()
    .min(1, 'At least 1 seat is required.')
    .max(100000, 'Maximum 100,000 seats.'),
  maxPerOrder: z.coerce
    .number()
    .int()
    .min(1, 'Minimum 1 per order.')
    .max(20, 'Maximum 20 per order.'),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type EventFormValues = z.infer<typeof eventFormSchema>;
