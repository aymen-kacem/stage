import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Plus, Briefcase, Calendar, Trash2, Loader2, Megaphone, Check, X, MessageSquare, Eye, FileText, UserCheck, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function UniversityJobPostings() {
    const { token, user } = useAuth();
    const [offers, setOffers] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedApp, setSelectedApp] = useState<any>(null);
    const [feedback, setFeedback] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const breadcrumbs = [
        { title: user?.user_type === 'publisher' ? 'Publisher Hub' : 'Institutional Suite', href: '/university/dashboard' },
        { title: 'Career Postings', href: '/university/job-postings' }
    ];

    // New Offer Form
    const [newOffer, setNewOffer] = useState({
        title: '',
        description: '',
        type: 'internship',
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
                type: 'internship',
                price_salary: '',
                valid_until: ''
            });
            fetchMyOffers();
            toast.success('Career opportunity published successfully.');
        } catch (error) {
            console.error('Failed to create offer', error);
            toast.error('Failed to publish opportunity.');
        } finally {
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(`Are you sure you want to remove this posting?`)) return;
        try {
            await axios.delete(`/api/offers/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchMyOffers();
            toast.success('Posting removed.');
        } catch (error) {
            console.error('Delete failed', error);
            toast.error('Failed to remove posting.');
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
            toast.success(`Candidate ${status === 'accepted' ? 'accepted' : 'rejected'}. Notification dispatched.`);
            setSelectedApp(null);
            setFeedback('');
            fetchApplications();
        } catch (error) {
            console.error('Failed to update application', error);
            toast.error('Failed to sync decision.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Career Postings - ${user?.user_type === 'publisher' ? 'Publisher' : 'Institutional'} Management`} />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-10">

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                                <Briefcase size={24} />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">Career Postings</h1>
                                <p className="text-gray-500 font-medium italic">Manage official opportunities and institutional recruitments.</p>
                            </div>
                        </div>
                        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                            <DialogTrigger asChild>
                                <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 h-14 px-8 font-black uppercase italic tracking-wider text-xs">
                                    <Plus className="mr-2 h-5 w-5" /> Create Posting
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[650px] rounded-[3rem] border-none p-10">
                                <DialogHeader>
                                    <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">Publish Career Opportunity</DialogTitle>
                                    <DialogDescription className="font-medium text-gray-400">
                                        Identify specific academic or professional criteria for this institutional listing.
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateOffer} className="space-y-6 pt-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Listing Title</Label>
                                        <Input
                                            placeholder="e.g. Research Assistant in AI Ethics"
                                            className="h-14 rounded-2xl bg-gray-50 border-none font-bold italic"
                                            value={newOffer.title}
                                            onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Placement Type</Label>
                                            <select
                                                className="flex h-14 w-full rounded-2xl border-none bg-gray-50 px-4 py-2 text-sm font-bold italic focus:ring-2 focus:ring-indigo-500"
                                                value={newOffer.type}
                                                onChange={(e) => setNewOffer({ ...newOffer, type: e.target.value })}
                                            >
                                                <option value="internship">Academic Internship</option>
                                                <option value="job">Direct Recruitment</option>
                                                <option value="service">Uni Service Role</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Scholarship/Salary</Label>
                                            <Input
                                                placeholder="e.g. Full Exemption or $1200 / mo"
                                                className="h-14 rounded-2xl bg-gray-50 border-none font-bold italic"
                                                value={newOffer.price_salary}
                                                onChange={(e) => setNewOffer({ ...newOffer, price_salary: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Institutional Detail</Label>
                                        <Textarea
                                            placeholder="Specify requirements, lab details, or mission scope..."
                                            className="h-40 rounded-2xl bg-gray-50 border-none font-medium p-4"
                                            value={newOffer.description}
                                            onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Application Deadline</Label>
                                        <Input
                                            type="date"
                                            className="h-14 rounded-2xl bg-gray-50 border-none font-bold"
                                            value={newOffer.valid_until}
                                            onChange={(e) => setNewOffer({ ...newOffer, valid_until: e.target.value })}
                                        />
                                    </div>
                                    <Button type="submit" disabled={isCreating} className="w-full h-14 rounded-2xl bg-black hover:bg-indigo-600 text-white font-black italic uppercase tracking-widest text-xs shadow-2xl transition-all">
                                        {isCreating ? <Loader2 className="animate-spin h-6 w-6" /> : 'Confirm Institutional Posting'}
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-10">
                        {/* Active Listings */}
                        <div className="lg:col-span-7 space-y-8">
                             <div className="flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4">
                                <Megaphone className="text-indigo-600 h-5 w-5" />
                                <h2 className="text-xl font-black uppercase tracking-tight italic">Live Institutional Log</h2>
                            </div>
                            
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-4" />
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-300">Syncing Career Feed</p>
                                </div>
                            ) : (
                                <div className="grid gap-6">
                                    {offers.map((offer) => (
                                        <Card key={offer.id} className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 overflow-hidden group hover:scale-[1.01] transition-all">
                                            <CardContent className="p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                                                <div className="flex items-center space-x-6 w-full md:w-auto">
                                                    <div className="h-16 w-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 shadow-inner group-hover:rotate-6 transition-transform">
                                                        <Briefcase size={28} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="font-black text-xl italic uppercase tracking-tight text-gray-900 dark:text-white">{offer.title}</h3>
                                                        <div className="flex flex-wrap gap-3 mt-2">
                                                            <Badge variant="secondary" className="bg-indigo-50 text-indigo-600 border-none font-black uppercase text-[10px] px-3 py-1">
                                                                {offer.type}
                                                            </Badge>
                                                            <div className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                                <Calendar size={12} className="mr-1" />
                                                                {offer.valid_until ? `Valid until ${new Date(offer.valid_until).toLocaleDateString()}` : 'Institutional Permanent'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                                                    <div className="text-right hidden md:block border-r border-gray-100 pr-4">
                                                        <p className="text-sm font-black text-gray-900 dark:text-white italic uppercase tracking-tight">{offer.price_salary || 'Academy Standard'}</p>
                                                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Global Outreach</p>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 text-red-500 hover:bg-red-50 hover:scale-110 transition-all" onClick={() => handleDelete(offer.id)}>
                                                        <Trash2 size={24} />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                    {offers.length === 0 && (
                                        <Card className="border-dashed border-2 border-gray-100 bg-transparent rounded-[3rem] p-20 text-center">
                                            <Megaphone className="h-16 w-16 text-gray-100 mx-auto mb-6" />
                                            <p className="text-gray-300 font-black uppercase text-xs tracking-[0.3em]">No Active Institutional Postings</p>
                                        </Card>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Candidate Pipeline */}
                        <div className="lg:col-span-5 space-y-8">
                            <div className="flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4">
                                <UserCheck className="text-indigo-600 h-5 w-5" />
                                <h2 className="text-xl font-black uppercase tracking-tight italic">Academy Pipeline</h2>
                            </div>

                            <div className="grid gap-6">
                                {applications.filter(a => a.status === 'pending').map((app) => (
                                    <Card key={app.id} className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 group hover:bg-indigo-50/30 transition-colors">
                                        <div className="flex flex-col gap-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-14 w-14 rounded-[1.2rem] bg-indigo-600 flex items-center justify-center font-black text-white text-xl shadow-lg group-hover:-rotate-3 transition-transform">
                                                        {app.user.name[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-gray-900 dark:text-white uppercase tracking-tight text-lg italic">{app.user.name}</p>
                                                        <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest">Enthusiastic Applicant</p>
                                                    </div>
                                                </div>
                                                <Badge className="bg-amber-50 text-amber-600 border-none font-black text-[9px] uppercase tracking-widest">Pending</Badge>
                                            </div>
                                            
                                            <div className="p-4 bg-gray-50/80 rounded-2xl italic text-xs text-gray-500 line-clamp-2">
                                                 "{app.motivation_letter || 'The candidate provided no additional motivation statement.'}"
                                            </div>

                                            <div className="flex gap-3">
                                                <a href={app.cv_path} target="_blank" rel="noopener noreferrer" className="flex-1">
                                                    <Button variant="outline" className="w-full rounded-2xl h-12 font-black italic uppercase tracking-widest text-[10px] border-2 border-gray-100 hover:bg-white hover:border-indigo-100 gap-2">
                                                        <FileText size={16} /> Portfolio Doc
                                                    </Button>
                                                </a>
                                                <Button
                                                    onClick={() => setSelectedApp(app)}
                                                    className="flex-1 rounded-2xl h-12 font-black italic uppercase tracking-widest text-[10px] bg-black hover:bg-indigo-600 text-white shadow-xl transition-all"
                                                >
                                                    Decision Suite
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                                {applications.filter(a => a.status === 'pending').length === 0 && (
                                    <Card className="border-dashed border-2 border-gray-50 bg-transparent rounded-[3rem] p-20 text-center">
                                        <p className="text-gray-200 font-black uppercase text-[10px] tracking-[0.4em]">Queue Cleared • Global Standard</p>
                                    </Card>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Review Modal */}
                    <Dialog open={!!selectedApp} onOpenChange={(open) => !open && setSelectedApp(null)}>
                        <DialogContent className="sm:max-w-[600px] rounded-[3.5rem] border-none p-12">
                            <DialogHeader>
                                <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">Candidate Adjudication</DialogTitle>
                                <DialogDescription className="font-medium text-gray-400">
                                    Finalizing institutional response for <span className="text-indigo-600 font-black uppercase">{selectedApp?.user.name}</span>.
                                </DialogDescription>
                            </DialogHeader>

                            {selectedApp && (
                                <div className="space-y-8 pt-8 text-center md:text-left">
                                    <div className="bg-gray-50/80 p-6 rounded-[2rem] border-l-4 border-indigo-600">
                                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-3 font-sans">Student Statement</p>
                                        <p className="text-sm font-medium italic text-gray-700 leading-relaxed">
                                            "{selectedApp.motivation_letter || 'Academic intent remains unspecified.'}"
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Official Institutional Feedback</Label>
                                        <Textarea
                                            placeholder="Compose the official notification..."
                                            value={feedback}
                                            onChange={(e) => setFeedback(e.target.value)}
                                            className="h-40 rounded-[2rem] border-gray-100 bg-gray-50/50 p-6 font-medium focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pb-4">
                                        <Button
                                            onClick={() => handleApplicationDecision('rejected')}
                                            disabled={isProcessing || !feedback}
                                            variant="ghost"
                                            className="h-16 rounded-2xl font-black text-red-500 hover:bg-red-50 gap-3 italic uppercase tracking-[0.1em] text-[11px]"
                                        >
                                            <X size={20} /> Decline Candidate
                                        </Button>
                                        <Button
                                            onClick={() => handleApplicationDecision('accepted')}
                                            disabled={isProcessing || !feedback}
                                            className="h-16 rounded-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white gap-3 italic uppercase tracking-[0.1em] text-[11px] shadow-2xl shadow-indigo-100"
                                        >
                                            <Check size={20} /> Validate Selection
                                        </Button>
                                    </div>
                                    {!feedback && <p className="text-[9px] text-center text-amber-500 font-black uppercase tracking-[0.3em]">* Institutional protocol requires a formal statement</p>}
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
             <style dangerouslySetInnerHTML={{ __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.03), 0 30px 60px -30px rgba(0,0,0,0.05);
                }
            ` }} />
        </AppLayout>
    );
}
