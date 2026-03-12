import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Plus, Briefcase, Calendar, Trash2, Loader2, Megaphone, Check, X, MessageSquare, Eye, FileText, UserCheck } from 'lucide-react';
import axios from 'axios';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function JobPostings() {
    const { token, user } = useAuth();
    const [offers, setOffers] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedApp, setSelectedApp] = useState<any>(null);
    const [feedback, setFeedback] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const isSponsor = ['sponsor', 'university', 'publisher'].includes(user?.user_type || '');

    const breadcrumbs = [
        { 
            title: ['university', 'publisher'].includes(user?.user_type || '') ? 'Institutional Suite' : (user?.user_type === 'sponsor' ? 'Brand Dashboard' : 'Recruiter Suite'), 
            href: ['university', 'publisher'].includes(user?.user_type || '') ? '/university/dashboard' : (user?.user_type === 'sponsor' ? '/sponsor/dashboard' : '/company/dashboard') 
        },
        { title: isSponsor ? 'Deals & Offers' : 'Job Postings', href: '/company/job-postings' }
    ];

    // New Offer Form
    const [newOffer, setNewOffer] = useState({
        title: '',
        description: '',
        type: isSponsor ? 'deal' : 'internship',
        price_salary: '',
        valid_until: ''
    });

    useEffect(() => {
        fetchMyOffers();
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const res = await axios.get('/api/professional/applications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplications(res.data);
        } catch (error) {
            console.error('Failed to fetch applications', error);
        }
    };

    const fetchMyOffers = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/professional/offers', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOffers(res.data);
        } catch (error) {
            console.error('Failed to fetch offers', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateOffer = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await axios.post('/api/offers', newOffer, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowCreateModal(false);
            setNewOffer({
                title: '',
                description: '',
                type: isSponsor ? 'deal' : 'internship',
                price_salary: '',
                valid_until: ''
            });
            fetchMyOffers();
        } catch (error) {
            console.error('Failed to create offer', error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(`Are you sure you want to delete this ${isSponsor ? 'deal' : 'posting'}?`)) return;
        try {
            await axios.delete(`/api/offers/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchMyOffers();
        } catch (error) {
            console.error('Delete failed', error);
        }
    };

    const handleApplicationDecision = async (status: 'accepted' | 'rejected') => {
        if (!selectedApp) return;
        setIsProcessing(true);
        try {
            await axios.patch(`/api/applications/${selectedApp.id}/status`, {
                status,
                feedback_message: feedback
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Candidate ${status === 'accepted' ? 'accepted' : 'rejected'}. Message sent.`);
            setSelectedApp(null);
            setFeedback('');
            fetchApplications();
        } catch (error) {
            console.error('Failed to update application', error);
            toast.error('Failed to send decision.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${isSponsor ? 'My Deals' : 'My Job Postings'} - Campus Ecosystem`} />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-6">

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                                {isSponsor ? 'Deals & Offers' : 'Job Postings'}
                            </h1>
                            <p className="text-gray-500">
                                {isSponsor ? 'Manage your brand awareness campaigns and student discounts.' : 'Manage your active recruitment listings.'}
                            </p>
                        </div>
                        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                            <DialogTrigger asChild>
                                <Button className={`rounded-full shadow-lg ${isSponsor ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-200' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'}`}>
                                    {isSponsor ? <Megaphone className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                                    {isSponsor ? 'Create Deal' : 'Create Posting'}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[600px] rounded-[2.5rem] border-none">
                                <DialogHeader>
                                    <DialogTitle>{isSponsor ? 'Publish a New Deal' : 'Post a New Opportunity'}</DialogTitle>
                                    <DialogDescription>
                                        {isSponsor ? 'Your offer will be displayed to students in their campus feed and deals section.' : 'Your posting will be visible in the student swipe feed and offers list.'}
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateOffer} className="space-y-4 pt-4">
                                    <div className="space-y-2">
                                        <Label>Title</Label>
                                        <Input
                                            placeholder={isSponsor ? "e.g. 50% Off Monthly Subscription" : "e.g. Software Engineer Intern"}
                                            value={newOffer.title}
                                            onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Category</Label>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                value={newOffer.type}
                                                onChange={(e) => setNewOffer({ ...newOffer, type: e.target.value })}
                                            >
                                                {isSponsor ? (
                                                    <>
                                                        <option value="deal">Student Deal</option>
                                                        <option value="discount">Flash Discount</option>
                                                        <option value="contest">Contest/Giveaway</option>
                                                    </>
                                                ) : (
                                                    <>
                                                        <option value="internship">Internship</option>
                                                        <option value="job">Full-time Job</option>
                                                    </>
                                                )}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{isSponsor ? 'Deal Value' : 'Budget/Salary'}</Label>
                                            <Input
                                                placeholder={isSponsor ? "e.g. 20% OFF" : "$1500 / month"}
                                                value={newOffer.price_salary}
                                                onChange={(e) => setNewOffer({ ...newOffer, price_salary: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Description {isSponsor ? '& How to Redeem' : '& Requirements'}</Label>
                                        <Textarea
                                            placeholder={isSponsor ? "How can students get this deal?" : "Describe the role..."}
                                            className="h-32"
                                            value={newOffer.description}
                                            onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Offer Expiry</Label>
                                        <Input
                                            type="date"
                                            value={newOffer.valid_until}
                                            onChange={(e) => setNewOffer({ ...newOffer, valid_until: e.target.value })}
                                        />
                                    </div>
                                    <Button type="submit" disabled={isCreating} className={`w-full rounded-xl h-12 ${isSponsor ? 'bg-orange-600' : 'bg-indigo-600'}`}>
                                        {isCreating ? <Loader2 className="animate-spin h-5 w-5" /> : (isSponsor ? 'Publish Deal' : 'Publish Posting')}
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Listings */}
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {offers.map((offer) => (
                                <Card key={offer.id} className="rounded-3xl border-none shadow-premium bg-white dark:bg-gray-800 overflow-hidden group">
                                    <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                                        <div className="flex items-center space-x-6">
                                            <div className="h-16 w-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600">
                                                <Briefcase size={28} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-xl">{offer.title}</h3>
                                                <div className="flex flex-wrap gap-3 mt-1">
                                                    <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-100 uppercase text-[10px]">
                                                        {offer.type}
                                                    </Badge>
                                                    <div className="flex items-center text-xs text-gray-500">
                                                        <Calendar size={12} className="mr-1" />
                                                        Till {offer.valid_until ? new Date(offer.valid_until).toLocaleDateString() : 'Indefinite'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right hidden md:block">
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{offer.price_salary || 'Competitive'}</p>
                                                <p className="text-[10px] text-gray-400">Applications: 12</p>
                                            </div>
                                            <Button variant="ghost" size="icon" className="rounded-full text-red-500 hover:bg-red-50" onClick={() => handleDelete(offer.id)}>
                                                <Trash2 size={20} />
                                            </Button>
                                        </div>
                                    </CardContent>
                                    <div className="bg-gray-50/50 dark:bg-gray-700/30 px-6 py-3 border-t border-gray-100 dark:border-gray-700 text-xs flex justify-between items-center">
                                        <span className="text-gray-400 italic">"Visible to 4.5k students"</span>
                                        <Link href="/offers" className="text-indigo-600 font-bold hover:underline">View in Dashboard →</Link>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Recruitment Dashboard - Applications */}
                    {!isSponsor && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <UserCheck className="text-indigo-600" />
                                <h2 className="text-2xl font-black uppercase tracking-tight italic">Candidate Pipeline</h2>
                            </div>

                            <div className="grid gap-4">
                                {applications.filter(a => a.status === 'pending').map((app) => (
                                    <Card key={app.id} className="rounded-3xl border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600">
                                                    {app.user.name[0]}
                                                </div>
                                                <div>
                                                    <p className="font-black text-gray-900">{app.user.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Applied for: {app.offer?.title}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                <a href={app.cv_path} target="_blank" rel="noopener noreferrer">
                                                    <Button variant="outline" size="sm" className="rounded-xl font-bold gap-2">
                                                        <FileText size={14} /> View CV
                                                    </Button>
                                                </a>
                                                <Button
                                                    onClick={() => setSelectedApp(app)}
                                                    className="rounded-xl font-black bg-black text-white px-6"
                                                >
                                                    Review & Decide
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                                {applications.filter(a => a.status === 'pending').length === 0 && (
                                    <Card className="border-dashed border-2 border-gray-100 bg-transparent rounded-[2rem] p-10 text-center">
                                        <p className="text-gray-300 font-black uppercase text-[10px] tracking-widest">No pending candidates</p>
                                    </Card>
                                )}
                            </div>
                        </div>
                    )}

                    {!loading && offers.length === 0 && (
                        <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm">
                            <Megaphone className="h-16 w-16 text-gray-200 mx-auto mb-4" />
                            <h3 className="text-xl font-bold">No active postings</h3>
                            <p className="text-gray-500 mb-8">Start recruiting by creating your first opportunity.</p>
                            <Button className="rounded-full" onClick={() => setShowCreateModal(true)}>
                                Create Posting
                            </Button>
                        </div>
                    )}

                    {/* Review Modal */}
                    <Dialog open={!!selectedApp} onOpenChange={(open) => !open && setSelectedApp(null)}>
                        <DialogContent className="sm:max-w-[550px] rounded-[2.5rem] border-none">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black uppercase italic tracking-tight">Review Candidate</DialogTitle>
                                <DialogDescription className="font-medium">
                                    Send your final decision to <span className="text-indigo-600 font-bold">{selectedApp?.user.name}</span>.
                                </DialogDescription>
                            </DialogHeader>

                            {selectedApp && (
                                <div className="space-y-6 pt-4">
                                    <div className="bg-gray-50 p-4 rounded-2xl">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Motivation Letter</p>
                                        <p className="text-sm font-medium italic text-gray-600">
                                            "{selectedApp.motivation_letter || 'No letter provided.'}"
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Decision Feedback (Sent to student)</Label>
                                        <Textarea
                                            placeholder="Write your message here... (e.g. Next steps for interview or reason for rejection)"
                                            value={feedback}
                                            onChange={(e) => setFeedback(e.target.value)}
                                            className="h-32 rounded-2xl border-gray-100"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pb-2">
                                        <Button
                                            onClick={() => handleApplicationDecision('rejected')}
                                            disabled={isProcessing || !feedback}
                                            variant="ghost"
                                            className="h-14 rounded-2xl font-black text-red-500 hover:bg-red-50 gap-2"
                                        >
                                            <X size={20} /> Refuse Candidate
                                        </Button>
                                        <Button
                                            onClick={() => handleApplicationDecision('accepted')}
                                            disabled={isProcessing || !feedback}
                                            className="h-14 rounded-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-lg shadow-indigo-100"
                                        >
                                            <Check size={20} /> Accept Candidate
                                        </Button>
                                    </div>
                                    {!feedback && <p className="text-[9px] text-center text-amber-500 font-black uppercase tracking-tighter">* A message is required for all candidate decisions</p>}
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </AppLayout>
    );
}
