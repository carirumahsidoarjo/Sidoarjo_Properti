import { DashboardNav } from '@/components/dashboard/DashboardNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#26211B] selection:bg-[#E7DEC8] selection:text-[#26211B]">
      <DashboardNav />
      <div className="pb-10">{children}</div>
    </div>
  );
}
