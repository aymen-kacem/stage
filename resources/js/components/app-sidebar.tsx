import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { useAuth } from '@/contexts/AuthContext';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BookOpen, Folder, LayoutGrid, FileText, Briefcase, Megaphone, Users, Video, Calendar, User, Search, Handshake, ShieldCheck, Zap, Activity, Building2, GraduationCap } from 'lucide-react';
import AppLogo from './app-logo';
import { motion } from 'framer-motion';

export function AppSidebar() {
    const { user } = useAuth();
    const userType = user?.user_type || 'student';

    const menuItems: Record<string, NavItem[]> = {
        student: [
            { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
            { title: 'Profile', href: '/profile', icon: User },
            { title: 'Career Hub', href: '/offers', icon: Briefcase },
            { title: 'Events', href: '/events', icon: Calendar },
            { title: 'My Applications', href: '/my-applications', icon: Activity },
            { title: 'Clubs', href: '/clubs', icon: Users },
            { title: 'Study Sessions', href: '/study-sessions', icon: BookOpen },
            { title: 'Courses', href: '/courses', icon: FileText },
            { title: 'Friends', href: '/friends', icon: Users },
            { title: 'Companies', href: '/companies', icon: Building2 },
            { title: 'Publishers', href: '/universities', icon: Megaphone },
        ],
        club: [
            { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
            { title: 'Club Management', href: `/clubs/dashboard`, icon: Folder },
            { title: 'Members', href: '/clubs/members', icon: Users },
            { title: 'Announcements', href: '/announcements', icon: Calendar },
            { title: 'Offers', href: '/offers', icon: Megaphone },
        ],
        company: [
            { title: 'Dashboard', href: '/company/dashboard', icon: LayoutGrid },
            { title: 'Talent Pool', href: '/company/talent-pool', icon: Users },
            { title: 'Job Postings', href: '/company/job-postings', icon: FileText },
            { title: 'Sponsorships', href: '/company/sponsorships', icon: Megaphone },
            { title: 'Browse Clubs', href: '/clubs', icon: Search },
        ],
        sponsor: [
            { title: 'Dashboard', href: '/sponsor/dashboard', icon: LayoutGrid },
            { title: 'Market Offers', href: '/offers', icon: Megaphone },
            { title: 'Sponsorships', href: '/company/sponsorships', icon: Handshake },
            { title: 'Browse Clubs', href: '/clubs', icon: Search },
        ],
        publisher: [
            { title: 'Publisher Hub', href: '/university/dashboard', icon: LayoutGrid },
            { title: 'Talent Pool', href: '/university/talent-pool', icon: Users },
            { title: 'Career Postings', href: '/university/job-postings', icon: FileText },
            { title: 'Events Management', href: '/university/events', icon: Calendar },
            { title: 'Campus Hub', href: '/clubs', icon: Search },
        ],
        university: [
            { title: 'Institutional Suite', href: '/university/dashboard', icon: LayoutGrid },
            { title: 'Talent Access', href: '/university/talent-pool', icon: Users },
            { title: 'Career Postings', href: '/university/job-postings', icon: FileText },
            { title: 'Events Management', href: '/university/events', icon: Calendar },
            { title: 'Campus Hub', href: '/clubs', icon: Search },
        ]
    };

    const currentNavItems = menuItems[userType as keyof typeof menuItems] || menuItems.student;

    return (
        <Sidebar collapsible="icon" className="border-r border-gray-100 dark:border-gray-800/50 bg-white dark:bg-black group-data-[collapsible=icon]:w-[80px] transition-all duration-500">
            <SidebarHeader className="p-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 overflow-hidden"
                >
                    <div className="h-10 w-10 min-w-[40px] bg-black dark:bg-white rounded-xl flex items-center justify-center shadow-lg transition-transform group-data-[collapsible=icon]:rotate-12">
                        <Zap size={20} className="text-white dark:text-black fill-current" />
                    </div>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden whitespace-nowrap">
                        <span className="text-sm font-black italic tracking-tighter uppercase leading-none text-gray-900 dark:text-white">Campus Nexus</span>
                    </div>
                </motion.div>
            </SidebarHeader>

            <SidebarContent className="px-4 py-8">
                <NavMain items={currentNavItems} />
            </SidebarContent>

            <SidebarFooter className="p-4 border-t border-gray-50 dark:border-white/5">
                <NavUser />
            </SidebarFooter>

            <style dangerouslySetInnerHTML={{
                __html: `
                [data-sidebar="sidebar"] {
                    --sidebar-background: transparent;
                }
                .sidebar-menu-button {
                    height: 52px !important;
                    border-radius: 16px !important;
                    margin-bottom: 4px !important;
                    font-weight: 800 !important;
                    text-transform: uppercase !important;
                    letter-spacing: -0.02em !important;
                    font-style: italic !important;
                    font-size: 11px !important;
                    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
                }
                .sidebar-menu-button:hover {
                    background-color: rgba(79, 70, 229, 0.05) !important;
                    color: #4f46e5 !important;
                    transform: translateX(4px);
                }
                .sidebar-menu-button[data-active="true"] {
                    background-color: black !important;
                    color: white !important;
                    box-shadow: 0 10px 20px -5px rgba(0,0,0,0.3) !important;
                }
                .dark .sidebar-menu-button[data-active="true"] {
                    background-color: white !important;
                    color: black !important;
                }
            `}} />
        </Sidebar>
    );
}
