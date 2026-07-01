"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StudentDetailDialog } from "@/components/admin/student-detail-dialog";

export type StudentRow = {
  id: string;
  fullName: string;
  email: string | null;
  enrollmentCount: number;
  joinedAt: string;
};

export function StudentManagementTable({ students }: { students: StudentRow[] }) {
  const [search, setSearch] = useState("");

  const filtered = students.filter((student) =>
    `${student.fullName} ${student.email ?? ""}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="relative max-w-sm">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students..."
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">No students found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Enrollments</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((student) => (
              <TableRow key={student.id} className="border-white/5">
                <TableCell className="font-medium">{student.fullName}</TableCell>
                <TableCell className="text-muted-foreground">{student.email ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{student.enrollmentCount}</TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(student.joinedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </TableCell>
                <TableCell>
                  <StudentDetailDialog
                    studentId={student.id}
                    studentName={student.fullName}
                    trigger={
                      <Button size="sm" variant="outline" className="border-white/15">
                        View
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
