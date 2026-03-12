import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Megaphone, Handshake, Check, X, Loader2, Users, FileText } from 'lucide-react';
import axios from 'axios';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function Sponsorships() {
    const { token, user } = useAuth();
    const [pitches, setPitches] = useState<any[]>([]);
    const [clubs, setClubs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [sendingOffer, setSendingOffer] = useState(false);
    const [newOffer, setNewOffer] = useState({ club_id: '', amount: '', contract_details: '' });

    const isSponsor = ['sponsor', 'company', 'university', 'publisher'].includes(user?.user_type || '');

    const breadcrumbs = [
        { 
            title: ['university', 'publisher'].includes(user?.user_type || '') ? 'Institutional Suite' : (isSponsor ? 'Brand Dashboard' : 'Recruiter Suite'), 
            href: ['university', 'publisher'].includes(user?.user_type || '') ? '/university/dashboard' : (user?.user_type === 'sponsor' ? '/sponsor/dashboard' : '/company/dashboard') 
        },
        { title: 'Sponsorships', href: '/company/sponsorships' }
    ];

    useEffect(() => {
        fetchSponsorships();
        fetchClubs();
    }, []);

    const fetchClubs = async () => {
        try {
            const res = await axios.get('/api/clubs', { headers: { Authorization: `Bearer ${token}` } });
            setClubs(res.data.data || res.data);
        } catch (e) {
            console.error('Failed to fetch clubs', e);
        }
    };

    const fetchSponsorships = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/professional/sponsorships', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPitches(res.data);
        } catch (error) {
            console.error('Failed to fetch sponsorships', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id: number, status: 'accepted' | 'rejected') => {
        setProcessingId(id);
        try {
            await axios.post(`/api/professional/sponsorships/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Sponsorship ${status === 'accepted' ? 'Accepted' : 'Rejected'}`);
            fetchSponsorships();
        } catch (error) {
            console.error('Action failed', error);
            toast.error('Failed to update status');
        } finally {
            setProcessingId(null);
        }
    };

    const handleSendOffer = async (e: React.FormEvent) => {
        e.preventDefault();
        setSendingOffer(true);
        try {
            await axios.post('/api/professional/sponsorships', newOffer, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewOffer({ club_id: '', amount: '', contract_details: '' });
            fetchSponsorships();
            toast.success('Sponsorship offer sent to the club!');
        } catch (err) {
            console.error('Failed to send offer', err);
            toast.error('Failed to send offer');
        } finally {
            setSendingOffer(false);
        }
    };

    const incomingPitches = pitches.filter(p => p.status === 'pending' && p.initiator === 'club');
    const sentOffers = pitches.filter(p => p.status === 'pending' && p.initiator === 'sponsor');
    const pastPartnerships = pitches.filter(p => p.status !== 'pending');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Sponsorship Hub - ${isSponsor ? 'Brand Dashboard' : 'Recruiter Suite'}`} />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Sponsorship Hub</h1>
                        <p className="text-gray-500">
                            {isSponsor ? 'Discover and manage your active partnerships with student clubs.' : 'Manage club partnerships and incoming pitches.'}
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-8 space-y-10">
                            {/* Incoming Pitches Section */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-gray-400 uppercase text-[10px] tracking-widest pl-2">Incoming Pitches (from Clubs)</h3>
                                {loading ? (
                                    <div className="flex justify-center py-20">
                                        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
                                    </div>
                                ) : incomingPitches.length === 0 ? (
                                    <Card className="p-12 text-center rounded-[2.5rem] border-dashed border-2 bg-transparent text-gray-400">
                                        <Handshake size={48} className="mx-auto mb-4 opacity-20" />
                                        <p>No new sponsorship pitches at the moment.</p>
                                    </Card>
                                ) : (
                                    incomingPitches.map((pitch) => (
                                        <Card key={pitch.id} className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 overflow-hidden">
                                            <CardContent className="p-8">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="h-14 w-14 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 font-black text-xl">
                                                            {pitch.club?.name?.[0]}
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-lg">{pitch.club?.name}</h4>
                                                            <p className="text-xs text-indigo-600 font-bold">Requesting ${pitch.amount}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            className="rounded-full bg-green-600 hover:bg-green-700 h-10 w-10 p-0"
                                                            onClick={() => handleAction(pitch.id, 'accepted')}
                                                            disabled={processingId === pitch.id}
                                                        >
                                                            {processingId === pitch.id ? <Loader2 size={16} className="animate-spin" /> : <Check size={18} />}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="rounded-full border-red-200 text-red-500 hover:bg-red-50 h-10 w-10 p-0"
                                                            onClick={() => handleAction(pitch.id, 'rejected')}
                                                            disabled={processingId === pitch.id}
                                                        >
                                                            <X size={18} />
                                                        </Button>
                                                    </div>
                                                </div>
                                                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 text-sm text-gray-600 dark:text-gray-300 italic mb-4">
                                                    "{pitch.contract_details}"
                                                </div>
                                                <Button variant="link" size="sm" className="p-0 text-indigo-600 h-auto" asChild>
                                                    <Link href={`/clubs/${pitch.beneficiary_id}`}>View Club Profile →</Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>

                            {/* Sent Offers Section */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-gray-400 uppercase text-[10px] tracking-widest pl-2">Our Sent Offers (Pending Club Review)</h3>
                                {sentOffers.map((offer) => (
                                    <Card key={offer.id} className="rounded-[2.5rem] border-none shadow-sm bg-indigo-50/30 dark:bg-gray-800/50 overflow-hidden">
                                        <CardContent className="p-6">
                                            <div className="flex justify-between items-center mb-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center font-bold text-xs uppercase text-indigo-600">
                                                        {offer.club?.name?.[0]}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-sm">{offer.club?.name}</h4>
                                                        <Badge variant="outline" className="text-[8px] uppercase font-black text-indigo-400 border-indigo-100">Pending Leader Approval</Badge>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-black text-indigo-600 text-lg">${offer.amount}</p>
                                                </div>
                                            </div>
                                            <div className="text-[10px] text-gray-500 italic px-3 py-2 bg-white/50 dark:bg-gray-700/50 rounded-xl border border-indigo-50 dark:border-gray-700">
                                                <strong>Conditions:</strong> "{offer.contract_details}"
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                                {!loading && sentOffers.length === 0 && (
                                    <p className="text-center py-8 text-gray-300 text-xs font-bold uppercase tracking-widest">No pending offers sent.</p>
                                )}
                            </div>

                            {/* Past Partnerships Section */}
                            {pastPartnerships.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="font-bold text-gray-400 uppercase text-xs tracking-widest pl-2 mt-10">Active & Past Partnerships</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {pastPartnerships.map((pitch) => (
                                            <Card key={pitch.id} className="rounded-3xl border-none shadow-sm bg-white dark:bg-gray-800 p-6">
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center font-bold text-xs uppercase">
                                                            {pitch.club?.name?.[0]}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-sm">{pitch.club?.name}</p>
                                                            <Badge variant="outline" className={`text-[10px] ${pitch.status === 'accepted' ? 'text-green-600 border-green-100' : 'text-red-500 border-red-100'}`}>
                                                                {pitch.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <p className="font-bold text-gray-900 dark:text-white">${pitch.amount}</p>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar: New Offer Form and Benefits */}
                        <div className="lg:col-span-4 space-y-6">
                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8">
                                <h3 className="text-xl font-bold mb-4">Send Sponsorship Offer</h3>
                                <form onSubmit={handleSendOffer} className="space-y-4">
                                    <select
                                        value={newOffer.club_id}
                                        onChange={e => setNewOffer({ ...newOffer, club_id: e.target.value })}
                                        className="w-full h-12 px-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 dark:text-white text-sm"
                                        required
                                    >
                                        <option value="">Select Club...</option>
                                        {clubs.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <Input
                                        type="number"
                                        placeholder="Amount ($)"
                                        value={newOffer.amount}
                                        onChange={e => setNewOffer({ ...newOffer, amount: e.target.value })}
                                        className="h-12 rounded-xl bg-gray-50 dark:bg-gray-700/50 border-none px-4"
                                        required
                                    />
                                    <textarea
                                        placeholder="Specific Sponsorship Conditions"
                                        value={newOffer.contract_details}
                                        onChange={e => setNewOffer({ ...newOffer, contract_details: e.target.value })}
                                        className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 border-none dark:text-white min-h-[100px] text-sm"
                                        required
                                    />
                                    <Button type="submit" disabled={sendingOffer} className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12">
                                        {sendingOffer ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Send Offer'}
                                    </Button>
                                </form>
                            </Card>

                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-8">
                                <h3 className="text-xl font-bold mb-4">Partner Benefits</h3>
                                <div className="space-y-4 text-sm text-indigo-100">
                                    <div className="flex items-center gap-3">
                                        <Users size={16} /> Direct access to club members
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Megaphone size={16} /> Featured placement in campus feed
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FileText size={16} /> Official event co-branding
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
