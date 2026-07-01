import { LogOut } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logout}>
      <Button type="submit" variant="outline" className={className ?? "border-white/15"}>
        <LogOut className="h-4 w-4" />
        Logout
      </Button>
    </form>
  );
}
