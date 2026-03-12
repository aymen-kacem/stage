import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    user_type: 'student' | 'club' | 'company' | 'sponsor' | 'publisher' | 'university';
    skills?: string[];
    video_cv_path?: string;
    xp?: number;
    university_id?: number;
    company_name?: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface Club {
    id: number;
    name: string;
    category?: string;
    logo?: string;
    banner_image?: string;
    university_id: number;
    university_name?: string;
    xp?: number;
    description?: string;
    bank_details?: string;
    created_at: string;
    updated_at: string;
    events_count?: number;
    members_count?: number;
    role_openings?: ClubRoleOpening[];
    events?: Event[];
    members?: (User & { pivot: { role: string; status: string } })[];
}

export interface ClubMember {
    id: number;
    user_id: number;
    club_id: number;
    role: 'president' | 'admin' | 'member';
    status: 'active' | 'pending' | 'banned';
    created_at: string;
    updated_at: string;
    user?: User;
    club?: Club;
}

export interface Post {
    id: number;
    author_id: number;
    author_type: string; // "App\\Models\\User" or "App\\Models\\Club"
    content: string;
    media_path?: string;
    media_type?: 'image' | 'video';
    opportunity_id?: number;
    offer?: Offer;
    created_at: string;
    updated_at: string;
    author: User | Club;
    likes: { id: number; user_id: number }[];
    comments: PostComment[];
    liked_by_current_user?: boolean;
}

export interface PostComment {
    id: number;
    post_id: number;
    user_id: number;
    user: User;
    content: string;
    created_at: string;
}

export interface ClubRoleOpening {
    id: number;
    club_id: number;
    title: string;
    description: string;
    status: 'open' | 'closed';
    created_at: string;
    updated_at: string;
}

export interface Offer {
    id: number;
    user_id: number;
    title: string;
    description: string;
    requirements?: string[];
    type: 'discount' | 'service' | 'internship' | 'job';
    price_salary?: string;
    valid_until: string;
    created_at: string;
    updated_at: string;
    match_score?: number;
}

export interface Badge {
    id: number;
    name: string;
    description: string;
    icon: string;
    type: 'student' | 'club';
    created_at: string;
}

export interface JobApplication {
    id: number;
    user_id: number;
    offer_id?: number;
    club_role_opening_id?: number;
    cv_path: string;
    motivation_letter?: string;
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
    created_at: string;
    user?: User;
    role_opening?: ClubRoleOpening;
}

export interface Event {
    id: number;
    host_id: number;
    host_type: string;
    host?: Club | User;
    title: string;
    description?: string;
    start_time: string;
    location?: string;
    ticket_price: number;
    max_capacity?: number;
    banner_image?: string;
    qr_code?: string;
    created_at: string;
    updated_at: string;
    attendees_count?: number;
}
