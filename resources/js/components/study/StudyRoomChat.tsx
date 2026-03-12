import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Users, MessageSquare } from 'lucide-react';
import { useEcho, useEchoPresence } from '@laravel/echo-react';

interface Message {
    id: string;
    text: string;
    userName: string;
    timestamp: number;
}

export default function StudyRoomChat({ roomId }: { roomId: string }) {
    const { user, token } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
    // @ts-ignore
    const echo = useEcho();
    // @ts-ignore
    const presence = useEchoPresence(`study-room.${roomId}`);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMessages([]);
        setOnlineUsers([]);
    }, [roomId]);

    useEffect(() => {
        if (!presence || !roomId) return;

        const channel = presence.channel();
        if (!channel) return;

        channel
            .here((users: any[]) => {
                setOnlineUsers(users);
            })
            .joining((user: any) => {
                setOnlineUsers(prev => [...prev, user]);
            })
            .leaving((user: any) => {
                setOnlineUsers(prev => prev.filter(u => u.id !== user.id));
            })
            .listen('.StudyRoomMessageSent', (e: any) => {
                setMessages(prev => [...prev, {
                    id: Math.random().toString(36),
                    text: e.message,
                    userName: e.user.name,
                    timestamp: Date.now()
                }]);
            });

        return () => {
            // @ts-ignore
            if (echo) echo.leave(`study-room.${roomId}`);
        };
    }, [presence, roomId, echo]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const msgText = inputText;
        setInputText('');

        try {
            await axios.post(`/api/study-rooms/${roomId}/messages`, {
                message: msgText
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Add message locally for immediate feedback
            setMessages(prev => [...prev, {
                id: Math.random().toString(36),
                text: msgText,
                userName: user?.name || 'Me',
                timestamp: Date.now()
            }]);
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    return (
        <div className="flex flex-col h-[500px] bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800">
            <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <MessageSquare size={18} />
                    <span className="font-bold">Study Chat</span>
                </div>
                <div className="flex items-center text-xs bg-indigo-500 px-2 py-1 rounded-full">
                    <Users size={12} className="mr-1" />
                    {onlineUsers.length} Online
                </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-4" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="text-center py-10 text-gray-400 text-xs">
                        No messages yet. Start the conversation!
                    </div>
                )}
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.userName === user?.name ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-bold text-gray-400 mb-1 px-1">{msg.userName}</span>
                        <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${msg.userName === user?.name
                            ? 'bg-indigo-600 text-white rounded-tr-none'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-none'
                            }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 dark:border-gray-800 flex items-center space-x-2">
                <Input
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message..."
                    className="rounded-full bg-gray-50 dark:bg-gray-800 border-none focus-visible:ring-1 focus-visible:ring-indigo-500"
                />
                <Button type="submit" size="icon" className="rounded-full bg-indigo-600 hover:bg-indigo-700 shrink-0">
                    <Send size={18} />
                </Button>
            </form>
        </div>
    );
}
