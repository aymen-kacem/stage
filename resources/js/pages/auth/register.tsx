import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { User, Building, GraduationCap, Briefcase, Megaphone, Loader2, ArrowRight, ShieldCheck, Mail, Key, Users } from 'lucide-react';

export default function Register() {
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        user_type: 'student' as 'student' | 'club' | 'company' | 'sponsor' | 'publisher',
        company_name: '',
        student_level: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                login(data.user, data.token);
                window.location.href = '/dashboard';
            } else {
                // Handle Laravel validation format or generic message
                const processedErrors = data.errors || data;
                setErrors(processedErrors);

                if (data.message && !processedErrors.general) {
                    setErrors(prev => ({ ...prev, general: data.message }));
                }
            }
        } catch (error) {
            setErrors({ general: 'An error occurred during registration sequence' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    return (
        <AuthSimpleLayout
            title="Create Account"
            description="Join the community and start collaborating with others."
        >
            <form onSubmit={handleSubmit} className="space-y-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key="form-content"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* Profile Type Selector */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <ShieldCheck size={12} className="text-indigo-400" /> Account Type
                            </Label>
                            <Select
                                value={formData.user_type}
                                onValueChange={(value: any) => setFormData({ ...formData, user_type: value })}
                            >
                                <SelectTrigger className="h-16 bg-white/[0.05] border-white/10 rounded-2xl text-white font-black italic text-lg px-6 hover:bg-white/10 transition-all border-none focus-within:ring-2 focus-within:ring-indigo-600">
                                    <SelectValue placeholder="Select Sector" />
                                </SelectTrigger>
                                <SelectContent className="bg-black border-white/10 rounded-2xl p-2 text-white overflow-hidden">
                                    <SelectItem value="student" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 transition-all cursor-pointer text-white">Student</SelectItem>
                                    <SelectItem value="club" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 transition-all cursor-pointer text-white">Club / Association</SelectItem>
                                    <SelectItem value="company" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 transition-all cursor-pointer text-white">Company</SelectItem>
                                    <SelectItem value="sponsor" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 transition-all cursor-pointer text-white">Sponsor</SelectItem>
                                    <SelectItem value="publisher" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 transition-all cursor-pointer text-white">University</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Name Field */}
                        <div className="space-y-2">
                            <Label htmlFor="name" className="flex items-center gap-2">
                                <User size={12} className="text-indigo-400" />
                                {formData.user_type === 'club' ? 'Club Name' :
                                    formData.user_type === 'publisher' ? 'Admin Name' :
                                        'Full Name'}
                            </Label>
                            <Input
                                id="name"
                                name="name"
                                type="text"
                                required
                                placeholder={formData.user_type === 'club' ? 'Robotics Nexus' : 'Entity Name...'}
                                value={formData.name}
                                onChange={handleChange}
                            />
                            {errors.name && <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mt-2">{errors.name}</p>}
                        </div>

                        {/* Conditional Company Field */}
                        {(formData.user_type === 'sponsor' || formData.user_type === 'company') && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="space-y-2"
                            >
                                <Label htmlFor="company_name" className="flex items-center gap-2 text-indigo-400">
                                    <Building size={12} /> Company Name
                                </Label>
                                <Input
                                    id="company_name"
                                    name="company_name"
                                    type="text"
                                    required
                                    placeholder="TechCorp Global"
                                    // @ts-ignore
                                    value={formData.company_name || ''}
                                    onChange={handleChange}
                                />
                                {errors.company_name && <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2">{errors.company_name}</p>}
                            </motion.div>
                        )}

                        {/* Student Level */}
                        {formData.user_type === 'student' && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="space-y-2"
                            >
                                <Label className="flex items-center gap-2 text-indigo-400">
                                    <GraduationCap size={12} /> Academic Level
                                </Label>
                                <Select
                                    // @ts-ignore
                                    value={formData.student_level || ''}
                                    onValueChange={(value) => setFormData({ ...formData, student_level: value })}
                                >
                                    <SelectTrigger className="h-16 bg-white/[0.05] border-white/10 rounded-2xl text-white font-black italic text-lg px-6 hover:bg-white/10 transition-all border-none focus-within:ring-2 focus-within:ring-indigo-600">
                                        <SelectValue placeholder="Vector Selection" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-black border-white/10 rounded-2xl p-2 text-white">
                                        <SelectItem value="L1" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 cursor-pointer text-white">L1 / Junior</SelectItem>
                                        <SelectItem value="L2" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 cursor-pointer text-white">L2 / Sophomore</SelectItem>
                                        <SelectItem value="L3" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 cursor-pointer text-white">L3 / Senior</SelectItem>
                                        <SelectItem value="M1" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 cursor-pointer text-white">M1 / Master I</SelectItem>
                                        <SelectItem value="M2" className="p-4 rounded-xl hover:bg-indigo-600 focus:bg-indigo-600 cursor-pointer text-white">M2 / Master II</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.student_level && <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2">{errors.student_level}</p>}
                            </motion.div>
                        )}

                        {/* Email & Passwords */}
                        <div className="space-y-6 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="flex items-center gap-2">
                                    <Mail size={12} className="text-indigo-400" /> Email Address
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    placeholder="entity@nexus.edu"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                                {errors.email && <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2">{errors.email}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password_confirmation">Confirm</Label>
                                    <Input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={formData.password_confirmation}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            {errors.password && <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2">{errors.password}</p>}
                        </div>
                    </motion.div>
                </AnimatePresence>

                <Button type="submit" className="w-full relative group overflow-hidden" disabled={loading}>
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {loading ? <Loader2 className="animate-spin" /> : 'Create Account'}
                        {!loading && <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>

                <div className="pt-8 text-center">
                    <p className="text-sm font-medium text-gray-500">
                        Existing entity?{' '}
                        <Link href="/login" className="text-white font-black italic uppercase tracking-tighter hover:text-indigo-400 transition-colors ml-2">
                            Log In
                        </Link>
                    </p>
                </div>
            </form>
        </AuthSimpleLayout>
    );
}
