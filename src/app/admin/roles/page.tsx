import { createClient } from "@/lib/supabase/server";
import { RoleManagementTable } from "@/components/admin/role-management-table";

export default async function RoleManagementPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .order("full_name", { ascending: true });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold">Role Management</h1>
        <p className="text-sm text-muted-foreground">
          Grant or revoke student, instructor, and administrator access.
        </p>
      </div>

      <RoleManagementTable
        users={(profiles ?? []).map((p) => ({ id: p.id, fullName: p.full_name, email: p.email, role: p.role }))}
        currentUserId={user!.id}
      />
    </div>
  );
}
