import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin min-h-svh">
      <AdminHeader />
      <main className="admin-wrap pt-10 pb-24 sm:pt-14">{children}</main>
    </div>
  );
}
