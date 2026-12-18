import assert from "node:assert/strict";
import test from "node:test";
import { supabaseRegistrationSchema } from "../src/lib/validation.ts";

const validRegistration = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: " ADA@example.org ",
  phone: "07700 900000",
  dateOfBirth: "1990-01-02",
  city: "London",
  postcode: "SE15 5RS",
  country: "England",
  regionId: "REG-BOROUGH",
  churchId: "CH-BOROUGH-01",
  consent: true,
  password: "Asecurepass123",
  confirmPassword: "Asecurepass123",
};

test("valid member registration normalizes the email and accepts matching credentials", () => {
  const result = supabaseRegistrationSchema.safeParse(validRegistration);

  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.email, "ada@example.org");
});

test("member registration rejects a malformed date of birth", () => {
  const result = supabaseRegistrationSchema.safeParse({
    ...validRegistration,
    dateOfBirth: "not-a-date",
  });

  assert.equal(result.success, false);
});

test("member registration requires matching passwords and consent", () => {
  const mismatchedPassword = supabaseRegistrationSchema.safeParse({
    ...validRegistration,
    confirmPassword: "another-password",
  });
  const missingConsent = supabaseRegistrationSchema.safeParse({
    ...validRegistration,
    consent: false,
  });

  assert.equal(mismatchedPassword.success, false);
  assert.equal(missingConsent.success, false);
});
