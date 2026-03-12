import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link } from '@inertiajs/react';
import { Button } from './ui/button';
import { LayoutGrid, Bell, Search, Command } from 'lucide-react';
import { motion } from 'framer-motion';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 dark:border-white/5 bg-white/50 dark:bg-black/50 backdrop-blur-xl px-6 transition-all duration-300 group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4 sticky top-0 z-30">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-1 hover:bg-indigo-50 dark:hover:bg-white/5 transition-colors" />
                    <div className="h-4 w-[1px] bg-gray-200 dark:bg-white/10 mx-2 hidden md:block" />
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="rounded-xl hover:bg-indigo-50 dark:hover:bg-white/5 relative group">
                        <Bell size={18} className="text-gray-500 group-hover:text-indigo-500 transition-colors" />
                        <span className="absolute top-2 right-2 h-2 w-2 bg-indigo-500 rounded-full border-2 border-white dark:border-gray-950" />
                    </Button>
                </div>
            </div>
        </header>
    );
}
