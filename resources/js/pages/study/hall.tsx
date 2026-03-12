import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Video, Mic, Plus, Users, Loader2 } from 'lucide-react';
import StudyRoomChat from '@/components/study/StudyRoomChat';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { router } from '@inertiajs/react';
import { useEcho } from '@laravel/echo-react';

export default function StudyHall() {
    const { token, user, initializing } = useAuth();
    const [rooms, setRooms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
    const [newRoomData, setNewRoomData] = useState({ title: '', type: 'video' });
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const jitsiContainerRef = useRef<HTMLDivElement>(null);

    // @ts-ignore
    const echo = useEcho();

    useEffect(() => {
        if (!initializing && !token) {
            router.visit('/login');
            return;
        }
        if (token) {
            fetchRooms();

            if (echo) {
                // @ts-ignore
                echo.channel('study-hall')
                    .listen('.StudyRoomCreated', (e: any) => {
                        setRooms(prev => [e.room, ...prev]);
                    });
            }
        }

        return () => {
            // @ts-ignore
            if (echo) echo.leave('study-hall');
        };
    }, [token, initializing, echo]);

    useEffect(() => {
        if (activeRoomId && jitsiContainerRef.current) {
            jitsiContainerRef.current.innerHTML = "";

            const domain = "meet.jit.si";
            const options = {
                roomName: activeRoomId,
                width: '100%',
                height: '100%',
                parentNode: jitsiContainerRef.current,
                userInfo: {
                    displayName: user?.name || 'Student'
                },
                configOverwrite: {
                    startWithAudioMuted: true,
                    disableThirdPartyRequests: true,
                    disableSpeakerSelection: true,
                    // Added to fix potential issues with toolbar buttons not showing or being configurable
                    // This ensures the interfaceConfigOverwrite takes precedence or is correctly applied.
                    // This is a common pattern when customizing Jitsi.
                    toolbarButtons: [
                        'microphone', 'camera', 'closedcaptions', 'desktop', 'embedmeeting', 'fullscreen',
                        'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
                        'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
                        'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
                        'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
                        'security'
                    ],
                },
                interfaceConfigOverwrite: {
                    TOOLBAR_BUTTONS: [
                        'microphone', 'camera', 'closedcaptions', 'desktop', 'embedmeeting', 'fullscreen',
                        'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
                        'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
                        'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
                        'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
                        'security'
                    ],
                }
            };

            // @ts-ignore
            const api = new window.JitsiMeetExternalAPI(domain, options);

            return () => {
                api.dispose();
            };
        }
    }, [activeRoomId]);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/study-rooms', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRooms(res.data);
            if (res.data.length > 0) {
                setActiveRoomId(res.data[0].room_id);
            }
        } catch (error) {
            console.error('Failed to fetch rooms', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateRoom = async () => {
        if (!newRoomData.title) return;
        try {
            const res = await axios.post('/api/study-rooms', newRoomData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRooms([res.data, ...rooms]);
            setActiveRoomId(res.data.room_id);
            setIsCreateModalOpen(false);
            setNewRoomData({ title: '', type: 'video' });
        } catch (error) {
            console.error('Failed to create room', error);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Home', href: '/dashboard' },
        { title: 'Study Hall', href: '/study-hall' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Study Hall">
                <script src="https://meet.jit.si/external_api.js" async></script>
            </Head>

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950 lg:max-w-6xl lg:mx-auto w-full">

                <div className="flex flex-col md:flex-row gap-8 items-start h-full">

                    {/* Live Rooms List */}
                    <div className="w-full md:w-80 space-y-6">
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-premium border-none">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-gray-900 dark:text-white flex items-center">
                                    <Users size={18} className="mr-2 text-indigo-500" />
                                    Active Rooms
                                </h3>
                                <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="icon" variant="ghost" className="rounded-full h-8 w-8">
                                            <Plus size={16} />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                                        <DialogHeader>
                                            <DialogTitle>Create Study Room</DialogTitle>
                                            <DialogDescription>
                                                Start a new live collaboration session for your colleagues.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="title">Room Title</Label>
                                                <Input
                                                    id="title"
                                                    placeholder="e.g. Computer Science Study Group"
                                                    value={newRoomData.title}
                                                    onChange={(e) => setNewRoomData({ ...newRoomData, title: e.target.value })}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="type">Room Type</Label>
                                                <Select
                                                    value={newRoomData.type}
                                                    onValueChange={(value: string) => setNewRoomData({ ...newRoomData, type: value })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="video">Video Call</SelectItem>
                                                        <SelectItem value="audio">Audio Only</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                className="w-full rounded-full bg-indigo-600 hover:bg-indigo-700"
                                                onClick={handleCreateRoom}
                                            >
                                                Launch Room
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>

                            <div className="space-y-2">
                                {loading ? (
                                    <Loader2 className="animate-spin h-6 w-6 mx-auto text-gray-300" />
                                ) : rooms.length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-4">No active rooms. Start one!</p>
                                ) : (
                                    rooms.map((room) => (
                                        <button
                                            key={room.id}
                                            onClick={() => setActiveRoomId(room.room_id)}
                                            className={`w-full flex items-center space-x-3 p-3 rounded-2xl transition-all ${activeRoomId === room.room_id
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                                                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300'
                                                }`}
                                        >
                                            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${activeRoomId === room.room_id ? 'bg-white/20' : 'bg-indigo-50 dark:bg-indigo-900/20'
                                                }`}>
                                                {room.type === 'video' ? <Video size={18} /> : <Mic size={18} />}
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="text-sm font-bold truncate">{room.title}</p>
                                                <p className={`text-[10px] ${activeRoomId === room.room_id ? 'text-indigo-100' : 'text-gray-400'}`}>
                                                    {room.host?.name || 'Anonymous'}
                                                </p>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Active Room View & Chat */}
                    <div className="flex-1 w-full space-y-8 h-full flex flex-col">
                        {activeRoomId ? (
                            <div className="flex flex-col md:flex-row gap-6 h-full min-h-[600px]">
                                {/* Jitsi Video Container */}
                                <div className="flex-1 bg-black rounded-[2.5rem] relative overflow-hidden shadow-2xl min-h-[500px] border-none">
                                    <div ref={jitsiContainerRef} className="w-full h-full" />

                                    {!window.hasOwnProperty('JitsiMeetExternalAPI') && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                                            <div className="text-center">
                                                <Loader2 className="animate-spin h-8 w-8 text-indigo-500 mx-auto mb-2" />
                                                <p className="text-white text-xs font-bold">Connecting to Secure Study Room...</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Chat Section */}
                                <div className="w-full md:w-80 flex flex-col">
                                    <StudyRoomChat roomId={activeRoomId} />
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white dark:bg-gray-800 rounded-[3rem] shadow-premium">
                                <div className="h-24 w-24 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-6">
                                    <BookOpen size={48} className="text-indigo-400" />
                                </div>
                                <h2 className="text-2xl font-bold mb-2">Select a Study Room</h2>
                                <p className="text-gray-500 max-w-sm">Join a live audio or video study group to collaborate with your campus peers in real-time.</p>
                            </div>
                        )}
                    </div>

                </div>

            </div>
        </AppLayout>
    );
}
