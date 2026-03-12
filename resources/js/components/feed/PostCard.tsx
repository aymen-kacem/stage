import { Post, PostComment } from '@/types';
import { useState } from 'react';
import axios from 'axios';
import { Heart, MessageCircle, Send, MoreHorizontal, User, Users, Share2, ShieldCheck, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface PostCardProps {
    post: Post;
    currentUserToken: string;
}

export default function PostCard({ post: initialPost, currentUserToken }: PostCardProps) {
    const [post, setPost] = useState(initialPost);
    const [comment, setComment] = useState('');
    const [showComments, setShowComments] = useState(false);
    const [isLiking, setIsLiking] = useState(false);

    const isLiked = post.liked_by_current_user;

    // Determine if author is "Elite"
    const authorXP = (post.author as any).xp || 0;
    const isEliteAuthor = authorXP > 500;

    const handleLike = async () => {
        if (isLiking) return;
        setIsLiking(true);
        try {
            const res = await axios.post(`/api/posts/${post.id}/like`, {}, {
                headers: { Authorization: `Bearer ${currentUserToken}` }
            });
            setPost({
                ...post,
                liked_by_current_user: res.data.liked,
                likes: res.data.liked ? [...post.likes, { id: 0, user_id: 0 }] : post.likes.slice(0, -1)
            });
            if (res.data.liked) {
                toast.success('Post liked!', { icon: <Heart className="fill-red-500 text-red-500" /> });
            }
        } catch (error) {
            console.error('Like failed', error);
        } finally {
            setIsLiking(false);
        }
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!comment.trim()) return;
        try {
            const res = await axios.post(`/api/posts/${post.id}/comment`, { content: comment }, {
                headers: { Authorization: `Bearer ${currentUserToken}` }
            });
            setPost({ ...post, comments: [...post.comments, res.data] });
            setComment('');
            toast.success('Comment added!', { icon: <MessageCircle className="text-blue-500" /> });
        } catch (error) {
            console.error('Comment failed', error);
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
        toast.success('Link copied to clipboard!', { icon: <Share2 className="text-green-500" /> });
    };

    const authorName = (post.author as any).company_name || (post.author as any).name;
    const authorImage = (post.author as any).profile_photo_url || (post.author as any).company_logo || (post.author as any).logo;
    const isClub = post.author_type.includes('Club');
    const isInstitutional = !isClub && ['sponsor', 'company', 'university'].includes((post.author as any).user_type);
    const institutionalRole = (post.author as any).user_type;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        >
            <Card className="overflow-hidden border-none shadow-premium bg-white dark:bg-gray-900 rounded-[2.5rem] mb-10 group/card border border-transparent hover:border-indigo-100 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between p-7 pb-4 border-none">
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Avatar className="h-14 w-14 border-2 border-indigo-50 p-1 shadow-sm group-hover/card:scale-105 transition-transform duration-500">
                                <AvatarImage src={authorImage} className="rounded-full" />
                                <AvatarFallback className="bg-indigo-50 text-indigo-600 font-black">
                                    {isClub ? <Users size={22} /> : authorName[0]}
                                </AvatarFallback>
                            </Avatar>
                            {isEliteAuthor && (
                                <div className="absolute -bottom-1 -right-1 bg-amber-400 text-white rounded-full p-1 border-2 border-white shadow-xl animate-bounce">
                                    <Sparkles size={10} className="fill-current" />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="text-md font-black text-gray-900 dark:text-white group-hover/card:text-indigo-600 transition-colors">
                                    {authorName}
                                </span>
                                {isClub && <Badge className="bg-blue-50 text-blue-600 h-5 px-2 rounded-lg text-[9px] font-black border-none">CLUB</Badge>}
                                {isInstitutional && (
                                    <Badge className={`${institutionalRole === 'university' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'} h-5 px-2 rounded-lg text-[9px] font-black border-none`}>
                                        {institutionalRole === 'university' ? 'UNIVERSITY' : (institutionalRole === 'company' ? 'PARTNER' : 'SPONSOR')}
                                    </Badge>
                                )}
                                {isEliteAuthor && <Badge className="bg-amber-50 text-amber-600 h-5 px-2 rounded-lg text-[9px] font-black border-none flex items-center gap-1"><Zap size={8} fill="currentColor" /> ELITE</Badge>}
                            </div>
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-300 rounded-2xl hover:bg-gray-50">
                        <MoreHorizontal className="h-5 w-5" />
                    </Button>
                </CardHeader>

                <CardContent className="px-8 pb-6">
                    <p className="text-gray-700 dark:text-gray-200 text-lg font-medium leading-relaxed whitespace-pre-wrap">
                        {post.content}
                    </p>

                    <AnimatePresence>
                        {post.media_path && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="mt-6 rounded-[2rem] overflow-hidden border border-gray-50 dark:border-gray-800 shadow-inner relative group/media"
                            >
                                {post.media_type === 'video' ? (
                                    <video src={post.media_path} controls className="w-full aspect-video object-cover" />
                                ) : (
                                    <img src={post.media_path} alt="Content" className="w-full object-cover max-h-[600px] transition-transform duration-700 group-hover/media:scale-110" />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover/media:opacity-100 transition-opacity duration-300 pointer-events-none" />
                            </motion.div>
                        )}
                        
                        {post.offer && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 border border-indigo-100 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-900/10 p-6 rounded-[2rem]"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge className="bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest px-2 py-0.5 border-none">
                                        {post.offer.type === 'job' ? 'Career Opportunity' : post.offer.type === 'internship' ? 'Internship' : post.offer.type === 'discount' ? 'Exclusive Deal' : 'Service'}
                                    </Badge>
                                </div>
                                <h4 className="font-black text-xl italic uppercase tracking-tighter text-gray-900 dark:text-white mb-2">{post.offer.title}</h4>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 line-clamp-2">{post.offer.description}</p>
                                <Button className="mt-4 w-full md:w-auto rounded-xl bg-black hover:bg-indigo-600 text-white font-bold text-xs uppercase tracking-widest transition-all">
                                    View Details
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </CardContent>

                <CardFooter className="flex flex-col items-start p-6 pt-0 border-t border-gray-50 dark:border-gray-800/50">
                    <div className="flex items-center space-x-10 w-full pt-6">
                        <button
                            onClick={handleLike}
                            className={`flex items-center space-x-2 group/like transition-all ${isLiking ? 'opacity-50 scale-95' : ''}`}
                        >
                            <div className={`p-3 rounded-2xl transition-all ${isLiked ? 'bg-red-50 text-red-500' : 'text-gray-400 group-hover/like:bg-red-50 group-hover/like:text-red-500'}`}>
                                <Heart className={`h-6 w-6 transition-transform ${isLiked ? 'fill-current scale-110' : 'group-hover/like:scale-110'}`} />
                            </div>
                            <span className="text-sm font-black text-gray-500">{post.likes.length}</span>
                        </button>

                        <button
                            onClick={() => setShowComments(!showComments)}
                            className="flex items-center space-x-2 group/comment transition-all outline-none"
                        >
                            <div className={`p-3 rounded-2xl transition-all ${showComments ? 'bg-indigo-50 text-indigo-500' : 'text-gray-400 group-hover/comment:bg-indigo-50 group-hover/comment:text-indigo-500'}`}>
                                <MessageCircle className="h-6 w-6 group-hover/comment:scale-110 transition-transform" />
                            </div>
                            <span className="text-sm font-black text-gray-500">{post.comments.length}</span>
                        </button>

                        <button
                            onClick={handleShare}
                            className="flex items-center space-x-2 group/share transition-all ml-auto hover:scale-105"
                        >
                            <div className="p-3 rounded-2xl text-gray-400 hover:bg-green-50 hover:text-green-500 transition-all">
                                <Share2 className="h-6 w-6" />
                            </div>
                        </button>
                    </div>

                    <AnimatePresence>
                        {showComments && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="w-full space-y-6 pt-8 mt-8 border-t border-gray-50 dark:border-gray-800/50 overflow-hidden"
                            >
                                <div className="max-h-80 overflow-y-auto space-y-4 pr-3 custom-scrollbar">
                                    {post.comments.map((c, i) => (
                                        <motion.div
                                            key={c.id}
                                            initial={{ x: -10, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="flex space-x-4 group/item"
                                        >
                                            <Avatar className="h-10 w-10 border border-indigo-50">
                                                <AvatarFallback className="text-xs bg-gray-50 font-black">{c.user.name[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 bg-gray-50 dark:bg-gray-800 p-4 rounded-[1.5rem] border border-transparent group-hover/item:border-indigo-100 transition-colors">
                                                <div className="flex justify-between items-center mb-1">
                                                    <p className="text-xs font-black text-gray-900 dark:text-gray-100">{c.user.name}</p>
                                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">Verified</span>
                                                </div>
                                                <p className="text-sm text-gray-600 dark:text-gray-300 font-medium leading-relaxed">{c.content}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                    {post.comments.length === 0 && (
                                        <div className="text-center py-10">
                                            <div className="bg-indigo-50 h-10 w-10 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Sparkles size={16} className="text-indigo-400" />
                                            </div>
                                            <p className="text-xs font-bold text-gray-400">Be the first to share your thoughts.</p>
                                        </div>
                                    )}
                                </div>

                                <form onSubmit={handleComment} className="flex space-x-4 pt-4 relative">
                                    <Input
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Add to the conversation..."
                                        className="h-14 px-6 text-sm font-bold rounded-[1.5rem] bg-gray-50 dark:bg-gray-800 border-none focus-visible:ring-2 focus-visible:ring-indigo-100 placeholder:text-gray-300"
                                    />
                                    <Button type="submit" size="icon" className="h-14 w-14 rounded-[1.5rem] bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-transform active:scale-90">
                                        <Send className="h-6 w-6" />
                                    </Button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
