"use client";

import { useRef, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Loader2, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { personalInfoSchema, type PersonalInfoInput } from "@/lib/validations/profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function uploadPath(userId: string, fileName: string) {
  const ext = fileName.split(".").pop();
  return `${userId}/avatar-${Date.now()}.${ext}`;
}

export function PersonalInformationForm({
  userId,
  fullName,
  avatarUrl,
  phone,
  address,
  emergencyContactName,
  emergencyContactPhone,
  skills,
  experience,
}: {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
} & Omit<PersonalInfoInput, "fullName">) {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState(avatarUrl);
  const [uploading, setUploading] = useState(false);
  const [skillDraft, setSkillDraft] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoInput>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: { fullName, phone, address, emergencyContactName, emergencyContactPhone, skills, experience },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "experience" });
  const currentSkills = useWatch({ control, name: "skills" });

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus(null);
    try {
      const path = uploadPath(userId, file.name);
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
        upsert: true,
      });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: data.publicUrl })
        .eq("id", userId);
      if (updateError) throw updateError;
      setPhotoUrl(data.publicUrl);
    } catch (err) {
      setStatus({ type: "error", text: err instanceof Error ? err.message : "Photo upload failed." });
    } finally {
      setUploading(false);
    }
  }

  function addSkill() {
    const value = skillDraft.trim();
    if (!value) return;
    if (!currentSkills.includes(value)) {
      setValue("skills", [...currentSkills, value]);
    }
    setSkillDraft("");
  }

  function removeSkill(skill: string) {
    setValue(
      "skills",
      currentSkills.filter((s) => s !== skill),
    );
  }

  async function onSubmit(values: PersonalInfoInput) {
    setStatus(null);
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name: values.fullName })
      .eq("id", userId);

    const { error: detailsError } = await supabase.from("profile_details").upsert({
      user_id: userId,
      phone: values.phone || null,
      address: values.address || null,
      emergency_contact_name: values.emergencyContactName || null,
      emergency_contact_phone: values.emergencyContactPhone || null,
      skills: values.skills,
      experience: values.experience,
    });

    if (profileError || detailsError) {
      setStatus({ type: "error", text: (profileError ?? detailsError)!.message });
      return;
    }
    setStatus({ type: "success", text: "Profile updated successfully." });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {status && (
        <Alert
          className={
            status.type === "success"
              ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }
        >
          <AlertDescription>{status.text}</AlertDescription>
        </Alert>
      )}

      <div className="glass flex items-center gap-5 rounded-2xl p-6">
        <div className="relative">
          <Avatar className="h-20 w-20 border-2 border-cyan-400/30">
            {photoUrl && <AvatarImage src={photoUrl} alt={fullName} />}
            <AvatarFallback className="bg-gradient-to-br from-cyan-500/30 to-blue-600/30 text-lg text-cyan-200">
              {initials(fullName)}
            </AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500 text-slate-950 hover:bg-cyan-400"
            aria-label="Change photo"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        </div>
        <div>
          <p className="text-sm font-medium">Profile Photo &amp; Passport Image</p>
          <p className="text-xs text-muted-foreground">JPG or PNG, used across your ID card and admission letter.</p>
        </div>
      </div>

      <div className="glass grid grid-cols-1 gap-5 rounded-2xl p-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" {...register("fullName")} />
          {errors.fullName && <p className="text-xs text-red-400">{errors.fullName.message}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register("phone")} placeholder="+234..." />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="address">Address</Label>
          <Input id="address" {...register("address")} placeholder="City, Country" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
          <Input id="emergencyContactName" {...register("emergencyContactName")} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
          <Input id="emergencyContactPhone" {...register("emergencyContactPhone")} />
        </div>
      </div>

      <div className="glass flex flex-col gap-3 rounded-2xl p-6">
        <Label>Skills</Label>
        <div className="flex flex-wrap gap-2">
          {currentSkills.map((skill) => (
            <span
              key={skill}
              className="flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300"
            >
              {skill}
              <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={skillDraft}
            onChange={(e) => setSkillDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
            placeholder="e.g. Nmap, Python, SIEM"
          />
          <Button type="button" variant="outline" className="border-white/15 shrink-0" onClick={addSkill}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
      </div>

      <div className="glass flex flex-col gap-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <Label>Experience</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-white/15"
            onClick={() => append({ title: "", company: "", years: "" })}
          >
            <Plus className="h-4 w-4" /> Add Entry
          </Button>
        </div>
        {fields.length === 0 && <p className="text-sm text-muted-foreground">No experience added yet.</p>}
        {fields.map((field, index) => (
          <div key={field.id} className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 p-4 sm:grid-cols-[1fr_1fr_auto_auto]">
            <Input placeholder="Title" {...register(`experience.${index}.title`)} />
            <Input placeholder="Company" {...register(`experience.${index}.company`)} />
            <Input placeholder="Years" className="sm:w-28" {...register(`experience.${index}.years`)} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove experience entry ${index + 1}`}
              className="text-red-400 hover:text-red-300"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </Button>
    </form>
  );
}
