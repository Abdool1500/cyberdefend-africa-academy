import { cookies } from "next/headers";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { PageTransition } from "@/components/shared/page-transition";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [cookieStore, supabase] = await Promise.all([cookies(), createClient()]);
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, avatar_url")
    .eq("id", user!.id)
    .single();

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <AdminSidebar />
      <SidebarInset>
        <AdminTopbar profile={profile} />
        <div className="flex flex-1 flex-col p-4 sm:p-6">
          <PageTransition>{children}</PageTransition>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
