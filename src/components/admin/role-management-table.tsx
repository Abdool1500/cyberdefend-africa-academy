"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserCog } from "lucide-react";
import { changeUserRole } from "@/app/admin/roles/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { UserRole } from "@/types/database";

export type RoleManagementUser = {
  id: string;
  fullName: string;
  email: string | null;
  role: UserRole;
};

const ROLE_STYLES: Record<UserRole, string> = {
  student: "bg-cyan-500/10 text-cyan-300",
  instructor: "bg-blue-500/10 text-blue-300",
  administrator: "bg-violet-500/10 text-violet-300",
};

export function RoleManagementTable({ users, currentUserId }: { users: RoleManagementUser[]; currentUserId: string }) {
  const router = useRouter();
  const [pendingChange, setPendingChange] = useState<{ user: RoleManagementUser; newRole: UserRole } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmChange() {
    if (!pendingChange) return;
    setSubmitting(true);
    setError(null);
    const result = await changeUserRole(pendingChange.user.id, pendingChange.newRole);
    setSubmitting(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setPendingChange(null);
    router.refresh();
  }

  return (
    <div className="glass rounded-2xl p-6">
      <div className="mb-4 flex items-center gap-2">
        <UserCog className="h-5 w-5 text-violet-300" />
        <h2 className="font-heading text-base font-semibold">All Users</h2>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Change Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="border-white/5">
              <TableCell className="font-medium">
                {user.fullName}
                {user.id === currentUserId && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
              </TableCell>
              <TableCell className="text-muted-foreground">{user.email ?? "—"}</TableCell>
              <TableCell>
                <Badge className={ROLE_STYLES[user.role]}>{user.role}</Badge>
              </TableCell>
              <TableCell>
                <Select
                  disabled={user.id === currentUserId}
                  value={user.role}
                  onValueChange={(value) => setPendingChange({ user, newRole: value as UserRole })}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="instructor">Instructor</SelectItem>
                    <SelectItem value="administrator">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={pendingChange !== null} onOpenChange={(open) => !open && setPendingChange(null)}>
        <DialogContent className="glass-strong border-white/10 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Role Change</DialogTitle>
            <DialogDescription>
              Change {pendingChange?.user.fullName}&apos;s role from{" "}
              <span className="font-medium text-foreground">{pendingChange?.user.role}</span> to{" "}
              <span className="font-medium text-foreground">{pendingChange?.newRole}</span>?
            </DialogDescription>
          </DialogHeader>
          {error && (
            <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button variant="outline" className="border-white/15" onClick={() => setPendingChange(null)}>
              Cancel
            </Button>
            <Button
              disabled={submitting}
              onClick={confirmChange}
              className="bg-gradient-to-r from-violet-400 to-blue-500 text-slate-950 hover:opacity-90"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
