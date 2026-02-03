import Sidebar from "@/components/dashboard/Sidebar";
import { CommandMenu } from "@/components/dashboard/CommandMenu";
import { AmbientBackground } from "@/components/dashboard/AmbientBackground";
import DashboardMain from "@/components/dashboard/DashboardMain";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex relative">
            {/* Global Ambient Background */}
            <AmbientBackground />

            {/* Global Command Palette */}
            <CommandMenu />

            <Sidebar />

            {/* Main Content Area with Dynamic Padding */}
            <DashboardMain>
                {children}
            </DashboardMain>
        </div>
    );
}
