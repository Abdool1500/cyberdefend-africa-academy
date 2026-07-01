import { Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { WebsiteSettingsForm } from "@/components/admin/website-settings-form";
import type { GeneralSettings } from "@/lib/validations/site-settings";

const DEFAULT_SETTINGS: GeneralSettings = {
  siteName: "CyberDefend Africa Academy",
  tagline: "Train. Certify. Defend.",
  contactEmail: "",
  contactPhone: "",
  twitterUrl: "",
  linkedinUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  maintenanceMode: false,
};

export default async function WebsiteSettingsPage() {
  const supabase = await createClient();

  const { data: row } = await supabase.from("site_settings").select("value").eq("key", "general").maybeSingle();
  const settings: GeneralSettings = { ...DEFAULT_SETTINGS, ...((row?.value as Partial<GeneralSettings>) ?? {}) };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Website Settings</h1>
          <p className="text-sm text-muted-foreground">General site configuration and contact details.</p>
        </div>
      </div>

      <WebsiteSettingsForm settings={settings} />
    </div>
  );
}
