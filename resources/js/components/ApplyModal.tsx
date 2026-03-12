import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, FileText, Upload } from 'lucide-react';
import axios from 'axios';

interface ApplyModalProps {
    isOpen: boolean;
    onClose: () => void;
    openingId?: number; // For Club Role
    offerId?: number;   // For Company Offer
    title: string;
    token: string | null;
}

export default function ApplyModal({ isOpen, onClose, openingId, offerId, title, token }: ApplyModalProps) {
    const [loading, setLoading] = useState(false);
    const [cv, setCv] = useState<File | null>(null);
    const [motivation, setMotivation] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!cv) {
            setError("Please upload your CV.");
            return;
        }

        setLoading(true);
        setError(null);

        const formData = new FormData();
        if (offerId) formData.append('offer_id', offerId.toString());
        if (openingId) formData.append('club_role_opening_id', openingId.toString());
        formData.append('cv', cv);
        formData.append('motivation_letter', motivation);

        try {
            await axios.post('/api/applications', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            onClose();
            // Reset form
            setCv(null);
            setMotivation('');
        } catch (err: any) {
            console.error('Application error:', err);
            setError(err.response?.data?.message || "Failed to submit application. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] rounded-[2rem]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight">Apply for Position</DialogTitle>
                    <DialogDescription className="font-medium text-gray-500">
                        Interested in <span className="text-indigo-600 font-bold">{title}</span>? Send your profile.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="space-y-3">
                        <Label htmlFor="cv" className="text-xs font-bold uppercase tracking-widest text-gray-400">Your CV (PDF preferred)</Label>
                        <div className="relative group">
                            <Input
                                id="cv"
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => setCv(e.target.files ? e.target.files[0] : null)}
                                className="hidden"
                                required
                            />
                            <label
                                htmlFor="cv"
                                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer bg-gray-50 hover:bg-white hover:border-indigo-400 transition-all group-hover:shadow-md"
                            >
                                {cv ? (
                                    <div className="flex items-center gap-2 text-indigo-600 font-bold">
                                        <FileText size={20} />
                                        <span className="truncate max-w-[200px]">{cv.name}</span>
                                    </div>
                                ) : (
                                    <>
                                        <Upload className="h-8 w-8 text-gray-400 mb-2 group-hover:text-indigo-500 transition-colors" />
                                        <span className="text-xs font-semibold text-gray-500 group-hover:text-indigo-600">Click to upload doc</span>
                                    </>
                                )}
                            </label>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Label htmlFor="motivation" className="text-xs font-bold uppercase tracking-widest text-gray-400">Motivation Letter (Optional)</Label>
                        <Textarea
                            id="motivation"
                            placeholder="Why are you a good fit for this role?"
                            value={motivation}
                            onChange={(e) => setMotivation(e.target.value)}
                            className="h-32 rounded-2xl border-gray-200 focus:ring-indigo-600"
                        />
                    </div>

                    {error && <p className="text-xs font-bold text-red-500 uppercase tracking-tight">{error}</p>}

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="ghost" onClick={onClose} className="flex-1 rounded-xl font-bold uppercase tracking-wide">
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold uppercase tracking-wide shadow-lg shadow-indigo-100">
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Submit Application"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
