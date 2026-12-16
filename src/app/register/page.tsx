import { dataStore } from "@/lib/data-store";
import { RegistrationForm } from "@/features/registration/registration-form";

export default function RegisterPage() {
  return (
    <RegistrationForm
      regions={dataStore.listRegions()}
      churches={dataStore.listChurches()}
    />
  );
}
