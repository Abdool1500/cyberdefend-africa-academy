"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { courseSchema, offeringSchema } from "@/lib/validations/course";

export type ActionResult = { error: string } | { success: true };

export async function upsertCourse(courseId: string | null, formData: FormData): Promise<ActionResult> {
  const parsed = courseSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    tagline: formData.get("tagline") || undefined,
    description: formData.get("description") || undefined,
    duration: formData.get("duration") || undefined,
    level: formData.get("level") || undefined,
    certificateName: formData.get("certificateName") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const payload = {
    slug: parsed.data.slug,
    title: parsed.data.title,
    tagline: parsed.data.tagline ?? null,
    description: parsed.data.description ?? null,
    duration: parsed.data.duration ?? null,
    level: parsed.data.level ?? null,
    certificate_name: parsed.data.certificateName ?? null,
  };

  const { error } = courseId
    ? await supabase.from("courses").update(payload).eq("id", courseId)
    : await supabase.from("courses").insert(payload);
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(supabase, user.id, `${courseId ? "Updated" : "Created"} course: ${parsed.data.title}`, {
    targetTable: "courses",
    targetId: courseId ?? undefined,
  });

  revalidatePath("/admin/courses");
  return { success: true };
}

export async function upsertOffering(
  offeringId: string | null,
  courseId: string,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = offeringSchema.safeParse({
    semester: formData.get("semester"),
    credits: formData.get("credits"),
    capacity: formData.get("capacity") || undefined,
    status: formData.get("status"),
    startsOn: formData.get("startsOn") || undefined,
    endsOn: formData.get("endsOn") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const payload = {
    course_id: courseId,
    semester: parsed.data.semester,
    credits: parsed.data.credits,
    capacity: parsed.data.capacity ?? null,
    status: parsed.data.status,
    starts_on: parsed.data.startsOn || null,
    ends_on: parsed.data.endsOn || null,
  };

  const { error } = offeringId
    ? await supabase.from("course_offerings").update(payload).eq("id", offeringId)
    : await supabase.from("course_offerings").insert(payload);
  if (error) {
    return { error: error.message };
  }

  await logAdminAction(
    supabase,
    user.id,
    `${offeringId ? "Updated" : "Created"} offering: ${parsed.data.semester}`,
    { targetTable: "course_offerings", targetId: offeringId ?? undefined },
  );

  revalidatePath("/admin/courses");
  return { success: true };
}
