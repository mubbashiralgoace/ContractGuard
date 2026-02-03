import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        <Header />
        <main className="dashboard-main bg-gray-50 p-4 sm:p-6">
          <div className="max-w-7xl mx-auto pb-8">
            {children}
          </div>
        </main> 
      </div>
    </div>
  );
}
