import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/auth/logout-button";
import { Badge } from "@/components/ui/badge";

// Placeholder landing page for the Instructor role.
export default async function InstructorDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user!.id)
    .single();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
      <Badge className="bg-blue-500/10 text-blue-300">Instructor Dashboard (coming soon)</Badge>
      <h1 className="font-heading text-2xl font-bold">Welcome, {profile?.full_name}</h1>
      <p className="text-sm text-muted-foreground">Signed in as {user?.email} ({profile?.role})</p>
      <LogoutButton />
    </div>
  );
}
