"use client";

import { useActionState, useRef, useState } from "react";
import { registerMemberAction } from "@/app/actions/membership";
import { Logo } from "@/app/components/logo";
import { Icon } from "@/app/components/icons";
import type { Church, Member, Region } from "@/types";

const initialState: {
  member?: Member;
  submitted?: { firstName: string; email: string };
  message?: string;
  errors?: Record<string, string[]>;
} = {};

export function RegistrationForm({
  regions,
  churches,
  supabaseEnabled = false,
}: {
  regions: Region[];
  churches: Church[];
  supabaseEnabled?: boolean;
}) {
  const [step, setStep] = useState(1);
  const [consent, setConsent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    email: "",
    phone: "",
    city: "",
    postcode: "",
    country: "England",
    regionId: "",
    churchId: "",
    password: "",
    confirmPassword: "",
  });
  const [state, formAction, pending] = useActionState(
    async (_state: typeof initialState, formData: FormData) => registerMemberAction(formData),
    initialState,
  );

  const availableChurches = churches.filter((church) => church.regionId === values.regionId);
  const titles = ["Personal details", "Contact information", "Your location", "Select your church", "Review & submit"];

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === "regionId" ? { churchId: "" } : {}),
    }));
  }

  function continueToNextStep() {
    if (formRef.current?.reportValidity()) {
      setStep((current) => Math.min(5, current + 1));
    }
  }

  if (state.member || state.submitted) {
    const firstName = state.member?.firstName ?? state.submitted?.firstName ?? "there";
    return (
      <main className="registration-shell success-shell">
        <div className="registration-logo"><Logo /></div>
        <section className="success-card">
          <div className="success-icon"><Icon className="size-[34px]" name="check" /></div>
          <p className="eyebrow">{state.member ? "Registration complete" : "Registration submitted"}</p>
          <h1>Welcome to the family, {firstName}.</h1>
          {state.member ? (
            <>
              <p>Your member profile has been created and sent to {state.member.church} for confirmation.</p>
              <div className="membership-ticket">
                <span>Your membership ID</span><strong>{state.member.id}</strong>
                <small>Keep this number safe for future reference</small>
              </div>
            </>
          ) : (
            <p>
              {`We sent a confirmation link to ${state.submitted?.email}. After confirming your email, your church administrator must approve your membership before you can sign in.`}
            </p>
          )}
          <a data-testid="return-to-sign-in" className="button button-primary button-full" href="/login">Return to sign in</a>
        </section>
      </main>
    );
  }

  return (
    <main className="registration-shell">
      <div className="registration-logo"><Logo /></div>
      <a className="close-registration" href="/login" aria-label="Close registration">×</a>
      <form className="registration-card" action={formAction} ref={formRef}>
        <div className="registration-heading">
          <p className="eyebrow">Member registration</p>
          <h1>{titles[step - 1]}</h1>
          <p>Step {step} of 5 · {step === 5 ? "Check everything looks right before submitting." : "Tell us a little about yourself."}</p>
        </div>
        <div className="stepper" aria-label={`Step ${step} of 5`}>
          {[1, 2, 3, 4, 5].map((item) => (
            <span className={item <= step ? "active" : ""} key={item}>
              <i>{item < step ? "✓" : item}</i><b />
            </span>
          ))}
        </div>
        <div className="registration-body">
          {step === 1 && (
            <div className="form-grid">
              <label className="field"><span>First name <b>*</b></span><input data-testid="register-first-name" name="firstName" value={values.firstName} onChange={(event) => update("firstName", event.target.value)} required /></label>
              <label className="field"><span>Last name <b>*</b></span><input data-testid="register-last-name" name="lastName" value={values.lastName} onChange={(event) => update("lastName", event.target.value)} required /></label>
              <label className="field"><span>Date of birth (optional)</span><input data-testid="register-date-of-birth" name="dateOfBirth" type="date" value={values.dateOfBirth} onChange={(event) => update("dateOfBirth", event.target.value)} /></label>
            </div>
          )}
          {step === 2 && (
            <div className="form-grid">
              <label className="field"><span>Email address <b>*</b></span><input data-testid="register-email" name="email" type="email" value={values.email} onChange={(event) => update("email", event.target.value)} required /></label>
              <label className="field"><span>Phone number <b>*</b></span><input data-testid="register-phone" name="phone" type="tel" value={values.phone} onChange={(event) => update("phone", event.target.value)} placeholder="07700 900000" required /></label>
              {supabaseEnabled && (
                <>
                  <label className="field">
                    <span>Password <b>*</b></span>
                    <input data-testid="register-password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={(event) => update("password", event.target.value)} minLength={8} required />
                    {state.errors?.password?.[0] && <small role="alert">{state.errors.password[0]}</small>}
                  </label>
                  <label className="field">
                    <span>Confirm password <b>*</b></span>
                    <input data-testid="register-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} required />
                    {state.errors?.confirmPassword?.[0] && <small role="alert">{state.errors.confirmPassword[0]}</small>}
                  </label>
                </>
              )}
            </div>
          )}
          {step === 3 && (
            <div className="form-grid">
              <label className="field"><span>City <b>*</b></span><input data-testid="register-city" name="city" value={values.city} onChange={(event) => update("city", event.target.value)} required /></label>
              <label className="field"><span>Postcode <b>*</b></span><input data-testid="register-postcode" name="postcode" value={values.postcode} onChange={(event) => update("postcode", event.target.value.toUpperCase())} placeholder="SE15 5RS" required /></label>
              <label className="field"><span>UK country <b>*</b></span><select data-testid="register-country" name="country" value={values.country} onChange={(event) => update("country", event.target.value)}><option>England</option><option>Scotland</option><option>Wales</option><option>Northern Ireland</option></select></label>
            </div>
          )}
          {step === 4 && (
            <div className="form-grid">
              <label className="field"><span>Select Region <b>*</b></span>
                <select data-testid="register-region" name="regionId" value={values.regionId} onChange={(event) => update("regionId", event.target.value)} required>
                  <option value="">Select a region</option>
                  {regions.filter((region) => churches.some((church) => church.regionId === region.id)).map((region) => <option value={region.id} key={region.id}>{region.name}</option>)}
                </select>
              </label>
              <label className="field"><span>Select Your Church <b>*</b></span>
                <select data-testid="register-church" name="churchId" value={values.churchId} onChange={(event) => update("churchId", event.target.value)} disabled={!values.regionId} required>
                  <option value="">Select your church</option>
                  {availableChurches.map((church) => <option value={church.id} key={church.id}>{church.name}</option>)}
                </select>
              </label>
            </div>
          )}
          {step === 5 && (
            <div className="review-list">
              <input name="firstName" type="hidden" value={values.firstName} />
              <input name="lastName" type="hidden" value={values.lastName} />
              <input name="dateOfBirth" type="hidden" value={values.dateOfBirth} />
              <input name="email" type="hidden" value={values.email} />
              <input name="phone" type="hidden" value={values.phone} />
              <input name="city" type="hidden" value={values.city} />
              <input name="postcode" type="hidden" value={values.postcode} />
              <input name="country" type="hidden" value={values.country} />
              <input name="regionId" type="hidden" value={values.regionId} />
              <input name="churchId" type="hidden" value={values.churchId} />
              {supabaseEnabled && (
                <>
                  <input name="password" type="hidden" value={values.password} />
                  <input name="confirmPassword" type="hidden" value={values.confirmPassword} />
                </>
              )}
              {state.errors?.password?.[0] && <p role="alert" className="field small">{state.errors.password[0]}</p>}
              {state.errors?.confirmPassword?.[0] && <p role="alert" className="field small">{state.errors.confirmPassword[0]}</p>}
              {[["Personal details", `${values.firstName} ${values.lastName}`], ["Contact information", `${values.email} · ${values.phone}`], ["Location", `${values.city}, ${values.postcode} · ${values.country}`], ["Selected church", churches.find((church) => church.id === values.churchId)?.name ?? ""]].map(([label, value], index) => (
                <div className="review-row" key={label}>
                  <div><span>{label}</span><strong>{value}</strong></div>
                  <button type="button" onClick={() => setStep(index + 1)}>Edit</button>
                </div>
              ))}
              <label className="consent">
                <input data-testid="register-consent" name="consent" type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
                <span>I confirm that the details provided are accurate and consent to their use for church membership administration.</span>
              </label>
            </div>
          )}
          {state.message && <p role="alert" className="field small">{state.message}</p>}
        </div>
        <footer className="registration-actions">
          {step > 1 ? (
            <button type="button" className="button button-ghost" onClick={() => setStep((current) => current - 1)}><Icon className="size-[18px]" name="arrow" /> Back</button>
          ) : (
            <a className="button button-ghost" href="/login">Cancel</a>
          )}
          {step < 5 ? (
            <button data-testid="register-continue" type="button" className="button button-primary" onClick={continueToNextStep}>Continue <Icon className="size-[18px]" name="arrow" /></button>
          ) : (
            <button data-testid="register-submit" type="submit" className="button button-primary" disabled={pending || !consent}>Submit registration <Icon className="size-[18px]" name="check" /></button>
          )}
        </footer>
      </form>
      <p className="secure-caption">Secure member registration · Your privacy matters</p>
    </main>
  );
}
