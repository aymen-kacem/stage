import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Plus, Users, User, X, Send, Loader2, ChevronRight, ChevronLeft } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function StoryBar({ token }: { token: string }) {
    const { user } = useAuth();
    const [allStories, setAllStories] = useState<any[]>([]);
    const [groupedStories, setGroupedStories] = useState<any[]>([]);
    const [selectedAuthorIndex, setSelectedAuthorIndex] = useState<number | null>(null);
    const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [commentText, setCommentText] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchStories = () => {
        if (!token) return;
        axios.get('/api/stories', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setAllStories(res.data);
            // Group by author for display and sequential viewing
            const authors: any = {};
            res.data.forEach((story: any) => {
                const authorKey = `${story.author_type}-${story.author_id}`;
                if (!authors[authorKey]) {
                    authors[authorKey] = {
                        author: story.author,
                        authorType: story.author_type,
                        stories: []
                    };
                }
                authors[authorKey].stories.push(story);
            });
            setGroupedStories(Object.values(authors));
        }).catch(() => { });
    };

    useEffect(() => {
        fetchStories();
    }, [token]);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('author_id', user.id.toString());
        formData.append('author_type', 'user');

        try {
            await axios.post('/api/stories', formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            fetchStories();
        } catch (error) {
            console.error('Failed to upload story', error);
        } finally {
            setIsUploading(false);
        }
    };

    const openStory = (authorIndex: number) => {
        setSelectedAuthorIndex(authorIndex);
        setCurrentStoryIndex(0);
        setIsViewerOpen(true);
    };

    const nextStory = () => {
        if (selectedAuthorIndex === null) return;
        const currentAuthor = groupedStories[selectedAuthorIndex];
        if (currentStoryIndex < currentAuthor.stories.length - 1) {
            setCurrentStoryIndex(currentStoryIndex + 1);
        } else if (selectedAuthorIndex < groupedStories.length - 1) {
            setSelectedAuthorIndex(selectedAuthorIndex + 1);
            setCurrentStoryIndex(0);
        } else {
            setIsViewerOpen(false);
        }
    };

    const prevStory = () => {
        if (selectedAuthorIndex === null) return;
        if (currentStoryIndex > 0) {
            setCurrentStoryIndex(currentStoryIndex - 1);
        } else if (selectedAuthorIndex > 0) {
            setSelectedAuthorIndex(selectedAuthorIndex - 1);
            const prevAuthor = groupedStories[selectedAuthorIndex - 1];
            setCurrentStoryIndex(prevAuthor.stories.length - 1);
        }
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentText.trim() || selectedAuthorIndex === null) return;

        const currentStory = groupedStories[selectedAuthorIndex].stories[currentStoryIndex];
        try {
            const res = await axios.post(`/api/stories/${currentStory.id}/comment`, {
                content: commentText
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state to show comment immediately
            const updatedStories = [...allStories];
            const storyIdx = updatedStories.findIndex(s => s.id === currentStory.id);
            if (storyIdx !== -1) {
                if (!updatedStories[storyIdx].comments) updatedStories[storyIdx].comments = [];
                updatedStories[storyIdx].comments.push(res.data);
                setAllStories(updatedStories);
            }
            setCommentText('');
        } catch (error) {
            console.error('Failed to comment', error);
        }
    };

    const currentAuthor = selectedAuthorIndex !== null ? groupedStories[selectedAuthorIndex] : null;
    const currentStory = currentAuthor ? currentAuthor.stories[currentStoryIndex] : null;

    return (
        <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide py-2 px-1">
            {/* Add Story Button */}
            <div
                className="flex flex-col items-center space-y-1 shrink-0 cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="relative h-16 w-16 p-1 rounded-full border-2 border-dashed border-indigo-200 group-hover:border-indigo-500 transition-all flex items-center justify-center bg-white dark:bg-gray-800 shadow-sm">
                    <div className="h-full w-full rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-500 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 transition-colors">
                        {isUploading ? <Loader2 size={24} className="animate-spin" /> : <Plus size={24} />}
                    </div>
                </div>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Your Story</span>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                />
            </div>

            {/* Connection Stories */}
            {groupedStories.map((group, index) => {
                const author = group.author;
                const authorName = author.name || author.company_name;
                const authorImage = author.profile_photo_url || author.logo || author.company_logo;
                const isClub = group.authorType.includes('Club');

                return (
                    <div
                        key={`${group.authorType}-${author.id}`}
                        className="flex flex-col items-center space-y-1 shrink-0 cursor-pointer group"
                        onClick={() => openStory(index)}
                    >
                        <div className="h-16 w-16 p-1 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Avatar className="h-full w-full border-2 border-white dark:border-gray-900 shadow-inner">
                                <AvatarImage src={authorImage} className="object-cover" />
                                <AvatarFallback className="bg-white dark:bg-gray-800 text-indigo-600 font-bold">
                                    {authorName[0]}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                        <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 w-16 text-center truncate italic">
                            {authorName.split(' ')[0]}
                        </span>
                    </div>
                );
            })}

            {/* Story Viewer Dialog */}
            <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
                <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-black border-none rounded-3xl h-[80vh] flex flex-col">
                    {currentStory && (
                        <>
                            {/* Header */}
                            <div className="absolute top-0 left-0 right-0 p-4 z-20 bg-gradient-to-b from-black/60 to-transparent flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <Avatar className="h-8 w-8 border border-white/50">
                                        <AvatarImage src={currentAuthor?.author.profile_photo_url || currentAuthor?.author.logo} />
                                        <AvatarFallback>{currentAuthor?.author.name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <span className="text-white text-sm font-bold">{currentAuthor?.author.name || currentAuthor?.author.company_name}</span>
                                    <span className="text-white/60 text-[10px]">{new Date(currentStory.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => setIsViewerOpen(false)}>
                                    <X size={20} />
                                </Button>
                            </div>

                            {/* Content */}
                            <div className="flex-1 flex items-center justify-center relative bg-neutral-900">
                                {currentStory.media_type === 'video' ? (
                                    <video src={currentStory.media_path} autoPlay className="max-h-full max-w-full" />
                                ) : (
                                    <img src={currentStory.media_path} alt="Story" className="max-h-full max-w-full object-contain" />
                                )}

                                {/* Navigation Arrows */}
                                <button className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/20 text-white/50 hover:bg-black/40 hover:text-white transition-all z-10" onClick={prevStory}>
                                    <ChevronLeft size={32} />
                                </button>
                                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/20 text-white/50 hover:bg-black/40 hover:text-white transition-all z-10" onClick={nextStory}>
                                    <ChevronRight size={32} />
                                </button>
                            </div>

                            {/* Footer / Comments Area */}
                            <div className="p-4 bg-black/90 backdrop-blur-xl border-t border-white/10">
                                <div className="max-h-32 overflow-y-auto mb-4 space-y-2 px-2 custom-scrollbar">
                                    {(currentStory.comments || []).map((c: any) => (
                                        <div key={c.id} className="text-xs">
                                            <span className="text-indigo-400 font-bold mr-2">{c.user.name}</span>
                                            <span className="text-white/80">{c.content}</span>
                                        </div>
                                    ))}
                                    {(currentStory.comments || []).length === 0 && (
                                        <p className="text-[10px] text-white/40 text-center py-2">No reactions yet. Be the first!</p>
                                    )}
                                </div>
                                <form onSubmit={handleComment} className="flex items-center gap-2">
                                    <Input
                                        placeholder="Send a reaction..."
                                        className="bg-white/10 border-none text-white text-xs rounded-full h-9 focus-visible:ring-1 focus-visible:ring-indigo-500"
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                    />
                                    <Button type="submit" size="icon" className="rounded-full bg-indigo-600 hover:bg-indigo-700 shrink-0 h-9 w-9">
                                        <Send size={16} />
                                    </Button>
                                </form>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
