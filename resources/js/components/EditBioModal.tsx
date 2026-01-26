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

interface UserData {
    name: string;
    email: string;
    bio?: string | null;
    user_type?: 'student' | 'sponsor';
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
    const [studentLevel, setStudentLevel] = useState(currentUser.student_level || 'university');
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
            setStudentLevel(currentUser.student_level || 'university');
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
                company_name: userType === 'sponsor' ? companyName : undefined,
                company_description: userType === 'sponsor' ? companyDescription : undefined,
                website: userType === 'sponsor' ? website : undefined,
            });
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>
                        Complete your profile as a Student or Sponsor to access all features.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-1">
                    <div className="grid gap-2">
                        <Label htmlFor="user_type">I am a...</Label>
                        <Select value={userType} onValueChange={(val: any) => setUserType(val)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="student">Student</SelectItem>
                                <SelectItem value="sponsor">Sponsor / Company</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {userType === 'student' ? (
                        <div className="grid gap-2">
                            <Label htmlFor="student_level">Education Level</Label>
                            <Select value={studentLevel} onValueChange={setStudentLevel}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="university">University</SelectItem>
                                    <SelectItem value="high_school">High School</SelectItem>
                                    <SelectItem value="lower">Middle/Primary School</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    ) : (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="company_name">Company Name</Label>
                                <Input
                                    id="company_name"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    placeholder="e.g. Acme Corp"
                                    required={userType === 'sponsor'}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="website">Website URL</Label>
                                <Input
                                    id="website"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    placeholder="https://example.com"
                                />
                            </div>
                        </>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="bio">Bio / Description</Label>
                        <Textarea
                            id="bio"
                            placeholder={userType === 'student' ? "Tell us about your studies..." : "Tell us about your organization..."}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={3}
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-600">{error}</p>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Save changes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
