import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import { type User } from '@/types';
import { Link, router } from '@inertiajs/react';
import { LogOut, Settings, User as UserIcon, ShieldAlert } from 'lucide-react';

interface UserMenuContentProps {
    user: User | null;
}

export function UserMenuContent({ user }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();

    if (!user) return null;

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <div className="p-2">
            <DropdownMenuLabel className="p-4 mb-2 bg-gray-50 dark:bg-white/5 rounded-2xl">
                <UserInfo user={user} showEmail={true} />
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-gray-100 dark:bg-white/5 my-2" />

            <DropdownMenuGroup className="space-y-1">
                <DropdownMenuItem asChild>
                    <Link
                        className="flex items-center gap-3 w-full p-4 rounded-xl font-black italic uppercase text-[10px] tracking-widest text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-white/5 transition-all outline-none"
                        href="/profile"
                        prefetch
                        onClick={cleanup}
                    >
                        <UserIcon className="h-4 w-4" />
                        My Profile
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link
                        className="flex items-center gap-3 w-full p-4 rounded-xl font-black italic uppercase text-[10px] tracking-widest text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-white/5 transition-all outline-none"
                        href={edit()}
                        as="button"
                        prefetch
                        onClick={cleanup}
                    >
                        <Settings className="h-4 w-4" />
                        Settings
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="bg-gray-100 dark:bg-white/5 my-2" />

            <DropdownMenuItem asChild>
                <Link
                    className="flex items-center gap-3 w-full p-4 rounded-xl font-black italic uppercase text-[10px] tracking-widest text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all outline-none"
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                >
                    <LogOut className="h-4 w-4" />
                    Log Out
                </Link>
            </DropdownMenuItem>
        </div>
    );
}
