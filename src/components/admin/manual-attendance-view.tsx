"use client";

import { useEffect, useState } from "react";
import { Loader2, QrCode } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { markAttendance } from "@/app/admin/attendance/actions";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types/database";

export type SessionOption = {
  id: string;
  label: string;
  offeringId: string;
};

type StudentAttendance = {
  userId: string;
  fullName: string;
  status: AttendanceStatus | null;
};

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; activeClass: string }[] = [
  { value: "present", label: "Present", activeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40" },
  { value: "late", label: "Late", activeClass: "bg-amber-500/20 text-amber-300 border-amber-400/40" },
  { value: "absent", label: "Absent", activeClass: "bg-red-500/20 text-red-300 border-red-400/40" },
];

export function ManualAttendanceView({ sessions }: { sessions: SessionOption[] }) {
  const supabase = createClient();
  const [selectedSessionId, setSelectedSessionId] = useState<string>(sessions[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<StudentAttendance[]>([]);
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedSessionId) return;
    const session = sessions.find((s) => s.id === selectedSessionId);
    if (!session) return;

    async function load() {
      setLoading(true);
      const [{ data: enrollments }, { data: attendance }] = await Promise.all([
        supabase.from("enrollments").select("user_id").eq("offering_id", session!.offeringId),
        supabase.from("attendance_records").select("user_id, status").eq("session_id", selectedSessionId),
      ]);
      const userIds = [...new Set((enrollments ?? []).map((e) => e.user_id))];
      const { data: profiles } =
        userIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", userIds) : { data: [] };
      const statusByUser = new Map((attendance ?? []).map((a) => [a.user_id, a.status]));
      setStudents(
        (profiles ?? []).map((p) => ({
          userId: p.id,
          fullName: p.full_name,
          status: statusByUser.get(p.id) ?? null,
        })),
      );
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sessions` is stable prop data, re-fetch only on session change
  }, [selectedSessionId]);

  async function handleMark(studentId: string, status: AttendanceStatus) {
    setSavingUserId(studentId);
    const result = await markAttendance(selectedSessionId, studentId, status);
    setSavingUserId(null);
    if (!("error" in result)) {
      setStudents((prev) => prev.map((s) => (s.userId === studentId ? { ...s, status } : s)));
    }
  }

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <QrCode className="h-5 w-5 text-violet-300" />
        <h2 className="font-heading text-base font-semibold">Manual Attendance</h2>
      </div>

      <Select value={selectedSessionId} onValueChange={setSelectedSessionId}>
        <SelectTrigger className="w-full sm:w-80">
          <SelectValue placeholder="Select a class session" />
        </SelectTrigger>
        <SelectContent>
          {sessions.map((session) => (
            <SelectItem key={session.id} value={session.id}>
              {session.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-violet-300" />
        </div>
      ) : students.length === 0 ? (
        <p className="text-sm text-muted-foreground">No students enrolled in this session&apos;s course.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {students.map((student) => (
            <div key={student.userId} className="flex items-center justify-between rounded-xl border border-white/10 p-3">
              <p className="text-sm font-medium">{student.fullName}</p>
              <div className="flex gap-1.5">
                {STATUS_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    size="sm"
                    variant="outline"
                    disabled={savingUserId === student.userId}
                    onClick={() => handleMark(student.userId, option.value)}
                    className={cn("border-white/15", student.status === option.value && option.activeClass)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
