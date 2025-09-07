import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail, Phone, MapPin, MessageSquare, Send,
    X, Check, HelpCircle, User, AlertCircle
} from 'lucide-react';

import GuestLayout from '@/layouts/guest-layout';

export default function Contact() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            });
        }
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Invalid email format';
        if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
        if (!formData.message.trim()) newErrors.message = 'Message is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        console.log('Contact form submitted, preventing default...');
        e.preventDefault();
        e.stopPropagation();

        if (validate()) {
            setIsSubmitting(true);

            // Simulate API call
            setTimeout(() => {
                setIsSubmitting(false);
                setIsSubmitted(true);
                setFormData({ name: '', email: '', subject: '', message: '' });
            }, 1500);
        }
    };

    return (
        <GuestLayout>
            <Head title="Contact Support | HOME MASTER" />

            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#008ACC]/5 via-white to-[#00BBAA]/5">
                <div className="absolute inset-0 bg-gradient-to-r from-[#008ACC]/10 to-[#00BBAA]/10"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-6xl font-bold text-[#002C54] mb-6">
                            Get in
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#008ACC] to-[#00BBAA]">
                                Touch
                            </span>
                        </h1>
                        <p className="text-xl md:text-2xl text-[#004477]/70 max-w-3xl mx-auto mb-10">
                            We're here to help with any questions or concerns you might have. 
                            Our support team is ready to assist you with any issues or inquiries.
                        </p>
                        
                        <div className="flex items-center justify-center gap-8 text-sm text-[#004477]/70">
                            <div className="flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-[#33CC88]" />
                                <span>Live chat support</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail className="h-5 w-5 text-[#008ACC]" />
                                <span>Email support</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="h-5 w-5 text-[#00BBAA]" />
                                <span>Phone support</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Form Section */}
            <section className="py-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            {/* Contact Form */}
                        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
                            <h2 className="text-3xl font-bold text-[#002C54] mb-8">Send us a Message</h2>
                                
                                {isSubmitted && (
                                    <motion.div
                                    className="mb-8 p-6 bg-[#33CC88]/10 border border-[#33CC88]/20 rounded-xl"
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <div className="flex items-center">
                                        <Check className="text-[#33CC88] mr-3 text-xl" />
                                        <span className="text-[#33CC88] font-semibold text-lg">Message sent successfully!</span>
                                        </div>
                                    </motion.div>
                                )}

                                <form id="contact-form" onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                    <label htmlFor="name" className="block text-sm font-semibold text-[#002C54] mb-3">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                        className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 text-lg ${
                                            errors.name ? 'border-red-500' : 'border-[#005C99]/20 focus:border-[#008ACC]'
                                            }`}
                                            placeholder="Enter your full name"
                                        />
                                        {errors.name && (
                                        <p className="mt-2 text-sm text-[#FF8000] font-medium">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                    <label htmlFor="email" className="block text-sm font-semibold text-[#002C54] mb-3">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                        className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 text-lg ${
                                            errors.email ? 'border-red-500' : 'border-[#005C99]/20 focus:border-[#008ACC]'
                                            }`}
                                            placeholder="Enter your email address"
                                        />
                                        {errors.email && (
                                        <p className="mt-2 text-sm text-[#FF8000] font-medium">{errors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                    <label htmlFor="subject" className="block text-sm font-semibold text-[#002C54] mb-3">
                                            Subject
                                        </label>
                                        <input
                                            type="text"
                                            id="subject"
                                            name="subject"
                                            value={formData.subject}
                                            onChange={handleChange}
                                        className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 text-lg ${
                                            errors.subject ? 'border-red-500' : 'border-[#005C99]/20 focus:border-[#008ACC]'
                                            }`}
                                            placeholder="What is this about?"
                                        />
                                        {errors.subject && (
                                        <p className="mt-2 text-sm text-[#FF8000] font-medium">{errors.subject}</p>
                                        )}
                                    </div>

                                    <div>
                                    <label htmlFor="message" className="block text-sm font-semibold text-[#002C54] mb-3">
                                            Message
                                        </label>
                                        <textarea
                                            id="message"
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            rows={5}
                                        className={`w-full px-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 text-lg ${
                                            errors.message ? 'border-red-500' : 'border-[#005C99]/20 focus:border-[#008ACC]'
                                            }`}
                                            placeholder="Tell us how we can help you..."
                                        />
                                        {errors.message && (
                                        <p className="mt-2 text-sm text-[#FF8000] font-medium">{errors.message}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                    className="w-full px-8 py-4 bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white rounded-xl hover:from-[#005C99] hover:to-[#002C54] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                    >
                                        {isSubmitting ? 'Sending...' : 'Send Message'}
                                    </button>
                                </form>
                            </div>

                            {/* Contact Information */}
                        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
                            <h2 className="text-3xl font-bold text-[#002C54] mb-8">Contact Information</h2>
                                
                            <div className="space-y-8">
                                    <div className="flex items-start">
                                    <div className="w-16 h-16 bg-gradient-to-br from-[#008ACC] to-[#005C99] rounded-2xl flex items-center justify-center mr-6">
                                        <Mail className="text-white text-xl" />
                                        </div>
                                        <div>
                                        <h3 className="font-bold text-[#002C54] text-lg mb-2">Email Support</h3>
                                        <p className="text-[#004477]/70 text-lg">support@homemaster.com</p>
                                        <p className="text-sm text-[#004477]/50 mt-1">We typically respond within 2 hours</p>
                                    </div>
                                    </div>

                                    <div className="flex items-start">
                                    <div className="w-16 h-16 bg-gradient-to-br from-[#33CC88] to-[#66CC66] rounded-2xl flex items-center justify-center mr-6">
                                        <Phone className="text-white text-xl" />
                                        </div>
                                        <div>
                                        <h3 className="font-bold text-[#002C54] text-lg mb-2">Phone Support</h3>
                                        <p className="text-[#004477]/70 text-lg">+1 (555) 123-4567</p>
                                        <p className="text-sm text-[#004477]/50 mt-1">Mon-Fri: 8AM-8PM EST</p>
                                    </div>
                                    </div>

                                    <div className="flex items-start">
                                    <div className="w-16 h-16 bg-gradient-to-br from-[#00BBAA] to-[#33CC88] rounded-2xl flex items-center justify-center mr-6">
                                        <MapPin className="text-white text-xl" />
                                        </div>
                                        <div>
                                        <h3 className="font-bold text-[#002C54] text-lg mb-2">Office Address</h3>
                                        <p className="text-[#004477]/70 text-lg">123 Tech Street, Colombo 05, Sri Lanka</p>
                                        <p className="text-sm text-[#004477]/50 mt-1">Visit us during business hours</p>
                                    </div>
                                    </div>
                                </div>

                                {/* FAQ Section */}
                            <div className="mt-12">
                                <h3 className="text-2xl font-bold text-[#002C54] mb-6">Frequently Asked Questions</h3>
                                <div className="space-y-4">
                                    <div className="p-6 bg-gradient-to-r from-[#008ACC]/5 to-[#005C99]/5 rounded-xl border border-[#008ACC]/10">
                                        <h4 className="font-bold text-[#002C54] mb-3">How do I reset my password?</h4>
                                        <p className="text-[#004477]/70">Click on "Forgot Password" on the login page and follow the instructions sent to your email.</p>
                                        </div>
                                    <div className="p-6 bg-gradient-to-r from-[#33CC88]/5 to-[#66CC66]/5 rounded-xl border border-[#33CC88]/10">
                                        <h4 className="font-bold text-[#002C54] mb-3">How do I report an issue?</h4>
                                        <p className="text-[#004477]/70">Use the contact form above or email us directly at support@homemaster.com</p>
                                        </div>
                                    <div className="p-6 bg-gradient-to-r from-[#FFCC00]/5 to-[#FFB300]/5 rounded-xl border border-[#FFCC00]/10">
                                        <h4 className="font-bold text-[#002C54] mb-3">What are your business hours?</h4>
                                        <p className="text-[#004477]/70">Our support team is available Monday to Friday, 8AM-8PM EST.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </GuestLayout>
    );
}