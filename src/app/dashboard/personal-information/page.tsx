import { UserCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PersonalInformationForm } from "@/components/dashboard/personal-information-form";
import { CertificatesList } from "@/components/dashboard/certificates-list";

export default async function PersonalInformationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: details }, { data: certificates }] = await Promise.all([
    supabase.from("profiles").select("full_name, avatar_url").eq("id", user!.id).single(),
    supabase.from("profile_details").select("*").eq("user_id", user!.id).maybeSingle(),
    supabase
      .from("certificates")
      .select("id, user_id, offering_id, title, certificate_url, verification_code, issued_at")
      .eq("user_id", user!.id)
      .order("issued_at", { ascending: false }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <UserCircle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Personal Information</h1>
          <p className="text-sm text-muted-foreground">Keep your profile and emergency details up to date.</p>
        </div>
      </div>

      <PersonalInformationForm
        userId={user!.id}
        fullName={profile?.full_name ?? ""}
        avatarUrl={profile?.avatar_url ?? null}
        phone={details?.phone ?? ""}
        address={details?.address ?? ""}
        emergencyContactName={details?.emergency_contact_name ?? ""}
        emergencyContactPhone={details?.emergency_contact_phone ?? ""}
        skills={details?.skills ?? []}
        experience={details?.experience ?? []}
      />

      <CertificatesList certificates={certificates ?? []} />
    </div>
  );
}
