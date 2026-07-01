import { Download, IdCard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default async function GenerateIDCardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user!.id)
    .single();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("offering_id")
    .eq("user_id", user!.id)
    .order("registered_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let courseTitle = "Not yet registered";
  if (enrollment) {
    const { data: offering } = await supabase
      .from("course_offerings")
      .select("course_id")
      .eq("id", enrollment.offering_id)
      .single();
    if (offering) {
      const { data: course } = await supabase.from("courses").select("title").eq("id", offering.course_id).single();
      courseTitle = course?.title ?? courseTitle;
    }
  }

  const fullName = profile?.full_name ?? "Student";
  const studentId = user!.id.slice(0, 8).toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <IdCard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold">Generate ID Card</h1>
          <p className="text-sm text-muted-foreground">Your official CyberDefend Africa Academy student ID.</p>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="glass-strong flex w-full max-w-md flex-col gap-4 rounded-2xl border-white/10 bg-[#0b1220] p-6 text-white">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-cyan-400">CyberDefend Africa Academy</p>
            <p className="text-[10px] tracking-widest text-slate-400">STUDENT ID</p>
          </div>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 rounded-lg border border-cyan-400/30">
              {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={fullName} />}
              <AvatarFallback className="rounded-lg bg-cyan-900 text-cyan-100">{initials(fullName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-xs">
              <p className="mb-1 text-sm font-bold">{fullName}</p>
              <p className="text-slate-400">
                Department <span className="float-right font-semibold text-white">Cybersecurity Training</span>
              </p>
              <p className="text-slate-400">
                Course <span className="float-right font-semibold text-white">{courseTitle}</span>
              </p>
              <p className="text-slate-400">
                Student ID <span className="float-right font-semibold text-white">{studentId}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          asChild
          className="w-fit bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-90 glow-cyan"
        >
          <a href="/dashboard/generate-id-card/pdf" download>
            <Download className="h-4 w-4" /> Download ID Card (PDF)
          </a>
        </Button>
      </div>
    </div>
  );
}
