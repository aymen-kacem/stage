import { useState } from 'react';
import axios from 'axios';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ShieldCheck, Image as ImageIcon, Video, Megaphone } from 'lucide-react';
import { toast } from 'sonner';

interface CreatePostModalProps {
    token: string;
    user: any;
    onSuccess?: () => void;
    trigger?: React.ReactNode;
    opportunityId?: number;
}

export default function CreatePostModal({ token, user, onSuccess, trigger, opportunityId }: CreatePostModalProps) {
    const [content, setContent] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [isPosting, setIsPosting] = useState(false);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim() || !user) return;

        setIsPosting(true);
        try {
            await axios.post('/api/posts', {
                content: content,
                author_id: user.id,
                author_type: 'user',
                opportunity_id: opportunityId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setContent('');
            setIsOpen(false);
            toast.success('Broadcast signal deployed successfully!');
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Post creation failed', error);
            toast.error('Signal transmission failed.');
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg h-12 px-8 font-bold italic uppercase tracking-wider text-xs">
                        <Megaphone className="mr-2 h-4 w-4" /> Broadcast Signal
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] rounded-[4rem] border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] p-0 overflow-hidden bg-white dark:bg-gray-950">
                <div className="bg-black p-10 text-white relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/50 to-transparent" />
                    <DialogHeader className="text-white relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <ShieldCheck size={20} className="text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300/60">Professional Protocol</span>
                        </div>
                        <DialogTitle className="text-4xl font-black italic tracking-tighter uppercase">Initiate Broadcast</DialogTitle>
                        <DialogDescription className="text-indigo-200/60 font-medium">Broadcast your institutional or corporate signal to the campus nexus.</DialogDescription>
                    </DialogHeader>
                </div>
                <form onSubmit={handleCreatePost} className="p-12 space-y-10">
                    <Textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Synthesize your message..."
                        className="min-h-[250px] border-none focus-visible:ring-0 text-3xl font-black italic tracking-tighter resize-none p-0 placeholder:text-gray-200 dark:bg-transparent leading-none"
                        autoFocus
                    />
                    <div className="flex items-center justify-between pt-10 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex gap-4">
                            <Button type="button" variant="ghost" className="h-14 w-14 rounded-2xl bg-gray-50 text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                                <ImageIcon size={24} />
                            </Button>
                            <Button type="button" variant="ghost" className="h-14 w-14 rounded-2xl bg-gray-50 text-pink-500 hover:bg-pink-600 hover:text-white transition-all shadow-sm">
                                <Video size={24} />
                            </Button>
                        </div>
                        <Button type="submit" disabled={isPosting || !content.trim()} className="rounded-3xl px-16 h-16 bg-black text-white hover:bg-indigo-600 shadow-2xl font-black text-xs uppercase tracking-[0.3em] transition-all">
                            {isPosting ? <Loader2 className="animate-spin h-6 w-6" /> : 'Deploy Signal'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
