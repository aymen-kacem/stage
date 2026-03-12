import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useIsMobile } from '@/hooks/use-mobile';
import { ChevronsUpDown, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export function NavUser() {
    const { user } = useAuth();
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    if (!user || typeof user !== 'object') return null;

    return (
        <SidebarMenu className="mt-2">
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="h-16 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:border-indigo-500 hover:bg-white transition-all duration-300 group data-[state=open]:bg-white dark:data-[state=open]:bg-gray-900 shadow-sm"
                            data-test="sidebar-menu-button"
                        >
                            <div className="flex items-center gap-3 w-full">
                                <div className="relative">
                                    <UserInfo user={user} />
                                    <motion.div
                                        className="absolute -top-1 -right-1 h-3 w-3 bg-indigo-500 rounded-full border-2 border-white dark:border-gray-950 flex items-center justify-center"
                                        animate={{ scale: [1, 1.2, 1] }}
                                        transition={{ repeat: Infinity, duration: 2 }}
                                    >
                                        <Zap size={6} className="text-white fill-current" />
                                    </motion.div>
                                </div>
                                <div className="flex-1 text-left hidden group-data-[collapsible=icon]:hidden">
                                    <p className="text-xs font-black italic text-gray-900 dark:text-white truncate uppercase tracking-tighter leading-none">{user && user.name ? user.name : 'User'}</p>
                                </div>
                                <ChevronsUpDown className="ml-auto size-4 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                            </div>
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-[2rem] bg-white dark:bg-black border border-gray-100 dark:border-white/10 p-2 shadow-premium"
                        align="end"
                        side={
                            isMobile
                                ? 'bottom'
                                : state === 'collapsed'
                                    ? 'left'
                                    : 'bottom'
                        }
                    >
                        <UserMenuContent user={user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>

            <style dangerouslySetInnerHTML={{
                __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.1), 0 30px 60px -30px rgba(0,0,0,0.1);
                }
            `}} />
        </SidebarMenu>
    );
}
