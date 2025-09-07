import { Head, Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
    Search, Calendar, Star, Shield, DollarSign,
    User, Tool, MapPin, Check, Clock, TrendingUp,
    MessageSquare, CreditCard, Globe, Users
} from 'lucide-react';

import GuestLayout from '@/layouts/guest-layout';

export default function About() {
    const [activeTab, setActiveTab] = useState<'seekers' | 'providers'>('seekers');
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Team members slider data
    const teamMembers = [
        {
            name: "Sarah Johnson",
            role: "CEO & Founder",
            image: "/images/team-1.jpg",
            description: "Passionate about connecting people with quality home services."
        },
        {
            name: "Mike Chen",
            role: "CTO",
            image: "/images/team-2.jpg", 
            description: "Building the technology that makes our platform seamless."
        },
        {
            name: "Emily Rodriguez",
            role: "Head of Operations",
            image: "/images/team-3.jpg",
            description: "Ensuring every interaction on our platform is exceptional."
        }
    ];

    // Auto-play slider
    useEffect(() => {
        if (isAutoPlaying) {
            const interval = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % teamMembers.length);
            }, 4000);
            return () => clearInterval(interval);
        }
    }, [isAutoPlaying, teamMembers.length]);

    const features = [
        {
            icon: <Search className="text-4xl text-[#008ACC]" />,
            title: "Easy Search",
            description: "Find verified professionals near you with our location-based search"
        },
        {
            icon: <Calendar className="text-4xl text-[#FFCC00]" />,
            title: "Instant Booking",
            description: "Schedule services with just a few clicks at your convenience"
        },
        {
            icon: <Shield className="text-4xl text-[#00BBAA]" />,
            title: "Verified Professionals",
            description: "All providers undergo strict verification for your safety"
        },
        {
            icon: <Star className="text-4xl text-[#FFCC00]" />,
            title: "Ratings & Reviews",
            description: "Make informed decisions based on real customer feedback"
        },
        {
            icon: <DollarSign className="text-4xl text-[#33CC88]" />,
            title: "Transparent Pricing",
            description: "Know costs upfront with no hidden fees"
        },
        {
            icon: <MessageSquare className="text-4xl text-[#00BBAA]" />,
            title: "Direct Communication",
            description: "Chat with providers before booking"
        }
    ];

    const howItWorks = [
        {
            step: 1,
            title: "Describe Your Need",
            description: "Tell us what service you require and when you need it",
            icon: <User className="text-3xl text-[#008ACC]" />
        },
        {
            step: 2,
            title: "Find Professionals",
            description: "Browse verified providers near you with availability",
            icon: <Search className="text-3xl text-[#008ACC]" />
        },
        {
            step: 3,
            title: "Book & Schedule",
            description: "Choose a provider and schedule your service",
            icon: <Calendar className="text-3xl text-[#008ACC]" />
        },
        {
            step: 4,
            title: "Get Quality Service",
            description: "Enjoy professional service at your convenience",
            icon: <Check className="text-3xl text-[#FFCC00]" />
        }
    ];

    const seekerBenefits = [
        { icon: <Clock className="text-[#008ACC]" />, text: "Save time finding trusted professionals" },
        { icon: <Shield className="text-[#33CC88]" />, text: "Verified and background-checked providers" },
        { icon: <DollarSign className="text-[#FFCC00]" />, text: "Transparent pricing with no hidden fees" },
        { icon: <Star className="text-[#FF8000]" />, text: "Quality guaranteed with customer reviews" },
        { icon: <CreditCard className="text-[#008ACC]" />, text: "Secure payment options" },
        { icon: <MessageSquare className="text-[#00BBAA]" />, text: "Direct communication with providers" }
    ];

    const providerBenefits = [
        { icon: <Globe className="text-[#33CC88]" />, text: "Reach more customers in your service area" },
        { icon: <TrendingUp className="text-[#33CC88]" />, text: "Grow your business with increased visibility" },
        { icon: <DollarSign className="text-[#33CC88]" />, text: "Earn more with competitive pricing" },
        { icon: <Clock className="text-[#33CC88]" />, text: "Save time on marketing and admin tasks" },
        { icon: <Star className="text-[#33CC88]" />, text: "Build your reputation with reviews" },
        { icon: <Users className="text-[#33CC88]" />, text: "Connect with customers who value quality" }
    ];

    return (
        <GuestLayout>
            <Head title="About HOME MASTER - How It Works" />

            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#008ACC]/5 via-white to-[#005C99]/5">
                <div className="absolute inset-0 bg-gradient-to-r from-[#008ACC]/10 to-[#005C99]/10"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-6xl font-bold text-[#002C54] mb-6">
                            How HOME MASTER
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#008ACC] to-[#005C99]">
                                Works
                            </span>
                        </h1>
                        <p className="text-xl md:text-2xl text-[#004477]/70 max-w-3xl mx-auto mb-10">
                            Connecting skilled professionals with homeowners for seamless home services. 
                            Discover how our platform makes finding and booking home services simple, safe, and reliable.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                            <Link href="/register" className="no-underline">
                                <button className="group px-8 py-4 bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white rounded-xl hover:from-[#008ACC]/90 hover:to-[#005C99]/90 focus:outline-none focus:ring-4 focus:ring-[#008ACC]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center text-lg font-semibold">
                                    Get Started - It's Free
                                    <Check className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </Link>
                            <Link href="/contact" className="no-underline">
                                <button className="px-8 py-4 border-2 border-[#002C54]/30 text-[#002C54] rounded-xl hover:border-[#008ACC] hover:text-[#008ACC] focus:outline-none focus:ring-4 focus:ring-[#008ACC]/50 transition-all duration-300 text-lg font-semibold">
                                Contact Us
                                </button>
                            </Link>
                        </div>

                        <div className="flex items-center justify-center gap-8 text-sm text-[#004477]/70">
                            <div className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-[#00BBAA]" />
                                <span>Verified professionals</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Star className="h-5 w-5 text-[#FFCC00]" />
                                <span>Top-rated services</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-[#008ACC]" />
                                <span>Quick response</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <section className="py-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-[#002C54]900 mb-6">
                            Why Choose HOME MASTER?
                        </h2>
                        <p className="text-xl text-[#002C54]600 max-w-3xl mx-auto">
                            We make finding and booking home services simple, safe, and reliable
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 text-center hover:shadow-2xl hover:scale-105 transition-all duration-300"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                            >
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-[#002C54]900 mb-4">
                                    {feature.title}
                                </h3>
                                <p className="text-[#002C54]600 leading-relaxed">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-[#002C54]900 mb-6">
                            How It Works
                        </h2>
                        <p className="text-xl text-[#002C54]600 max-w-3xl mx-auto">
                            Simple steps to get the services you need
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {howItWorks.map((step, index) => (
                            <motion.div
                                key={index}
                                className="relative text-center"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                            >
                                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-xl font-bold">
                                    {step.step}
                                </div>
                                    <div className="mb-6">
                                    {step.icon}
                                </div>
                                    <h3 className="text-xl font-bold text-[#002C54]900 mb-4">
                                    {step.title}
                                </h3>
                                    <p className="text-[#002C54]600 leading-relaxed">
                                    {step.description}
                                </p>
                                </div>
                                {index < howItWorks.length - 1 && (
                                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 transform -translate-y-1/2"></div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-[#002C54]900 mb-6">
                            Benefits for Everyone
                        </h2>
                        <p className="text-xl text-[#002C54]600 max-w-3xl mx-auto">
                            Whether you're looking for services or providing them, we've got you covered
                        </p>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex justify-center mb-12">
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-2">
                            <button
                                onClick={() => setActiveTab('seekers')}
                                className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 ${
                                    activeTab === 'seekers'
                                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                                        : 'text-[#002C54]600 hover:text-[#002C54]900 hover:bg-white/50'
                                }`}
                            >
                                For Service Seekers
                            </button>
                            <button
                                onClick={() => setActiveTab('providers')}
                                className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 ${
                                    activeTab === 'providers'
                                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                                        : 'text-[#002C54]600 hover:text-[#002C54]900 hover:bg-white/50'
                                }`}
                            >
                                For Service Providers
                            </button>
                        </div>
                    </div>

                    {/* Tab Content */}
                    <div className="max-w-5xl mx-auto">
                        {activeTab === 'seekers' ? (
                            <motion.div
                                key="seekers"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.3 }}
                                className="grid grid-cols-1 md:grid-cols-2 gap-8"
                            >
                                {seekerBenefits.map((benefit, index) => (
                                    <div key={index} className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-2xl transition-all duration-300">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                            {benefit.icon}
                                            </div>
                                            <p className="text-[#002C54]600 font-medium leading-relaxed">{benefit.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="providers"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.3 }}
                                className="grid grid-cols-1 md:grid-cols-2 gap-8"
                            >
                                {providerBenefits.map((benefit, index) => (
                                    <div key={index} className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-2xl transition-all duration-300">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                            {benefit.icon}
                                            </div>
                                            <p className="text-[#002C54]600 font-medium leading-relaxed">{benefit.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </div>
                </div>
            </section>

            {/* Team Members Slider */}
            <section className="py-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-[#002C54] mb-4">Meet Our Team</h2>
                        <p className="text-xl text-[#004477]/70">The passionate people behind HOME MASTER</p>
                    </div>
                    
                    <div className="relative overflow-hidden rounded-2xl">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentSlide}
                                initial={{ opacity: 0, x: 300 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -300 }}
                                transition={{ duration: 0.8, ease: "easeInOut" }}
                                className="bg-gradient-to-r from-[#008ACC] to-[#005C99] p-8 text-white"
                            >
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                                    <div>
                                        <h3 className="text-3xl font-bold mb-4">{teamMembers[currentSlide].name}</h3>
                                        <p className="text-xl text-white/90 mb-6">{teamMembers[currentSlide].role}</p>
                                        <p className="text-white/80 mb-6 text-lg leading-relaxed">{teamMembers[currentSlide].description}</p>
                                        
                                        <div className="flex gap-4">
                                            <button className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all duration-300 text-white border border-white/30">
                                                View Profile
                                            </button>
                                            <button className="px-6 py-3 bg-white text-[#008ACC] rounded-xl hover:bg-[#005C99]/550 transition-all duration-300 font-semibold">
                                                Connect
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="text-center">
                                        <img 
                                            src={teamMembers[currentSlide].image}
                                            alt={teamMembers[currentSlide].name}
                                            className="w-64 h-64 rounded-2xl object-cover mx-auto border-4 border-white/30"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                        
                        {/* Slider Controls */}
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
                            <button
                                onClick={() => setCurrentSlide((prev) => (prev - 1 + teamMembers.length) % teamMembers.length)}
                                className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white"
                            >
                                <Check className="h-5 w-5 rotate-90" />
                            </button>
                            
                            <div className="flex gap-2">
                                {teamMembers.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentSlide(index)}
                                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                                            index === currentSlide 
                                                ? 'bg-white scale-125' 
                                                : 'bg-white/50 hover:bg-white/70'
                                        }`}
                                    />
                                ))}
                            </div>
                            
                            <button
                                onClick={() => setCurrentSlide((prev) => (prev + 1) % teamMembers.length)}
                                className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white"
                            >
                                <Check className="h-5 w-5 -rotate-90" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white py-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-4xl font-bold mb-6">
                        Ready to Get Started?
                    </h2>
                    <p className="text-xl text-white/90 mb-10 max-w-3xl mx-auto">
                        Join thousands of satisfied customers and service providers who trust HOME MASTER
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/register" className="no-underline">
                            <button className="px-8 py-4 bg-white text-[#008ACC] rounded-xl hover:bg-[#005C99]/550 focus:outline-none focus:ring-4 focus:ring-white/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center text-lg font-semibold">
                            Create Free Account
                                <Check className="ml-2 h-5 w-5" />
                            </button>
                        </Link>
                        <Link href="/contact" className="no-underline">
                            <button className="px-8 py-4 border-2 border-white text-white rounded-xl hover:bg-white hover:text-[#008ACC] focus:outline-none focus:ring-4 focus:ring-white/50 transition-all duration-300 text-lg font-semibold">
                            Learn More
                            </button>
                        </Link>
                    </div>
                </div>
            </section>
        </GuestLayout>
    );
}
