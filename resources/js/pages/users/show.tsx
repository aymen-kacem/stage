import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Calendar, Mail, User, Video, Code, ChevronLeft, MessageSquare, Newspaper, Loader2 } from 'lucide-react';
import axios from 'axios';
import PostCard from '@/components/feed/PostCard';

export default function UserShow({ id }: { id: string }) {
    const { token, user } = useAuth();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [posts, setPosts] = useState<any[]>([]);
    const [postsLoading, setPostsLoading] = useState(false);
    
    // Hooks must be at the top level
    const [isFollowed, setIsFollowed] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);

    useEffect(() => {
        if (profile) {
            setIsFollowed(profile.is_followed);
        }
    }, [profile]);

    useEffect(() => {
        if (!id || !token) return;

        setLoading(true);
        axios.get(`/api/profile/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setProfile(res.data);
                setLoading(false);
                fetchPosts(res.data.id);
            })
            .catch(err => {
                console.error('Failed to fetch profile', err);
                setError('User not found or access restricted.');
                setLoading(false);
            });
    }, [id, token]);

    const fetchPosts = async (authorId: number) => {
        setPostsLoading(true);
        try {
            const response = await axios.get(`/api/posts/author/${authorId}?type=user`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(response.data.data);
        } catch (error) {
            console.error('Failed to fetch posts', error);
        } finally {
            setPostsLoading(false);
        }
    };

    const breadcrumbs = [
        { title: 'Friends', href: '/friends' },
        { title: profile?.name || 'User Profile', href: '#' }
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
                </div>
            </AppLayout>
        );
    }

    if (error || !profile) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="max-w-md mx-auto py-20 text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Oops!</h2>
                    <p className="text-gray-500 mb-6">{error || 'Could not load profile.'}</p>
                    <Button asChild>
                        <Link href="/friends">Back to Connections</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const isCorporate = ['sponsor', 'company', 'university', 'publisher'].includes(profile.user_type);

    const toggleFollow = async () => {
        if (!token) return;
        setIsFollowing(true);
        try {
            if (isFollowed) {
                await axios.delete(`/api/follow/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIsFollowed(false);
            } else {
                await axios.post(`/api/follow/${id}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIsFollowed(true);
            }
        } catch (error) {
            console.error('Follow toggle failed', error);
        } finally {
            setIsFollowing(false);
        }
    };

    const getRoleLabel = () => {
        if (profile.user_type === 'university' || profile.user_type === 'publisher') return 'Official Publisher';
        if (profile.user_type === 'company') return 'Corporate Partner';
        if (profile.user_type === 'sponsor') return 'Event Sponsor';
        return profile.student_level || 'Student';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${profile.name} - Profile`} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <Button variant="ghost" asChild className="mb-6 -ml-2 text-gray-500 hover:text-indigo-600">
                    <Link href="/friends">
                        <ChevronLeft className="mr-2 h-4 w-4" /> Back to Connections
                    </Link>
                </Button>

                <div className="space-y-6">
                    {/* Header Card */}
                    <Card className="rounded-[2.5rem] border-none shadow-premium overflow-hidden bg-white dark:bg-gray-800">
                        <div className="h-32 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500"></div>
                        <CardContent className="-mt-12 pb-8">
                            <div className="flex flex-col md:flex-row items-center md:items-end md:space-x-6 text-center md:text-left">
                                <Avatar className="h-32 w-32 border-8 border-white dark:border-gray-800 shadow-2xl">
                                    <AvatarImage src={profile.profile_photo_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} />
                                    <AvatarFallback className="text-4xl font-black bg-indigo-50 text-indigo-600">{profile.name[0]}</AvatarFallback>
                                </Avatar>
                                <div className="mt-4 md:mt-0 flex-1">
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                        <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                                            {profile.company_name || profile.name}
                                        </h1>
                                        <Badge className={isCorporate ? "bg-amber-100 text-amber-700 hover:bg-amber-100" : "bg-indigo-100 text-indigo-700 hover:bg-indigo-100"}>
                                            {getRoleLabel()}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2 text-sm text-gray-500">
                                        <span className="flex items-center"><Mail className="mr-1.5 h-4 w-4" /> {profile.email || 'Official Channel'}</span>
                                        <span className="flex items-center"><Calendar className="mr-1.5 h-4 w-4" /> Joined {new Date(profile.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <div className="mt-6 md:mt-0 flex gap-2">
                                    {isCorporate && user?.user_type === 'student' && (
                                        <Button
                                            className={`rounded-full px-8 transition-all ${isFollowed ? 'bg-gray-100 text-gray-900 hover:bg-gray-200 shadow-none' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100'}`}
                                            onClick={toggleFollow}
                                            disabled={isFollowing}
                                        >
                                            {isFollowed ? 'Following' : 'Follow'}
                                        </Button>
                                    )}
                                    <Button variant="outline" className="rounded-full px-8 border-2">
                                        <MessageSquare className="mr-2 h-4 w-4" /> Message
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-12 gap-6">
                        {/* Bio & Skills */}
                        <div className="md:col-span-8 space-y-6">
                            <Card className="rounded-[2rem] border-none shadow-premium bg-white dark:bg-gray-800">
                                <CardHeader>
                                    <CardTitle className="text-xl flex items-center">
                                        <User className="mr-2 h-5 w-5 text-indigo-500" /> Professional Bio
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {profile.bio ? (
                                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed italic">
                                            "{profile.bio}"
                                        </p>
                                    ) : (
                                        <p className="text-gray-400 italic">No bio shared yet.</p>
                                    )}
                                </CardContent>
                            </Card>

                            {profile.skills && (
                                <Card className="rounded-[2rem] border-none shadow-premium bg-white dark:bg-gray-800">
                                    <CardHeader>
                                        <CardTitle className="text-xl flex items-center">
                                            <Code className="mr-2 h-5 w-5 text-indigo-500" /> Technical Arsenal
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {Array.isArray(profile.skills) ? profile.skills.map((skill: string) => (
                                                <Badge key={skill} variant="secondary" className="px-4 py-1 rounded-full font-bold bg-gray-100 dark:bg-gray-700">
                                                    {skill}
                                                </Badge>
                                            )) : (
                                                <p className="text-gray-400 text-sm">No skills listed.</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Video CV / Extras */}
                        <div className="md:col-span-4 space-y-6">
                            {profile.video_cv_path && (
                                <Card className="rounded-[2rem] border-none shadow-premium bg-indigo-900 text-white overflow-hidden">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-lg flex items-center">
                                            <Video className="mr-2 h-5 w-5" /> Video Pitch
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="aspect-video bg-black rounded-2xl overflow-hidden relative group cursor-pointer">
                                            <video
                                                src={profile.video_cv_path}
                                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="h-12 w-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                                                    <Video size={24} />
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-[10px] text-white/60 mt-4 text-center">Video pitch available for connections</p>
                                    </CardContent>
                                </Card>
                            )}

                            {!isCorporate && (
                                <Card className="rounded-[2rem] border-none shadow-premium bg-gradient-to-br from-indigo-50 to-white dark:from-gray-800 dark:to-gray-900">
                                    <CardHeader>
                                        <CardTitle className="text-sm font-bold">Network Summary</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-gray-500">Reputation Score</span>
                                            <span className="font-bold text-indigo-600">{profile.xp || 0} XP</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                                            <div className="bg-indigo-600 h-full w-[65%]"></div>
                                        </div>
                                        <p className="text-[10px] text-gray-400 leading-tight">
                                            Connect to see more detailed stats and collaborative history with this user.
                                        </p>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>

                    {/* Posts Feed Section */}
                    <div className="mt-12 space-y-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-100">
                                    <Newspaper size={20} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black italic tracking-tighter uppercase">Activity Feed</h2>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Broadcasts and Signals</p>
                                </div>
                            </div>
                            <Badge className="bg-gray-100 text-gray-500 border-none font-black px-4 py-2 rounded-full">
                                {posts.length} TRANSMISSIONS
                            </Badge>
                        </div>

                        {postsLoading ? (
                            <div className="py-20 flex flex-col items-center justify-center bg-white rounded-[3rem] shadow-premium">
                                <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Synchronizing Signals</p>
                            </div>
                        ) : posts.length > 0 ? (
                            <div className="space-y-8 max-w-2xl mx-auto">
                                {posts.map(post => (
                                    <PostCard key={post.id} post={post} currentUserToken={token || ''} />
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center bg-white rounded-[4rem] shadow-premium border-2 border-dashed border-gray-50">
                                <p className="font-black text-gray-300 uppercase tracking-widest text-xs">No activity detected on this frequency.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
