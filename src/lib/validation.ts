import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const ukPostcodeSchema = z
  .string()
  .trim()
  .regex(
    /^([A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}|GIR ?0AA)$/i,
    "Enter a valid UK postcode",
  )
  .transform((value) => value.toUpperCase());

export const ukPhoneSchema = z
  .string()
  .trim()
  .regex(
    /^(?:\+44\s?|0)(?:\d\s?){9,10}$/,
    "Enter a valid UK phone number",
  );

export const registrationSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z.email("Enter a valid email address"),
  phone: ukPhoneSchema,
  dateOfBirth: z.string().optional(),
  city: z.string().trim().min(1, "City is required").max(100),
  postcode: ukPostcodeSchema,
  country: z.enum(["England", "Scotland", "Wales", "Northern Ireland"]),
  regionId: z.string().min(1, "Select a region"),
  churchId: z.string().min(1, "Select a church"),
  consent: z.literal(true, { error: "Consent is required" }),
});

export const memberUpdateSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.email(),
  phone: ukPhoneSchema,
  city: z.string().trim().min(1).max(100),
  postcode: ukPostcodeSchema,
  country: z.enum(["England", "Scotland", "Wales", "Northern Ireland"]),
  status: z.enum(["Active", "Pending", "Inactive"]).optional(),
  churchId: z.string().optional(),
});
