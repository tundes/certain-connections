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
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address")),
  phone: ukPhoneSchema,
  dateOfBirth: z.iso.date("Enter a valid date of birth").optional(),
  city: z.string().trim().min(1, "City is required").max(100),
  postcode: ukPostcodeSchema,
  country: z.enum(["England", "Scotland", "Wales", "Northern Ireland"]),
  regionId: z.string().min(1, "Select a region"),
  churchId: z.string().min(1, "Select a church"),
  consent: z.literal(true, { error: "Consent is required" }),
});

export const supabaseRegistrationSchema = registrationSchema
  .extend({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .superRefine((value, context) => {
    if (value.password !== value.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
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

const featureLocationSchema = {
  regionId: z.string().min(1, "Select a region"),
  churchId: z.string().min(1, "Select a church"),
};

const isoDateSchema = z.iso.date("Enter a valid date");

export const createEventSchema = z.object({
  ...featureLocationSchema,
  title: z.string().trim().min(2).max(120),
  date: isoDateSchema,
  venue: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().max(500),
});

export const createNewcomerSchema = z.object({
  ...featureLocationSchema,
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.union([z.email(), z.literal("")]),
  phone: z.union([ukPhoneSchema, z.literal("")]),
  firstVisitDate: isoDateSchema,
  referralSource: z.string().trim().min(2).max(80),
  followUpConsent: z.literal("on").transform(() => true),
  stage: z.enum([
    "First-time Visitor",
    "Follow-up Required",
    "Contact Made",
    "Attending Regularly",
    "Interested in Membership",
    "Membership Process",
  ]),
});

export const createFollowUpSchema = z.object({
  ...featureLocationSchema,
  subject: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(1).max(160),
  dueDate: isoDateSchema,
  type: z.enum(["Call", "Visit", "Message", "Conversation"]),
  notes: z.string().trim().max(500),
});

export const createOutreachSchema = z.object({
  ...featureLocationSchema,
  name: z.string().trim().min(2).max(120),
  date: isoDateSchema,
  location: z.string().trim().min(2).max(120),
  peopleReached: z.coerce.number().int().min(0).max(10000),
  newConverts: z.coerce.number().int().min(0).max(10000),
  agreedFollowUps: z.coerce.number().int().min(0).max(10000),
}).superRefine((value, context) => {
  if (value.newConverts > value.peopleReached) {
    context.addIssue({
      code: "custom",
      path: ["newConverts"],
      message: "New converts cannot exceed people reached.",
    });
  }
  if (value.agreedFollowUps > value.peopleReached) {
    context.addIssue({
      code: "custom",
      path: ["agreedFollowUps"],
      message: "Follow-ups cannot exceed people reached.",
    });
  }
});

export const updateAdminFeatureStatusSchema = z.object({
  kind: z.enum(["events", "newcomers", "follow-ups"]),
  id: z.string().min(1),
  status: z.string().min(1).max(80),
});
