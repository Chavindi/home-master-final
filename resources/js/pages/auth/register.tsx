import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    User, 
    Mail, 
    Phone, 
    MapPin, 
    Calendar, 
    Users, 
    Briefcase, 
    DollarSign, 
    FileText, 
    Shield, 
    CheckCircle, 
    ArrowRight,
    X,
    Plus
} from 'lucide-react';
import GuestLayout from '@/layouts/guest-layout';
import ChatbotMessage from '@/components/ChatbotMessage';
import Chatbot from '@/components/Chatbot';

export default function Register() {
    const [selectedRole, setSelectedRole] = useState<'customer' | 'laborer'>('customer');
    const [skills, setSkills] = useState<string[]>([]);
    const [newSkill, setNewSkill] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    // Initialize form data and role from chatbot data
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const accountType = urlParams.get('account_type');
        
        if (accountType === 'customer' || accountType === 'laborer') {
            setSelectedRole(accountType);
            setData('role', accountType);
        }
    }, []);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        password_confirmation: '',
        role: 'customer',
        skills: [] as string[],
        experience_years: 0,
        experience_description: '',
        hourly_rate: 0,
        id_document_type: 'passport',
        id_document_number: '',
        date_of_birth: '',
        gender: 'male',
    });

    const availableSkills = [
        'Plumbing', 'Electrical', 'Cleaning', 'Gardening', 'Painting',
        'Carpentry', 'Roofing', 'Masonry', 'HVAC', 'Landscaping',
        'Moving', 'Pet Care', 'Child Care', 'Elder Care', 'Cooking',
        'Laundry', 'Ironing', 'Housekeeping', 'Maintenance', 'Repairs'
    ];

    const addSkill = () => {
        if (newSkill && !skills.includes(newSkill)) {
            const updatedSkills = [...skills, newSkill];
            setSkills(updatedSkills);
            setData('skills', updatedSkills);
            setNewSkill('');
        }
    };

    const removeSkill = (skillToRemove: string) => {
        const updatedSkills = skills.filter(skill => skill !== skillToRemove);
        setSkills(updatedSkills);
        setData('skills', updatedSkills);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('register.post'), {
            onSuccess: () => {
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 5000);
            }
        });
    };

    return (
        <GuestLayout>
            <Head title="Register - Home Services Platform" />
            
            <div className="min-h-screen bg-gradient-to-br from-[#008ACC]/10 via-white to-[#00BBAA]/10">
                {/* Hero Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#002C54]/10 to-[#004477]/10"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        <div className="text-center">
                            <h1 className="text-4xl md:text-6xl font-bold text-[#002C54] mb-4">
                                Join Our
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#008ACC] to-[#005C99]">
                                    Community
                                </span>
                            </h1>
                            <p className="text-lg md:text-xl text-[#004477]/70 max-w-2xl mx-auto mb-8">
                                Create your account and start connecting with trusted professionals or find work opportunities today.
                            </p>
                            
                            <div className="flex items-center justify-center gap-8 text-sm text-[#004477]/70">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="h-5 w-5 text-[#33CC88]" />
                                    <span>Free to join</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Shield className="h-5 w-5 text-[#008ACC]" />
                                    <span>Secure platform</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users className="h-5 w-5 text-[#FFCC00]" />
                                    <span>Trusted community</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Chatbot Message */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
                    <ChatbotMessage />
                </div>

                {/* Registration Form */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-[#E6CC00]/10 p-8"
                    >
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-[#002C54] mb-2">Create Your Account</h2>
                            <p className="text-[#004477]/70">Choose your role and provide your details to get started</p>
                        </div>

                        {/* Role Selection */}
                        <div className="mb-8">
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => {
                                        setSelectedRole('customer');
                                        setData('role', 'customer');
                                    }}
                                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                                        selectedRole === 'customer'
                                            ? 'border-[#008ACC] bg-[#008ACC]/10 text-[#008ACC]'
                                            : 'border-[#005C99]/20 hover:border-[#005C99]/40 text-[#004477]/70'
                                    }`}
                                >
                                    <div className="flex items-center justify-center gap-3">
                                        <User className="h-6 w-6" />
                                        <span className="font-semibold">Customer</span>
                                    </div>
                                    <p className="text-sm mt-2 opacity-75">Find skilled professionals for your home services</p>
                                </button>
                                
                                <button
                                    onClick={() => {
                                        setSelectedRole('laborer');
                                        setData('role', 'laborer');
                                    }}
                                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                                        selectedRole === 'laborer'
                                            ? 'border-[#FFCC00] bg-[#FFCC00]/10 text-[#FFCC00]'
                                            : 'border-[#005C99]/20 hover:border-[#005C99]/40 text-[#004477]/70'
                                    }`}
                                >
                                    <div className="flex items-center justify-center gap-3">
                                        <Briefcase className="h-6 w-6" />
                                        <span className="font-semibold">Laborer</span>
                                    </div>
                                    <p className="text-sm mt-2 opacity-75">Offer your skills and find work opportunities</p>
                                </button>
                            </div>
                        </div>

                        {/* Success Message */}
                        <AnimatePresence>
                            {showSuccess && (
                                <motion.div
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="mb-6 p-4 bg-[#33CC88]/10 border border-[#33CC88]/20 rounded-xl"
                                >
                                    <div className="flex items-center gap-3">
                                        <CheckCircle className="h-5 w-5 text-[#33CC88]" />
                                        <span className="text-[#002C54] font-medium">Account created successfully! Welcome to our platform.</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Registration Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Basic Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-[#002C54] mb-2">
                                        <User className="inline h-4 w-4 mr-2" />
                                        Full Name
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                        placeholder="Enter your full name"
                                    />
                                    {errors.name && <p className="text-[#FF8000] text-sm mt-1">{errors.name}</p>}
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-[#002C54] mb-2">
                                        <Mail className="inline h-4 w-4 mr-2" />
                                        Email Address
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                        placeholder="Enter your email"
                                    />
                                    {errors.email && <p className="text-[#FF8000] text-sm mt-1">{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="phone" className="block text-sm font-medium text-[#002C54] mb-2">
                                        <Phone className="inline h-4 w-4 mr-2" />
                                        Phone Number
                                    </label>
                                    <input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                        placeholder="Enter your phone number"
                                    />
                                    {errors.phone && <p className="text-[#FF8000] text-sm mt-1">{errors.phone}</p>}
                                </div>

                                <div>
                                    <label htmlFor="address" className="block text-sm font-medium text-[#002C54] mb-2">
                                        <MapPin className="inline h-4 w-4 mr-2" />
                                        Address
                                    </label>
                                    <textarea
                                        id="address"
                                        value={data.address}
                                        onChange={(e) => setData('address', e.target.value)}
                                        required
                                        rows={3}
                                        className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                        placeholder="Enter your address"
                                    />
                                    {errors.address && <p className="text-[#FF8000] text-sm mt-1">{errors.address}</p>}
                                </div>
                            </div>

                            {/* Laborer-specific fields */}
                            {selectedRole === 'laborer' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6 border-t border-[#005C99]/10 pt-6"
                                >
                                    <h3 className="text-xl font-semibold text-[#002C54]">Professional Information</h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label htmlFor="date_of_birth" className="block text-sm font-medium text-[#002C54] mb-2">
                                                <Calendar className="inline h-4 w-4 mr-2" />
                                                Date of Birth
                                            </label>
                                            <input
                                                id="date_of_birth"
                                                type="date"
                                                value={data.date_of_birth}
                                                onChange={(e) => setData('date_of_birth', e.target.value)}
                                                required
                                                className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54]"
                                            />
                                            {errors.date_of_birth && <p className="text-[#FF8000] text-sm mt-1">{errors.date_of_birth}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="gender" className="block text-sm font-medium text-[#002C54] mb-2">
                                                <Users className="inline h-4 w-4 mr-2" />
                                                Gender
                                            </label>
                                            <select
                                                id="gender"
                                                value={data.gender}
                                                onChange={(e) => setData('gender', e.target.value)}
                                                className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54]"
                                            >
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="other">Other</option>
                                            </select>
                                            {errors.gender && <p className="text-[#FF8000] text-sm mt-1">{errors.gender}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="experience_years" className="block text-sm font-medium text-[#002C54] mb-2">
                                                <Briefcase className="inline h-4 w-4 mr-2" />
                                                Years of Experience
                                            </label>
                                            <input
                                                id="experience_years"
                                                type="number"
                                                min="0"
                                                max="50"
                                                value={data.experience_years || ''}
                                                onChange={(e) => setData('experience_years', e.target.value ? parseInt(e.target.value) : 0)}
                                                required
                                                className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                                placeholder="0"
                                            />
                                            {errors.experience_years && <p className="text-[#FF8000] text-sm mt-1">{errors.experience_years}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="hourly_rate" className="block text-sm font-medium text-[#002C54] mb-2">
                                                <DollarSign className="inline h-4 w-4 mr-2" />
                                                Hourly Rate ($)
                                            </label>
                                            <input
                                                id="hourly_rate"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={data.hourly_rate || ''}
                                                onChange={(e) => setData('hourly_rate', e.target.value ? parseFloat(e.target.value) : 0)}
                                                required
                                                className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                                placeholder="0.00"
                                            />
                                            {errors.hourly_rate && <p className="text-[#FF8000] text-sm mt-1">{errors.hourly_rate}</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="experience_description" className="block text-sm font-medium text-[#002C54] mb-2">
                                            <FileText className="inline h-4 w-4 mr-2" />
                                            Experience Description
                                        </label>
                                        <textarea
                                            id="experience_description"
                                            value={data.experience_description}
                                            onChange={(e) => setData('experience_description', e.target.value)}
                                            rows={4}
                                            className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                            placeholder="Describe your work experience and expertise..."
                                        />
                                        {errors.experience_description && <p className="text-[#FF8000] text-sm mt-1">{errors.experience_description}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-[#002C54] mb-2">
                                            <Briefcase className="inline h-4 w-4 mr-2" />
                                            Skills
                                        </label>
                                        <div className="flex gap-2 mb-3">
                                            <select
                                                value={newSkill}
                                                onChange={(e) => setNewSkill(e.target.value)}
                                                className="flex-1 px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54]"
                                            >
                                                <option value="">Select a skill</option>
                                                {availableSkills.map((skill) => (
                                                    <option key={skill} value={skill}>
                                                        {skill}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                onClick={addSkill}
                                                className="px-6 py-3 bg-[#008ACC] text-white rounded-xl hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] transition-all duration-300 flex items-center gap-2"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add
                                            </button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="inline-flex items-center gap-2 px-3 py-1 bg-[#008ACC]/10 text-[#008ACC] rounded-full text-sm"
                                                >
                                                    {skill}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSkill(skill)}
                                                        className="text-[#008ACC] hover:text-[#005C99]"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        {errors.skills && <p className="text-[#FF8000] text-sm mt-1">{errors.skills}</p>}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label htmlFor="id_document_type" className="block text-sm font-medium text-[#002C54] mb-2">
                                                <FileText className="inline h-4 w-4 mr-2" />
                                                ID Document Type
                                            </label>
                                            <select
                                                id="id_document_type"
                                                value={data.id_document_type}
                                                onChange={(e) => setData('id_document_type', e.target.value)}
                                                className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54]"
                                            >
                                                <option value="passport">Passport</option>
                                                <option value="national_id">National ID</option>
                                                <option value="drivers_license">Driver's License</option>
                                            </select>
                                            {errors.id_document_type && <p className="text-[#FF8000] text-sm mt-1">{errors.id_document_type}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="id_document_number" className="block text-sm font-medium text-[#002C54] mb-2">
                                                <Shield className="inline h-4 w-4 mr-2" />
                                                ID Document Number
                                            </label>
                                            <input
                                                id="id_document_number"
                                                type="text"
                                                value={data.id_document_number}
                                                onChange={(e) => setData('id_document_number', e.target.value)}
                                                required
                                                className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                                placeholder="Enter document number"
                                            />
                                            {errors.id_document_number && <p className="text-[#FF8000] text-sm mt-1">{errors.id_document_number}</p>}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Password Fields */}
                            <div className="border-t border-[#005C99]/10 pt-6">
                                <h3 className="text-xl font-semibold text-[#002C54] mb-6">Security</h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-[#002C54] mb-2">
                                            <Shield className="inline h-4 w-4 mr-2" />
                                            Password
                                        </label>
                                        <input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            required
                                            className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                            placeholder="Create a strong password"
                                        />
                                        {errors.password && <p className="text-[#FF8000] text-sm mt-1">{errors.password}</p>}
                                    </div>

                                    <div>
                                        <label htmlFor="password_confirmation" className="block text-sm font-medium text-[#002C54] mb-2">
                                            <Shield className="inline h-4 w-4 mr-2" />
                                            Confirm Password
                                        </label>
                                        <input
                                            id="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) => setData('password_confirmation', e.target.value)}
                                            required
                                            className="w-full px-4 py-3 border border-[#005C99]/20 rounded-xl focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                            placeholder="Confirm your password"
                                        />
                                        {errors.password_confirmation && <p className="text-[#FF8000] text-sm mt-1">{errors.password_confirmation}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-6">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 ${
                                        selectedRole === 'customer'
                                            ? 'bg-gradient-to-r from-[#008ACC] to-[#005C99] hover:from-[#005C99] hover:to-[#002C54]'
                                            : 'bg-gradient-to-r from-[#FFCC00] to-[#FFB300] hover:from-[#FFB300] hover:to-[#FF9900] text-[#002C54]'
                                    } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {processing ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Creating Account...
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-2">
                                            Create Account
                                            <ArrowRight className="h-5 w-5" />
                                        </div>
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Login Link */}
                        <div className="text-center mt-8 pt-6 border-t border-[#005C99]/10">
                            <p className="text-[#004477]/70">
                                Already have an account?{' '}
                                <Link href="/login" className="font-semibold text-[#008ACC] hover:text-[#005C99] transition-colors duration-300">
                                    Sign in here
                                </Link>
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
            
            {/* Global Chatbot */}
            <Chatbot />
        </GuestLayout>
    );
}
