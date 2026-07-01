import { cookies } from "next/headers";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { PageTransition } from "@/components/shared/page-transition";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [cookieStore, supabase] = await Promise.all([cookies(), createClient()]);
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: notifications }] = await Promise.all([
    supabase.from("profiles").select("full_name, role, avatar_url").eq("id", user!.id).single(),
    supabase
      .from("notifications")
      .select("id, title, message, read_at, created_at")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <AppSidebar />
      <SidebarInset>
        <Topbar profile={profile} notifications={notifications ?? []} />
        <div className="flex flex-1 flex-col p-4 sm:p-6">
          <PageTransition>{children}</PageTransition>
        </div>
      </SidebarInset>
      <CommandPalette />
    </SidebarProvider>
  );
}
