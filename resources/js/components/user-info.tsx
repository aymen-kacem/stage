import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { type User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
}: {
    user: User | null;
    showEmail?: boolean;
}) {
    const getInitials = useInitials();

    if (!user) return null;

    return (
        <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 overflow-hidden rounded-xl border border-gray-100 dark:border-white/10 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10">
                <AvatarImage src={user?.avatar} alt={(user && user.name) || 'User'} className="object-cover" />
                <AvatarFallback className="rounded-xl bg-black text-white dark:bg-white dark:text-black font-black text-xs italic uppercase">
                    {getInitials((user && user.name) || 'U')}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-black text-gray-900 dark:text-white uppercase text-[11px] tracking-tight italic">
                    {user && user.name ? user.name : 'User'}
                </span>
                {showEmail && (
                    <span className="truncate text-[9px] font-black text-indigo-400 uppercase tracking-widest mt-0.5">
                        {user?.email}
                    </span>
                )}
            </div>
        </div>
    );
}
