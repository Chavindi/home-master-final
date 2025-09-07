import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Home, 
    Users, 
    Briefcase, 
    MapPin, 
    Star, 
    Shield, 
    Clock, 
    DollarSign,
    CheckCircle,
    ArrowRight,
    Phone,
    Mail,
    MessageCircle,
    HelpCircle,
    Play,
    BookOpen,
    Award,
    Heart,
    ChevronLeft,
    ChevronRight,
    Pause,
    Zap,
    Target,
    Globe
} from 'lucide-react';
import GuestLayout from '@/layouts/guest-layout';

export default function Welcome() {
    const [activeTab, setActiveTab] = useState('overview');
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Hero slider data
    const heroSlides = [
        {
            title: "Home Services Made Simple",
            subtitle: "Connect with trusted local professionals for all your home service needs",
            image: "/images/hero-1.jpg",
            bgColor: "from-[#002C54] to-[#004477]"
        },
        {
            title: "Find Skilled Laborers",
            subtitle: "From plumbing to cleaning, find the right person for the job in minutes",
            image: "/images/hero-2.jpg", 
            bgColor: "from-[#FFCC00] to-[#FFB300]"
        },
        {
            title: "Secure & Reliable",
            subtitle: "All professionals are verified with background checks and insurance",
            image: "/images/hero-3.jpg",
            bgColor: "from-[#00BBAA] to-[#33CC88]"
        }
    ];

    // Auto-play slider
    useEffect(() => {
        if (isAutoPlaying) {
            const interval = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [isAutoPlaying, heroSlides.length]);

    const features = [
        {
            icon: MapPin,
            title: 'Location-Based Matching',
            description: 'Find laborers and jobs in your exact area using our smart location system.',
            color: 'text-[#008ACC]'
        },
        {
            icon: Shield,
            title: 'Verified Professionals',
            description: 'All laborers are verified with ID documents and background checks.',
            color: 'text-[#FFCC00]'
        },
        {
            icon: Star,
            title: 'Reviews & Ratings',
            description: 'Read reviews from other customers to choose the best laborer.',
            color: 'text-[#FFCC00]'
        },
        {
            icon: Clock,
            title: 'Quick Response',
            description: 'Get responses from laborers within minutes, not days.',
            color: 'text-[#00BBAA]'
        },
        {
            icon: DollarSign,
            title: 'Fair Pricing',
            description: 'Set your own rates or choose from competitive pricing.',
            color: 'text-[#33CC88]'
        },
        {
            icon: Users,
            title: 'Easy Communication',
            description: 'Chat directly with laborers through our built-in messaging system.',
            color: 'text-[#66CC66]'
        }
    ];

    const howItWorks = [
        {
            step: 1,
            title: 'Create Your Account',
            description: 'Sign up as a customer or laborer in just a few minutes.',
            icon: Users
        },
        {
            step: 2,
            title: 'Set Your Location',
            description: 'Tell us where you are or where you want to work.',
            icon: MapPin
        },
        {
            step: 3,
            title: 'Find or Post Jobs',
            description: 'Browse available jobs or post your own service request.',
            icon: Briefcase
        },
        {
            step: 4,
            title: 'Connect & Work',
            description: 'Chat with each other, agree on terms, and get the job done.',
            icon: CheckCircle
        }
    ];

    const testimonials = [
        {
            name: 'Sarah Johnson',
            role: 'Homeowner',
            content: 'Found a great plumber in my area within 30 minutes. The service was excellent and the price was fair!',
            rating: 5
        },
        {
            name: 'Mike Chen',
            role: 'Laborer',
            content: 'This platform has helped me find steady work in my neighborhood. The customers are great and payments are secure.',
            rating: 5
        },
        {
            name: 'Lisa Rodriguez',
            role: 'Property Manager',
            content: 'I manage multiple properties and this platform saves me so much time finding reliable workers.',
            rating: 5
        }
    ];

    const renderOverview = () => (
        <div className="space-y-20">

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                        <motion.div 
                            key={index} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.6 }}
                            className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl hover:scale-105 transition-all duration-300"
                        >
                            <div className="text-center">
                                <div className={`w-16 h-16 bg-gradient-to-br ${feature.color.includes('008ACC') ? 'from-[#008ACC] to-[#005C99]' : feature.color.includes('FFCC00') ? 'from-[#FFCC00] to-[#FFB300]' : feature.color.includes('E6CC00') ? 'from-[#FFCC00] to-[#FFB300]' : feature.color.includes('00BBAA') ? 'from-[#00BBAA] to-[#33CC88]' : feature.color.includes('33CC88') ? 'from-[#33CC88] to-[#66CC66]' : 'from-[#66CC66] to-[#99CC33]'} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                    <Icon className="h-8 w-8 text-white" />
                                </div>
                                <h3 className="font-bold text-xl mb-4 text-[#002C54]">{feature.title}</h3>
                                <p className="text-[#004477]/70 leading-relaxed">{feature.description}</p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* How It Works */}
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-4 text-[#002C54]">How It Works</h2>
                <p className="text-xl text-[#004477]/70 mb-16">Get started in just 4 simple steps</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {howItWorks.map((step, index) => {
                        const Icon = step.icon;
                        const colors = [
                            'from-[#008ACC] to-[#005C99]',
                            'from-[#FFCC00] to-[#FFB300]',
                            'from-[#00BBAA] to-[#33CC88]',
                            'from-[#66CC66] to-[#99CC33]'
                        ];
                        return (
                            <motion.div 
                                key={index} 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.2, duration: 0.6 }}
                                className="relative"
                            >
                                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 text-center hover:shadow-2xl transition-all duration-300">
                                    <div className={`w-16 h-16 bg-gradient-to-br ${colors[index]} text-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-xl font-bold`}>
                                        {step.step}
                                    </div>
                                    <Icon className={`h-10 w-10 mx-auto mb-6 ${index === 0 ? 'text-[#008ACC]' : index === 1 ? 'text-[#FFCC00]' : index === 2 ? 'text-[#00BBAA]' : 'text-[#66CC66]'}`} />
                                    <h3 className="font-bold text-xl mb-4 text-[#002C54]">{step.title}</h3>
                                    <p className="text-[#004477]/70 leading-relaxed">{step.description}</p>
                                </div>
                                {index < howItWorks.length - 1 && (
                                    <div className={`hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r ${colors[index]} transform -translate-y-1/2`}></div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Testimonials Slider */}
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-4 text-[#002C54]">What Our Users Say</h2>
                <p className="text-xl text-[#004477]/70 mb-16">Real stories from real customers</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <motion.div 
                            key={index} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.6 }}
                            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 text-center hover:shadow-2xl transition-all duration-300"
                        >
                            <div className="flex justify-center mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                    <Star key={i} className="h-5 w-5 text-[#FFCC00] fill-current" />
                                    ))}
                                </div>
                            <p className="text-[#004477]/70 mb-6 text-lg leading-relaxed italic">"{testimonial.content}"</p>
                            <div className="text-center">
                                <p className="font-bold text-[#002C54] text-lg">{testimonial.name}</p>
                                <p className="text-[#008ACC] font-medium">{testimonial.role}</p>
                                </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderForCustomers = () => (
        <div className="space-y-20">
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-6 text-[#002C54]">For Homeowners & Customers</h2>
                <p className="text-xl text-[#004477]/70 max-w-3xl mx-auto">
                    Find reliable, verified laborers for all your home service needs. 
                    From emergency repairs to regular maintenance, we've got you covered.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#008ACC] to-[#005C99] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Briefcase className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-[#002C54] mb-4">Post a Job</h3>
                        <p className="text-[#004477]/70 text-lg">Need help with a home project? Post a job and get responses from qualified laborers in your area.</p>
                    </div>
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Describe your project in detail</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Set your budget and timeline</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Receive bids from local laborers</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Choose the best offer for you</span>
                            </li>
                        </ul>
                    <Link href="/jobs/create" className="no-underline">
                        <button className="w-full px-6 py-4 bg-gradient-to-r from-[#FFCC00] to-[#FFB300] text-[#002C54] rounded-xl hover:from-[#FFB300] hover:to-[#FF9900] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg">
                            Post a Job Now
                        </button>
                    </Link>
                </div>

                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#33CC88] to-[#66CC66] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Users className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-[#002C54] mb-4">Find Laborers</h3>
                        <p className="text-[#004477]/70 text-lg">Browse profiles of verified laborers in your area. Read reviews, check ratings, and contact them directly.</p>
                    </div>
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">View detailed profiles and photos</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Read customer reviews and ratings</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Check availability and rates</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Chat directly through our platform</span>
                            </li>
                        </ul>
                    <Link href="/laborers/search" className="no-underline">
                        <button className="w-full px-6 py-4 border-2 border-[#005C99]/20 text-[#004477] rounded-xl hover:border-[#008ACC] hover:text-[#008ACC] focus:outline-none focus:ring-4 focus:ring-[#008ACC]/50 transition-all duration-300 font-semibold text-lg">
                            Find Laborers
                        </button>
                    </Link>
                </div>
            </div>

            <div className="bg-gradient-to-r from-[#008ACC]/10 to-[#00BBAA]/10 rounded-2xl p-12 border border-[#005C99]/20">
                <h3 className="text-3xl font-bold mb-8 text-center text-[#002C54]">Why Choose Our Platform?</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#008ACC] to-[#005C99] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Shield className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="font-bold text-xl text-[#002C54] mb-3">Verified Professionals</h4>
                        <p className="text-[#004477]/70">All laborers are ID-verified and background-checked</p>
                        </div>
                        <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#33CC88] to-[#66CC66] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <MapPin className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="font-bold text-xl text-[#002C54] mb-3">Local Service</h4>
                        <p className="text-[#004477]/70">Find laborers who work in your specific area</p>
                        </div>
                        <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#FFCC00] to-[#FFB300] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <DollarSign className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="font-bold text-xl text-[#002C54] mb-3">Fair Pricing</h4>
                        <p className="text-[#004477]/70">Compare rates and choose what fits your budget</p>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderForLaborers = () => (
        <div className="space-y-20">
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-6 text-[#002C54]">For Laborers & Service Providers</h2>
                <p className="text-xl text-[#004477]/70 max-w-3xl mx-auto">
                    Grow your business by connecting with customers in your area. 
                    Set your own rates, manage your schedule, and build your reputation.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#00BBAA] to-[#33CC88] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <MapPin className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-[#002C54] mb-4">Set Your Service Areas</h3>
                        <p className="text-[#004477]/70 text-lg">Define exactly where you want to work using our interactive map tool.</p>
                    </div>
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Draw custom service areas on the map</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Set different rates for different areas</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Control your travel distance</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Only see jobs in your service areas</span>
                            </li>
                        </ul>
                    <Link href="/service-areas" className="no-underline">
                        <button className="w-full px-6 py-4 bg-gradient-to-r from-[#00BBAA] to-[#33CC88] text-white rounded-xl hover:from-[#33CC88] hover:to-[#66CC66] focus:outline-none focus:ring-4 focus:ring-[#00BBAA]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg">
                            Set Up Service Areas
                        </button>
                    </Link>
                </div>

                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#FF8000] to-[#E67300] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Briefcase className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-[#002C54] mb-4">Find Jobs</h3>
                        <p className="text-[#004477]/70 text-lg">Browse job requests in your service areas and submit competitive bids.</p>
                    </div>
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">See detailed job descriptions</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Submit professional proposals</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Set your own rates and terms</span>
                            </li>
                        <li className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-[#33CC88] flex-shrink-0" />
                            <span className="text-[#004477]/70">Build your reputation with reviews</span>
                            </li>
                        </ul>
                    <Link href="/jobs" className="no-underline">
                        <button className="w-full px-6 py-4 border-2 border-[#005C99]/20 text-[#004477] rounded-xl hover:border-[#FF8000] hover:text-[#FF8000] focus:outline-none focus:ring-4 focus:ring-[#FF8000]/50 transition-all duration-300 font-semibold text-lg">
                            Browse Available Jobs
                        </button>
                    </Link>
                </div>
            </div>

            <div className="bg-gradient-to-r from-[#33CC88]/10 to-[#66CC66]/10 rounded-2xl p-12 border border-[#33CC88]/20">
                <h3 className="text-3xl font-bold mb-8 text-center text-[#002C54]">Benefits for Laborers</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#33CC88] to-[#66CC66] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <DollarSign className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="font-bold text-xl text-[#002C54] mb-3">Set Your Rates</h4>
                        <p className="text-[#004477]/70">Charge what you're worth, no commission fees</p>
                        </div>
                        <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#008ACC] to-[#005C99] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Clock className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="font-bold text-xl text-[#002C54] mb-3">Flexible Schedule</h4>
                        <p className="text-[#004477]/70">Work when you want, where you want</p>
                        </div>
                        <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#FFCC00] to-[#FFB300] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Star className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="font-bold text-xl text-[#002C54] mb-3">Build Reputation</h4>
                        <p className="text-[#004477]/70">Get reviews and grow your business</p>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderHelp = () => (
        <div className="space-y-20">
            <div className="text-center">
                <h2 className="text-4xl font-bold mb-6 text-[#002C54]900">Need Help Getting Started?</h2>
                <p className="text-xl text-[#002C54]600 max-w-3xl mx-auto">
                    We're here to help you get the most out of our platform. 
                    Check out our guides and contact support if you need assistance.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Play className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#002C54]900 mb-4">Video Tutorials</h3>
                    <p className="mb-8 text-[#002C54]600 text-lg">Watch step-by-step videos on how to use our platform effectively.</p>
                    <button className="w-full px-6 py-4 border-2 border-[#005C99]/20300 text-[#002C54]700 rounded-xl hover:border-blue-500 hover:text-[#008ACC]600 focus:outline-none focus:ring-4 focus:ring-[#FFCC00]500/50 transition-all duration-300 font-semibold text-lg">
                            Watch Tutorials
                    </button>
                </div>

                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <BookOpen className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#002C54]900 mb-4">User Guide</h3>
                    <p className="mb-8 text-[#002C54]600 text-lg">Read our comprehensive guide for customers and laborers.</p>
                    <button className="w-full px-6 py-4 border-2 border-[#005C99]/20300 text-[#002C54]700 rounded-xl hover:border-green-500 hover:text-green-600 focus:outline-none focus:ring-4 focus:ring-green-500/50 transition-all duration-300 font-semibold text-lg">
                            Read Guide
                    </button>
                </div>

                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8 hover:shadow-2xl transition-all duration-300 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <MessageCircle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#002C54]900 mb-4">Live Chat</h3>
                    <p className="mb-8 text-[#002C54]600 text-lg">Chat with our support team for immediate assistance.</p>
                    <button className="w-full px-6 py-4 border-2 border-[#005C99]/20300 text-[#002C54]700 rounded-xl hover:border-purple-500 hover:text-purple-600 focus:outline-none focus:ring-4 focus:ring-purple-500/50 transition-all duration-300 font-semibold text-lg">
                            Start Chat
                    </button>
                </div>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-12 border border-[#005C99]/20100">
                <h3 className="text-3xl font-bold mb-8 text-center text-[#002C54]900">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                                <Phone className="h-6 w-6 text-white" />
                            </div>
                                <div>
                                <p className="font-bold text-lg text-[#002C54]900">Phone Support</p>
                                <p className="text-[#002C54]600">+1 (555) 123-4567</p>
                            </div>
                                </div>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                                <Mail className="h-6 w-6 text-white" />
                            </div>
                                <div>
                                <p className="font-bold text-lg text-[#002C54]900">Email Support</p>
                                <p className="text-[#002C54]600">support@homemaster.com</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                                <Clock className="h-6 w-6 text-white" />
                            </div>
                                <div>
                                <p className="font-bold text-lg text-[#002C54]900">Support Hours</p>
                                <p className="text-[#002C54]600">Mon-Fri: 8AM-8PM EST</p>
                            </div>
                                </div>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                                <Award className="h-6 w-6 text-white" />
                            </div>
                                <div>
                                <p className="font-bold text-lg text-[#002C54]900">Response Time</p>
                                <p className="text-[#002C54]600">Usually within 2 hours</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <GuestLayout>
            <Head title="Welcome - Home Services Platform" />
            
            <div className="min-h-screen bg-gradient-to-br from-[#008ACC]/10 via-white to-[#00BBAA]/10">
                                        {/* Hero Slider Section */}
                        <div className="relative overflow-hidden h-[80vh] rounded-2xl">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentSlide}
                                    initial={{ opacity: 0, x: 300 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -300 }}
                                    transition={{ duration: 0.8, ease: "easeInOut" }}
                                    className={`absolute inset-0 bg-gradient-to-br ${heroSlides[currentSlide].bgColor} flex items-center`}
                                >
                                    {/* Background Image */}
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
                                        style={{ backgroundImage: `url(${heroSlides[currentSlide].image})` }}
                                    ></div>
                                    
                                    {/* Content */}
                                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                                        <div className="text-center text-white">
                                            <motion.h1 
                                                initial={{ opacity: 0, y: 50 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.2, duration: 0.8 }}
                                                className="text-5xl md:text-7xl font-bold mb-6"
                                            >
                                                {heroSlides[currentSlide].title}
                                            </motion.h1>
                                            <motion.p 
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.4, duration: 0.8 }}
                                                className="text-xl md:text-2xl max-w-3xl mx-auto mb-10 opacity-90"
                                            >
                                                {heroSlides[currentSlide].subtitle}
                                            </motion.p>
                                            
                                            <motion.div 
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.6, duration: 0.8 }}
                                                className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
                                            >
                                                <Link href="/register" className="no-underline">
                                                    <button className="group px-8 py-4 bg-[#FFCC00] backdrop-blur-sm text-[#002C54] rounded-xl hover:bg-[#FFB300] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center text-lg font-semibold border border-[#FFCC00]/30">
                                                        Get Started - It's Free
                                                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                                    </button>
                                                </Link>
                                                <Link href="/jobs" className="no-underline">
                                                    <button className="px-8 py-4 border-2 border-white/50 text-white rounded-xl hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-white/50 transition-all duration-300 text-lg font-semibold backdrop-blur-sm">
                                                        Browse Available Jobs
                                                    </button>
                                                </Link>
                                            </motion.div>

                                            <motion.div 
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.8, duration: 0.8 }}
                                                className="flex items-center justify-center gap-8 text-sm"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle className="h-5 w-5 text-[#FFCC00]" />
                                                    <span>No hidden fees</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Shield className="h-5 w-5 text-[#00BBAA]" />
                                                    <span>Verified professionals</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-5 w-5 text-[#FFCC00]" />
                                                    <span>Quick response</span>
                                                </div>
                                            </motion.div>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Slider Controls */}
                            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
                                {/* Previous Button */}
                                <button
                                    onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>

                                {/* Dots */}
                                <div className="flex gap-2">
                                    {heroSlides.map((_, index) => (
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

                                {/* Next Button */}
                                <button
                                    onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
                                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>

                                {/* Play/Pause Button */}
                                <button
                                    onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white ml-2"
                                >
                                    {isAutoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                {/* Navigation Tabs */}
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-16">
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-2">
                        <nav className="flex flex-wrap justify-center gap-2">
                            {[
                                { id: 'overview', label: 'Overview', icon: Home, color: 'from-[#008ACC] to-[#005C99]' },
                                { id: 'customers', label: 'For Customers', icon: Users, color: 'from-[#FFCC00] to-[#FFB300]' },
                                { id: 'laborers', label: 'For Laborers', icon: Briefcase, color: 'from-[#00BBAA] to-[#33CC88]' },
                                { id: 'help', label: 'Help & Support', icon: HelpCircle, color: 'from-[#66CC66] to-[#99CC33]' }
                        ].map((tab) => {
                            const Icon = tab.icon;
                            return (
                                    <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                        className={`px-6 py-3 text-sm font-medium rounded-xl flex items-center transition-all duration-300 ${
                                        activeTab === tab.id 
                                                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg transform scale-105`
                                                : 'text-[#002C54] hover:text-[#008ACC] hover:bg-white/50'
                                    }`}
                                >
                                        <Icon className="h-4 w-4 mr-2" />
                                    {tab.label}
                                    </button>
                            );
                        })}
                        </nav>
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                    {activeTab === 'overview' && renderOverview()}
                    {activeTab === 'customers' && renderForCustomers()}
                    {activeTab === 'laborers' && renderForLaborers()}
                    {activeTab === 'help' && renderHelp()}
                </div>

                {/* Footer CTA */}
                        <div className="bg-gradient-to-r from-[#002C54] to-[#004477] text-white py-20">
                            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                                <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
                                <p className="text-xl text-white/90 mb-10">
                            Join thousands of satisfied customers and laborers who trust our platform.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/register" className="no-underline">
                                        <button className="px-8 py-4 bg-[#FFCC00] text-[#002C54] rounded-xl hover:bg-[#FFB300] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center text-lg font-semibold">
                                    Create Free Account
                                            <ArrowRight className="ml-2 h-5 w-5" />
                                        </button>
                                    </Link>
                                    <Link href="/login" className="no-underline">
                                        <button className="px-8 py-4 border-2 border-white text-white rounded-xl hover:bg-white hover:text-[#002C54] focus:outline-none focus:ring-4 focus:ring-white/50 transition-all duration-300 text-lg font-semibold">
                                            Sign In
                                        </button>
                                </Link>
                        </div>
                    </div>
                </div>
            </div>
        </GuestLayout>
    );
}
