import { Head, Link, router } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Video, Clock, Monitor, User, Calendar as CalendarIcon, Radio, Sparkles, Mic, MicOff, Share2, Plus, ArrowRight, Loader2, X, Phone, PhoneOff, Settings, Users as UsersIcon, ScreenShare, StopCircle } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { useEcho } from '@laravel/echo-react';
import { toast } from 'sonner';
import { useFriends } from '../contexts/FriendsContext';

const VideoFeed = ({ stream, isLocal, name, isMuted }: { stream: MediaStream | null, isLocal?: boolean, name?: string, isMuted?: boolean }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const hasVideo = stream && stream.getVideoTracks().length > 0;

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream, hasVideo]);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-video bg-[#18181B] rounded-[2.5rem] relative overflow-hidden group shadow-2xl border border-white/5"
        >
            {hasVideo ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isLocal}
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-black">
                    <div className="h-24 w-24 rounded-full bg-indigo-500/10 flex items-center justify-center animate-pulse border border-indigo-500/20 shadow-[0_0_50px_-12px_rgba(79,70,229,0.5)]">
                        <User size={48} className="text-indigo-400" />
                    </div>
                </div>
            )}

            {/* Always include audio for remote streams */}
            {!isLocal && stream && (
                <audio
                    ref={(el) => { if (el) el.srcObject = stream; }}
                    autoPlay
                    className="hidden"
                />
            )}

            {/* Participant Overlay */}
            <div className="absolute bottom-6 left-6 flex items-center gap-3">
                <div className="bg-black/40 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-3 shadow-2xl">
                    <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] italic">
                        {name || (isLocal ? 'Architect (You)' : 'Synchronized Entity')}
                    </span>
                    {isMuted && (
                        <div className="h-6 w-6 rounded-lg bg-red-500/20 flex items-center justify-center border border-red-500/30">
                            <MicOff size={10} className="text-red-400" />
                        </div>
                    )}
                </div>
            </div>

            {/* Hover Effects */}
            <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/5 transition-colors duration-500" />
        </motion.div>
    );
};

interface StudySession {
    id: number;
    title: string;
    description: string;
    scheduled_at: string;
    status: 'scheduled' | 'live' | 'ended';
    meeting_id: string;
    user: {
        id: number;
        name: string;
    };
}

const breadcrumbs = [{ title: 'Study Halls', href: '/study-sessions' }];

const ICE_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ]
};

export default function StudySessions() {
    const [sessions, setSessions] = useState<StudySession[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeMeeting, setActiveMeeting] = useState<StudySession | null>(null);

    // WebRTC State
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStreams, setRemoteStreams] = useState<Map<number, MediaStream>>(new Map());
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isMicMuted, setIsMicMuted] = useState(false);

    const peerConnections = useRef<Map<number, RTCPeerConnection>>(new Map());
    const localStreamRef = useRef<MediaStream | null>(null);
    const originalStreamRef = useRef<MediaStream | null>(null);

    const { token, user } = useAuth();
    // @ts-ignore
    const echo = useEcho();
    const { friends } = useFriends();

    const getParticipantName = (id: number) => {
        if (id === user?.id) return 'Architect (You)';
        const friend = friends.find(f => f.id === id);
        return friend ? friend.name : `Entity-${id.toString().slice(-4)}`;
    };

    const fetchSessions = () => {
        axios.get('/api/study-sessions', { headers: { Authorization: `Bearer ${token}` } })
            .then(res => { setSessions(res.data); setLoading(false); });
    };

    const cleanupWebRTC = () => {
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
        }
        if (originalStreamRef.current) {
            originalStreamRef.current.getTracks().forEach(track => track.stop());
        }
        peerConnections.current.forEach(pc => pc.close());
        peerConnections.current.clear();
        setRemoteStreams(new Map());
        setLocalStream(null);
    };

    const sendSignal = (signalData: any) => {
        if (!activeMeeting && signalData.type !== 'join') return;
        // For 'join' signal, we might not have activeMeeting set in state yet if called during transition
        // But in this logic, joining happens AFTER setting activeMeeting.

        const sessionId = activeMeeting?.id;
        if (!sessionId) return;

        axios.post(`/api/study-sessions/${sessionId}/signal`, { signal: signalData }, {
            headers: { Authorization: `Bearer ${token}` }
        });
    };

    const createPeerConnection = async (remoteUserId: number, isInitiator: boolean) => {
        if (peerConnections.current.has(remoteUserId)) return peerConnections.current.get(remoteUserId)!;

        const pc = new RTCPeerConnection(ICE_CONFIG);
        peerConnections.current.set(remoteUserId, pc);

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                sendSignal({ type: 'candidate', candidate: event.candidate, targetId: remoteUserId });
            }
        };

        pc.ontrack = (event) => {
            console.log(`Received remote track from ${remoteUserId}:`, event.track.kind);
            setRemoteStreams(prev => {
                const next = new Map(prev);
                const existingStream = next.get(remoteUserId);

                if (existingStream) {
                    // Check if track already exists to avoid duplicates
                    if (!existingStream.getTracks().find(t => t.id === event.track.id)) {
                        existingStream.addTrack(event.track);
                    }
                    // Create a NEW MediaStream object to force React to see a change in props for VideoFeed
                    next.set(remoteUserId, new MediaStream(existingStream.getTracks()));
                } else {
                    // First track: use the stream from the event, or create one
                    const remoteStream = event.streams[0] || new MediaStream([event.track]);
                    next.set(remoteUserId, remoteStream);
                }

                return next;
            });
        };

        pc.onnegotiationneeded = async () => {
            try {
                // Initiator generates a new offer when tracks change
                if (pc.signalingState === 'stable') {
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);
                    sendSignal({ type: 'offer', sdp: offer, targetId: remoteUserId });
                }
            } catch (err) {
                console.error('Negotiation error:', err);
            }
        };

        // Add local tracks
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current!));
        }

        if (isInitiator) {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal({ type: 'offer', sdp: offer, targetId: remoteUserId });
        }

        return pc;
    };

    const handleOffer = async (senderId: number, sdp: RTCSessionDescriptionInit) => {
        const pc = await createPeerConnection(senderId, false);
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        sendSignal({ type: 'answer', sdp: answer, targetId: senderId });
    };

    const handleAnswer = async (senderId: number, sdp: RTCSessionDescriptionInit) => {
        const pc = peerConnections.current.get(senderId);
        if (pc) await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    };

    const handleJoinSession = async (session: StudySession) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: { width: 1280, height: 720, frameRate: 30 }
            }).catch(() => {
                return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            });

            originalStreamRef.current = stream;
            localStreamRef.current = stream;
            setLocalStream(stream);
            setActiveMeeting(session);
        } catch (err) {
            toast.error('Microphone access is required for calls.');
        }
    };

    const handleStartSession = async (session: StudySession) => {
        await axios.post(`/api/study-sessions/${session.id}/start`, {}, { headers: { Authorization: `Bearer ${token}` } });
        handleJoinSession(session);
    };

    const toggleMic = () => {
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMicMuted(!audioTrack.enabled);
            }
        }
    };

    const startScreenShare = async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
            const videoTrack = stream.getVideoTracks()[0];

            // Replace video track in all active peer connections
            peerConnections.current.forEach(pc => {
                const senders = pc.getSenders();
                const videoSender = senders.find(s => s.track?.kind === 'video');
                if (videoSender) {
                    videoSender.replaceTrack(videoTrack);
                } else {
                    pc.addTrack(videoTrack, stream);
                }
            });

            // Update local stream to show screen share
            const newStream = new MediaStream([videoTrack, ...localStreamRef.current?.getAudioTracks() || []]);
            localStreamRef.current = newStream;
            setLocalStream(newStream);

            videoTrack.onended = () => stopScreenShare();
            setIsScreenSharing(true);
        } catch (err) {
            toast.error('Could not share screen.');
        }
    };

    const stopScreenShare = () => {
        setIsScreenSharing(false);
        if (originalStreamRef.current) {
            const cameraTrack = originalStreamRef.current.getVideoTracks()[0];
            peerConnections.current.forEach(pc => {
                const videoSender = pc.getSenders().find(s => s.track?.kind === 'video');
                if (videoSender) {
                    videoSender.replaceTrack(cameraTrack || null);
                }
            });
            localStreamRef.current = originalStreamRef.current;
            setLocalStream(originalStreamRef.current);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] as any } }
    };

    useEffect(() => {
        if (!token) return;
        fetchSessions();

        if (echo) {
            // Log global events
            // @ts-ignore
            echo.channel('study-hall')
                .listen('.session.started', (data: { session: StudySession }) => {
                    setSessions(prev => prev.map(s => s.id === data.session.id ? data.session : s));
                    toast.info(`Session Started!`, {
                        description: `${data.session.user.name} is now live: ${data.session.title}`,
                        action: {
                            label: 'Join Now',
                            onClick: () => handleJoinSession(data.session)
                        }
                    });
                });
        }
    }, [token, echo]);

    useEffect(() => {
        if (activeMeeting && echo) {
            const channelName = `study-session.${activeMeeting.id}`;
            // @ts-ignore
            const channel = echo.channel(channelName);

            channel.listen('.session.signaling', async (data: any) => {
                if (data.senderId === user?.id) return;

                const { type, sdp, candidate, targetId } = data.signalData;

                // Only handle signals meant for us (optional in mesh, but good for direct)
                if (targetId && targetId !== user?.id) return;

                if (type === 'offer') {
                    await handleOffer(data.senderId, sdp);
                } else if (type === 'answer') {
                    await handleAnswer(data.senderId, sdp);
                } else if (type === 'candidate') {
                    const pc = peerConnections.current.get(data.senderId);
                    if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
                } else if (type === 'join') {
                    // Start connection to new joiner
                    await createPeerConnection(data.senderId, true);
                }
            });

            // Announce join
            sendSignal({ type: 'join' });

            return () => {
                // @ts-ignore
                echo.leave(channelName);
                cleanupWebRTC();
            };
        }
    }, [activeMeeting, echo]);

    if (activeMeeting) {
        return (
            <div className="fixed inset-0 z-[100] bg-[#0A0A0B] flex flex-col font-sans">
                {/* Meeting Header */}
                <div className="h-16 flex justify-between items-center px-6 border-b border-gray-800/50 bg-[#0F0F11]">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Radio size={20} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-white font-black uppercase tracking-tighter italic text-sm">{activeMeeting.title}</h2>
                            <p className="text-indigo-400 text-[10px] font-bold tracking-widest uppercase">Frequency: 1.25GHz • Synchronized</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex -space-x-2 mr-4">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-8 w-8 rounded-full border-2 border-[#0F0F11] bg-gray-800 flex items-center justify-center overflow-hidden">
                                    <User size={14} className="text-gray-400" />
                                </div>
                            ))}
                            <div className="h-8 w-8 rounded-full border-2 border-[#0F0F11] bg-indigo-600 flex items-center justify-center text-[10px] font-black text-white">
                                +{remoteStreams.size}
                            </div>
                        </div>
                        <Button
                            variant="destructive"
                            onClick={() => setActiveMeeting(null)}
                            className="rounded-xl h-10 px-6 font-black uppercase text-xs tracking-widest gap-2 bg-red-500 hover:bg-red-600"
                        >
                            <PhoneOff size={14} /> End Session
                        </Button>
                    </div>
                </div>

                {/* Main Viewport */}
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                    {/* Speaker/Grid Area */}
                    <div className="flex-1 p-8 flex items-center justify-center overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full max-w-7xl">
                            {/* Local Participant */}
                            <VideoFeed
                                stream={localStream}
                                isLocal={true}
                                isMuted={isMicMuted}
                            />

                            {/* Remote Participants */}
                            {Array.from(remoteStreams.entries()).map(([peerId, stream]) => (
                                <VideoFeed
                                    key={peerId}
                                    stream={stream}
                                    name={getParticipantName(peerId)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Participant Sidebar */}
                    <div className="w-80 flex flex-col gap-4 p-6 pl-0">
                        <div className="p-6 bg-[#141417] rounded-[2rem] border border-gray-800/50 flex flex-col h-full shadow-2xl">
                            <h4 className="text-[10px] font-black uppercase text-gray-500 tracking-widest mb-6 flex items-center gap-2">
                                <UsersIcon size={12} /> Active Frequency Peers
                            </h4>
                            <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                                {/* Local Peer */}
                                <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white italic">
                                        {user?.name?.slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white text-xs font-black truncate uppercase italic">{user?.name} (You)</p>
                                        <p className="text-indigo-400 text-[8px] font-bold uppercase tracking-widest">Master Architect</p>
                                    </div>
                                    {!isMicMuted ? <Mic size={14} className="text-green-500" /> : <MicOff size={14} className="text-red-500" />}
                                </div>

                                {/* Remote Peers */}
                                {Array.from(remoteStreams.entries()).map(([peerId, _]) => (
                                    <div key={peerId} className="p-4 rounded-2xl bg-gray-800/20 border border-gray-800/50 flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-gray-700 flex items-center justify-center font-black text-gray-400 italic">
                                            {getParticipantName(peerId).slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-gray-300 text-xs font-black truncate uppercase italic">{getParticipantName(peerId)}</p>
                                            <p className="text-gray-500 text-[8px] font-bold uppercase tracking-widest">Connected Client</p>
                                        </div>
                                        <Mic size={14} className="text-gray-600" />
                                    </div>
                                ))}

                                {remoteStreams.size === 0 && (
                                    <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-30 text-center">
                                        <Sparkles size={32} className="text-gray-500 mb-2" />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Waiting for Signal Sync</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Premium Control Bar */}
                <div className="h-24 bg-[#0A0A0B] border-t border-gray-800/50 flex items-center justify-center relative">
                    <div className="flex items-center gap-4 bg-[#141417] p-2 rounded-[2rem] border border-gray-800/50 shadow-2xl">
                        <Button
                            variant="ghost"
                            onClick={toggleMic}
                            className={`h-14 w-14 rounded-2xl border-none transition-all duration-300 ${isMicMuted ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                        >
                            {isMicMuted ? <MicOff size={22} /> : <Mic size={22} />}
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={isScreenSharing ? stopScreenShare : startScreenShare}
                            className={`h-14 px-8 rounded-2xl border-none gap-3 font-black uppercase text-xs tracking-widest transition-all duration-300 ${isScreenSharing ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                        >
                            {isScreenSharing ? <><StopCircle size={20} /> Stop Casting</> : <><ScreenShare size={20} /> Share Screen</>}
                        </Button>
                        <Button variant="ghost" className="h-14 w-14 rounded-2xl bg-gray-800 text-white hover:bg-gray-700 border-none">
                            <Settings size={22} />
                        </Button>
                    </div>

                    <div className="absolute right-10 flex items-center gap-6">
                        <div className="space-x-1">
                            <span className="h-1 w-1 rounded-full bg-indigo-500 inline-block"></span>
                            <span className="h-1 w-3 rounded-full bg-indigo-500 inline-block"></span>
                            <span className="h-1 w-1 rounded-full bg-indigo-500 inline-block"></span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600">Encrypted Stream Protocol</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Study Halls | Real-time Collaboration" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 pb-8 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-indigo-600 rounded-[1.5rem] shadow-2xl shadow-indigo-100 dark:shadow-none animate-pulse">
                                    <Radio size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase">Study.Halls</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-2xl leading-relaxed">High-fidelity synchronous collaboration. Join audio rooms, share screens, and build your academic edge in real-time.</p>
                        </div>
                        <div className="flex gap-4 w-full md:w-auto">
                            <Link href="/study-sessions/create" className="flex-1 md:flex-none">
                                <Button className="h-16 w-full md:px-10 rounded-2xl bg-black hover:bg-gray-900 font-black text-white shadow-2xl flex items-center justify-center gap-3">
                                    Initiate Session <Plus size={20} />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-indigo-600 mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Scanning Signal Frequencies</p>
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="bg-white rounded-[4rem] p-32 text-center shadow-premium border-none">
                            <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Mic size={48} className="text-gray-200" />
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 italic mb-4 uppercase tracking-tighter">Frequency is Flat</h3>
                            <p className="text-gray-400 font-medium text-lg max-w-md mx-auto">No halls are currently active. Be the one to broadcast the first synchronous study signal.</p>
                        </div>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            {sessions.map((session) => (
                                <motion.div key={session.id} variants={itemVariants}>
                                    <Card className={`group border-none shadow-premium rounded-[3rem] bg-white hover:scale-[1.02] transition-all duration-500 flex flex-col h-full relative overflow-hidden ${session.status === 'live' ? 'ring-2 ring-indigo-500' : ''}`}>

                                        {/* Status Glow */}
                                        {session.status === 'live' && (
                                            <div className="absolute inset-0 bg-indigo-500/5 animate-pulse pointer-events-none" />
                                        )}

                                        <CardHeader className="p-8 space-y-6 relative z-10">
                                            <div className="flex justify-between items-center">
                                                {session.status === 'live' ? (
                                                    <div className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-1 rounded-full border border-red-100">
                                                        <span className="h-2 w-2 rounded-full bg-red-600 animate-ping" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest leading-none">Live Now</span>
                                                    </div>
                                                ) : (
                                                    <Badge variant="secondary" className="bg-gray-50 text-gray-400 border-none rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest">
                                                        {session.status}
                                                    </Badge>
                                                )}

                                                <div className="flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-tighter">
                                                    <Clock size={12} className="text-indigo-400" />
                                                    {new Date(session.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <h3 className="text-3xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors tracking-tighter italic">
                                                    {session.title}
                                                </h3>
                                                <p className="text-lg text-gray-500 font-medium line-clamp-2 leading-tight">
                                                    {session.description}
                                                </p>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="p-8 pt-0 relative z-10 mt-auto">
                                            <div className="grid grid-cols-2 gap-4 mb-8">
                                                <div className="p-4 rounded-2xl bg-gray-50 group-hover:bg-indigo-50 transition-colors">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Monitor size={14} className="text-indigo-500" />
                                                        <span className="text-[8px] font-black uppercase text-gray-400 tracking-widest">System</span>
                                                    </div>
                                                    <span className="text-xs font-black text-gray-700 italic">Screen Share</span>
                                                </div>
                                                <div className="p-4 rounded-2xl bg-gray-50 group-hover:bg-indigo-50 transition-colors">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <User size={14} className="text-indigo-500" />
                                                        <span className="text-[8px] font-black uppercase text-gray-400 tracking-widest">Architect</span>
                                                    </div>
                                                    <span className="text-xs font-black text-gray-700 italic truncate">{session.user.name}</span>
                                                </div>
                                            </div>

                                            <Button
                                                onClick={() => {
                                                    if (session.status === 'live') {
                                                        handleJoinSession(session);
                                                    } else if (session.user.id === user?.id) {
                                                        handleStartSession(session);
                                                    }
                                                }}
                                                className={`h-14 w-full rounded-2xl font-black text-md transition-all flex items-center justify-center gap-2 shadow-xl ${session.status === 'live'
                                                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100'
                                                    : (session.user.id === user?.id ? 'bg-black text-white' : 'bg-white border-2 border-gray-100 text-gray-900 hover:bg-gray-50')
                                                    }`}
                                            >
                                                {session.status === 'live'
                                                    ? 'Entry Hall'
                                                    : (session.user.id === user?.id ? 'Launch Session' : 'Request Reminder')
                                                }
                                                <ArrowRight size={18} />
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.05), 0 30px 60px -30px rgba(0,0,0,0.1);
                }
            `}} />
        </AppLayout>
    );
}


