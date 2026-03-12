import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface UserData {
    name: string;
    email: string;
    bio?: string | null;
    user_type?: 'student' | 'club' | 'company' | 'sponsor' | 'publisher';
    student_level?: string;
    company_name?: string;
    company_description?: string;
    website?: string;
}

interface EditBioModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentUser: UserData;
    onUpdate: (data: UserData) => Promise<void>;
}

export default function EditBioModal({ isOpen, onClose, currentUser, onUpdate }: EditBioModalProps) {
    const [name, setName] = useState(currentUser.name);
    const [email, setEmail] = useState(currentUser.email);
    const [bio, setBio] = useState(currentUser.bio || '');
    const [userType, setUserType] = useState(currentUser.user_type || 'student');
    const [studentLevel, setStudentLevel] = useState(currentUser.student_level || 'L1');
    const [companyName, setCompanyName] = useState(currentUser.company_name || '');
    const [companyDescription, setCompanyDescription] = useState(currentUser.company_description || '');
    const [website, setWebsite] = useState(currentUser.website || '');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setName(currentUser.name);
            setEmail(currentUser.email);
            setBio(currentUser.bio || '');
            setUserType(currentUser.user_type || 'student');
            setStudentLevel(currentUser.student_level || 'L1');
            setCompanyName(currentUser.company_name || '');
            setCompanyDescription(currentUser.company_description || '');
            setWebsite(currentUser.website || '');
            setError('');
        }
    }, [isOpen, currentUser]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await onUpdate({
                name,
                email,
                bio,
                user_type: userType,
                student_level: userType === 'student' ? studentLevel : undefined,
                company_name: ['sponsor', 'company'].includes(userType) ? companyName : undefined,
                company_description: ['sponsor', 'company'].includes(userType) ? companyDescription : undefined,
                website: ['sponsor', 'company'].includes(userType) ? website : undefined,
            });
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const isInstitutional = ['club', 'publisher'].includes(userType);
    const isProfessional = ['sponsor', 'company'].includes(userType);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] border-none shadow-premium">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight">Edit Profile</DialogTitle>
                    <DialogDescription>
                        Update your public identity on the Campus Ecosystem.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-1">
                    <div className="grid gap-2">
                        <Label htmlFor="user_type" className="text-xs font-bold uppercase text-gray-400">Profile Type</Label>
                        <Select value={userType} onValueChange={(val: any) => setUserType(val)}>
                            <SelectTrigger className="rounded-xl bg-gray-50 border-none h-11">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-xl">
                                <SelectItem value="student">Student</SelectItem>
                                <SelectItem value="club">Student Club</SelectItem>
                                <SelectItem value="company">Company / Recruiter</SelectItem>
                                <SelectItem value="sponsor">Sponsor</SelectItem>
                                <SelectItem value="publisher">University Publisher</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="name" className="text-xs font-bold uppercase text-gray-400">
                            {userType === 'club' ? 'Club Name' : (userType === 'publisher' ? 'Faculty/Publisher Name' : 'Full Name')}
                        </Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="rounded-xl bg-gray-50 border-none h-11"
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email" className="text-xs font-bold uppercase text-gray-400">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="rounded-xl bg-gray-50 border-none h-11"
                            required
                        />
                    </div>

                    {userType === 'student' && (
                        <div className="grid gap-2">
                            <Label htmlFor="student_level" className="text-xs font-bold uppercase text-gray-400">Level</Label>
                            <Select value={studentLevel} onValueChange={setStudentLevel}>
                                <SelectTrigger className="rounded-xl bg-gray-50 border-none h-11">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-none shadow-xl">
                                    <SelectItem value="L1">License 1</SelectItem>
                                    <SelectItem value="L2">License 2</SelectItem>
                                    <SelectItem value="L3">License 3</SelectItem>
                                    <SelectItem value="M1">Master 1</SelectItem>
                                    <SelectItem value="M2">Master 2</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {isProfessional && (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="company_name" className="text-xs font-bold uppercase text-gray-400">Organization Name</Label>
                                <Input
                                    id="company_name"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    placeholder="e.g. Google"
                                    className="rounded-xl bg-gray-50 border-none h-11"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="website" className="text-xs font-bold uppercase text-gray-400">Website URL</Label>
                                <Input
                                    id="website"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    placeholder="https://example.com"
                                    className="rounded-xl bg-gray-50 border-none h-11"
                                />
                            </div>
                        </>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="bio" className="text-xs font-bold uppercase text-gray-400">Bio / Description</Label>
                        <Textarea
                            id="bio"
                            placeholder={userType === 'student' ? "Tell us about your studies..." : "Tell us about your organization..."}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="rounded-xl bg-gray-50 border-none min-h-[100px]"
                            rows={3}
                        />
                    </div>

                    {error && (
                        <p className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>
                    )}

                    <DialogFooter className="pt-4 gap-2">
                        <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="rounded-xl flex-1 h-11 border-gray-200">
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="rounded-xl flex-1 h-11 bg-indigo-600 hover:bg-indigo-700">
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Save changes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
