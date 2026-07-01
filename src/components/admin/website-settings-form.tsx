"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { updateGeneralSettings } from "@/app/admin/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { GeneralSettings } from "@/lib/validations/site-settings";

export function WebsiteSettingsForm({ settings }: { settings: GeneralSettings }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    if (maintenanceMode) formData.set("maintenanceMode", "on");
    const result = await updateGeneralSettings(formData);
    setSubmitting(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setSuccess(true);
    router.refresh();
  }

  return (
    <form action={handleSubmit} className="glass flex flex-col gap-5 rounded-2xl p-6">
      {error && (
        <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-cyan-400/30 bg-cyan-500/10 text-cyan-200">
          <AlertDescription>Settings saved.</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="siteName">Site Name</Label>
          <Input id="siteName" name="siteName" defaultValue={settings.siteName} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tagline">Tagline</Label>
          <Input id="tagline" name="tagline" defaultValue={settings.tagline} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="contactEmail">Contact Email</Label>
          <Input id="contactEmail" name="contactEmail" type="email" defaultValue={settings.contactEmail} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="contactPhone">Contact Phone</Label>
          <Input id="contactPhone" name="contactPhone" defaultValue={settings.contactPhone} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Social Links</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="twitterUrl">X / Twitter</Label>
            <Input id="twitterUrl" name="twitterUrl" defaultValue={settings.twitterUrl} placeholder="https://x.com/..." />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="linkedinUrl">LinkedIn</Label>
            <Input id="linkedinUrl" name="linkedinUrl" defaultValue={settings.linkedinUrl} placeholder="https://linkedin.com/..." />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="instagramUrl">Instagram</Label>
            <Input id="instagramUrl" name="instagramUrl" defaultValue={settings.instagramUrl} placeholder="https://instagram.com/..." />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="facebookUrl">Facebook</Label>
            <Input id="facebookUrl" name="facebookUrl" defaultValue={settings.facebookUrl} placeholder="https://facebook.com/..." />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-white/10 p-4">
        <div>
          <p className="text-sm font-medium">Maintenance Mode</p>
          <p className="text-xs text-muted-foreground">Shows a maintenance banner to visitors when enabled.</p>
        </div>
        <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-fit bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Changes
      </Button>
    </form>
  );
}
