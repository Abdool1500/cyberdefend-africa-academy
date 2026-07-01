import Link from "next/link";
import { Download, FileText, QrCode, Signature } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";

export default async function AdmissionLetterPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: enrollment }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user!.id).single(),
    supabase
      .from("enrollments")
      .select("offering_id, registered_at")
      .eq("user_id", user!.id)
      .order("registered_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  let courseTitle: string | null = null;
  let semester: string | null = null;
  if (enrollment) {
    const { data: offering } = await supabase
      .from("course_offerings")
      .select("semester, course_id")
      .eq("id", enrollment.offering_id)
      .single();
    if (offering) {
      semester = offering.semester;
      const { data: course } = await supabase.from("courses").select("title").eq("id", offering.course_id).single();
      courseTitle = course?.title ?? null;
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <FileText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Admission Letter</h1>
          <p className="text-sm text-muted-foreground">
            Your official CyberDefend Africa Academy admission confirmation.
          </p>
        </div>
      </div>

      {!enrollment ? (
        <div className="glass flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">
            You need to be registered for a course before we can generate your admission letter.
          </p>
          <Button asChild className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950">
            <Link href="/dashboard/course-registration">Go to Course Registration</Link>
          </Button>
        </div>
      ) : (
        <div className="glass-strong flex flex-col gap-6 rounded-2xl border-white/10 p-8">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="font-heading text-lg font-bold">CyberDefend Africa Academy</p>
              <p className="text-xs tracking-widest text-cyan-400 uppercase">Letter of Admission</p>
            </div>
            <FileText className="h-8 w-8 text-cyan-400/60" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Student</p>
              <p className="text-sm font-medium">{profile?.full_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Program</p>
              <p className="text-sm font-medium">{courseTitle}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Cohort</p>
              <p className="text-sm font-medium">{semester}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Registered</p>
              <p className="text-sm font-medium">
                {new Date(enrollment.registered_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <QrCode className="h-3.5 w-3.5 text-cyan-400" /> QR verification included
            </span>
            <span className="flex items-center gap-1.5">
              <Signature className="h-3.5 w-3.5 text-cyan-400" /> Digitally signed
            </span>
          </div>

          <Button
            asChild
            className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
          >
            <a href="/dashboard/admission-letter/pdf" download>
              <Download className="h-4 w-4" /> Download PDF
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
