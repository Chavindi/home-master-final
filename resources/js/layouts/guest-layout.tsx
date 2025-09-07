import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, User, LogIn, HelpCircle, X, Menu, Star, Shield, MessageSquare, MapPin, Phone, Mail, Check, ChevronRight, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import UniversalChatbot from '@/components/UniversalChatbot';
import { ChatbotProvider } from '@/contexts/ChatbotContext';

export default function GuestLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<SharedData>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [showWelcomeHelper, setShowWelcomeHelper] = useState(true);

    // Handle scroll effects
    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            setIsScrolled(scrollY > 10);
            setShowScrollTop(scrollY > 500);
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('scroll', handleScroll);
            return () => window.removeEventListener('scroll', handleScroll);
        }
    }, []);

    // Auto-hide welcome helper after 10 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            setShowWelcomeHelper(false);
        }, 10000);
        
        return () => clearTimeout(timer);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const navigationLinks = [
        { name: 'Home', href: '/', icon: <Home /> },
        { name: 'Services', href: '/services', icon: <Star /> },
        { name: 'How It Works', href: '/about', icon: <HelpCircle /> },
        { name: 'Contact', href: '/contact', icon: <MessageSquare /> },
    ];

    const authLinks = [
        { name: 'Login', href: '/login', icon: <LogIn /> },
        { name: 'Register', href: '/register', icon: <User /> },
    ];

    return (
        <ChatbotProvider>
            <TooltipProvider>
                <div className="flex flex-col min-h-screen" role="main" aria-label="Home Master - Connect with trusted local service providers">
            {/* Skip to content link for screen readers */}
            <a 
                href="#main-content" 
                className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#008ACC] focus:text-white focus:rounded-md"
                tabIndex={0}
            >
                Skip to main content
            </a>
            {/* Header */}
            <header
                className={`fixed w-full z-50 transition-all duration-300 ${
                    isScrolled
                        ? 'bg-white shadow-md py-2'
                        : 'bg-transparent py-4'
                }`}
                role="banner"
                aria-label="Main navigation header"
            >
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center">
                        {/* Logo */}
                        <Link href="/" className="flex items-center no-underline" aria-label="Home Master - Return to homepage">
                            <div className="bg-[#FFCC00] text-[#002C54] p-2 rounded-lg mr-2 transition-transform hover:scale-105">
                                <Home className="text-xl" />
                            </div>
                            <span className={`text-xl font-bold transition-colors ${
                                isScrolled ? 'text-[#002C54]' : 'text-[#002C54]'
                            }`}>
                                HOME MASTER
                            </span>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden md:flex items-center space-x-8" role="navigation" aria-label="Main navigation">
                            {navigationLinks.map((link) => (
                                <Tooltip key={link.name}>
                                    <TooltipTrigger asChild>
                                        <Link
                                            href={link.href}
                                            className={`font-medium transition-all duration-200 flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 no-underline ${
                                                isScrolled
                                                    ? 'text-[#002C54] hover:text-[#005C99]'
                                                    : 'text-[#002C54] hover:text-[#005C99]'
                                            }`}
                                            aria-label={`Navigate to ${link.name}`}
                                        >
                                            {link.icon}
                                            {link.name}
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Go to {link.name} page</p>
                                    </TooltipContent>
                                </Tooltip>
                            ))}

                            <div className="flex items-center space-x-4">
                                {authLinks.map((link) => (
                                    <Tooltip key={link.name}>
                                        <TooltipTrigger asChild>
                                            <Link
                                                href={link.href}
                                                className={`
                                                    px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 no-underline
                                                    ${
                                                        isScrolled
                                                            ? link.name === 'Login'
                                                                ? 'text-[#002C54] hover:text-[#005C99] hover:bg-white/10'
                                                                : 'bg-[#008ACC] text-white hover:bg-[#005C99] shadow-lg hover:shadow-xl'
                                                            : link.name === 'Login'
                                                                ? 'text-[#002C54] hover:text-[#005C99] hover:bg-white/10'
                                                                : 'bg-[#FFCC00] text-[#002C54] hover:bg-[#FFB300] shadow-lg hover:shadow-xl'
                                                    }
                                                `}
                                                aria-label={`${link.name} to your account`}
                                            >
                                                {link.icon}
                                                {link.name}
                                                {link.name === 'Register' && <ChevronRight className="ml-1" />}
                                            </Link>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{link.name === 'Login' ? 'Sign in to your account' : 'Create a new account for free'}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>
                        </nav>

                        {/* Mobile Menu Button */}
                        <Button
                            variant="ghost"
                            size="lg"
                            className={`md:hidden p-2 rounded-lg transition-all duration-200 ${
                                isScrolled
                                    ? 'text-[#002C54] hover:bg-[#008ACC]/10'
                                    : 'text-[#002C54] hover:bg-white/20'
                            }`}
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open mobile menu"
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-menu"
                            aria-haspopup="true"
                        >
                            <Menu className="text-2xl" aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            </header>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        className="fixed inset-0 bg-black/70 z-50 md:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMobileMenuOpen(false)}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="mobile-menu-title"
                        aria-describedby="mobile-menu-description"
                    >
                        <motion.div
                            id="mobile-menu"
                            className="absolute top-0 right-0 h-full w-4/5 max-w-sm bg-white shadow-lg"
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 30 }}
                            onClick={(e) => e.stopPropagation()}
                            role="navigation"
                            aria-label="Mobile navigation menu"
                        >
                            <div className="p-4 flex justify-between items-center border-b border-[#005C99]/10">
                                <Link href="/" className="flex items-center no-underline" onClick={() => setMobileMenuOpen(false)} aria-label="Go to homepage">
                                    <div className="bg-[#FFCC00] text-[#002C54] p-2 rounded-lg mr-2">
                                        <Home className="text-xl" aria-hidden="true" />
                                    </div>
                                    <span id="mobile-menu-title" className="text-xl font-bold text-[#002C54]">
                                        HOME MASTER
                                    </span>
                                </Link>
                                <button
                                    className="p-2 text-[#004477]/70 hover:bg-[#005C99]/10 rounded-full"
                                    onClick={() => setMobileMenuOpen(false)}
                                    aria-label="Close mobile menu"
                                >
                                    <X className="text-2xl" aria-hidden="true" />
                                </button>
                            </div>

                            <div className="p-4">
                                <nav className="space-y-2 mb-8" role="navigation" aria-label="Mobile navigation">
                                    {navigationLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            className="flex items-center px-4 py-3 rounded-lg text-[#002C54] hover:bg-[#008ACC]/10 transition-all duration-200 group no-underline"
                                            onClick={() => setMobileMenuOpen(false)}
                                            aria-label={`Navigate to ${link.name}`}
                                        >
                                            <span className="mr-3 group-hover:scale-110 transition-transform">{link.icon}</span>
                                            <span className="flex-1">{link.name}</span>
                                            <ChevronRight className="opacity-50 group-hover:opacity-100 transition-opacity" />
                                        </Link>
                                    ))}
                                </nav>

                                <div className="space-y-3">
                                    {authLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            className={`
                                                flex items-center justify-center px-4 py-4 rounded-lg font-medium transition-all duration-200 group no-underline
                                                ${
                                                    link.name === 'Login'
                                                        ? 'text-[#002C54] border-2 border-[#E6CC00]/20 hover:bg-[#008ACC]/5 hover:border-[#008ACC]/30'
                                                        : 'bg-[#008ACC] text-white hover:bg-[#005C99] shadow-lg hover:shadow-xl'
                                                }
                                            `}
                                            onClick={() => setMobileMenuOpen(false)}
                                            aria-label={`${link.name} to your account`}
                                        >
                                            <span className="mr-2 group-hover:scale-110 transition-transform">{link.icon}</span>
                                            <span className="flex-1">{link.name}</span>
                                            {link.name === 'Register' && (
                                                <Badge variant="secondary" className="ml-2 bg-white/20 text-white">Free</Badge>
                                            )}
                                        </Link>
                                    ))}
                                </div>

                                <div className="mt-8 p-4 bg-[#008ACC]/5 rounded-lg border border-[#E6CC00]/10">
                                    <h3 className="font-bold text-[#002C54] mb-3 flex items-center">
                                        <Star className="mr-2" />
                                        Why Join Us?
                                    </h3>
                                    <ul className="space-y-3">
                                        {[
                                            { text: "Verified professionals", icon: Shield },
                                            { text: "Secure payments", icon: Shield },
                                            { text: "24/7 support", icon: MessageSquare },
                                            { text: "Satisfaction guaranteed", icon: Star }
                                        ].map((item, index) => (
                                            <li key={index} className="flex items-center group">
                                                <div className="p-1 rounded-full bg-[#008ACC]/10 mr-3 group-hover:scale-110 transition-transform">
                                                    <item.icon className="text-[#008ACC] h-3 w-3" />
                                                </div>
                                                <span className="text-[#004477]/70 group-hover:text-[#002C54] transition-colors">{item.text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <main id="main-content" className="flex-1 pt-20" role="main" aria-label="Page content">
                {/* Welcome Helper for New Users */}
                <AnimatePresence>
                    {showWelcomeHelper && (
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 50 }}
                            className="fixed bottom-24 left-4 z-40 bg-white border border-[#E6CC00]/10 rounded-lg shadow-lg p-4 max-w-sm"
                        >
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-full bg-[#008ACC]/10">
                                    <HelpCircle className="h-4 w-4 text-[#008ACC]" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-sm text-[#002C54] mb-1">New here? Need help?</h4>
                                    <p className="text-xs text-[#004477]/70 mb-3">
                                        Click the blue chat button to get instant help with anything!
                                    </p>
                                    <div className="flex gap-2">
                                        <Button size="sm" className="text-xs px-3 py-1 bg-[#008ACC] text-white hover:bg-[#005C99]" onClick={() => setShowWelcomeHelper(false)}>
                                            Got it!
                                        </Button>
                                        <Button variant="ghost" size="sm" className="text-xs px-3 py-1" onClick={() => setShowWelcomeHelper(false)}>
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {children}
            </main>

            {/* Scroll to Top Button */}
            <AnimatePresence>
                {showScrollTop && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="fixed bottom-32 right-4 z-40"
                    >
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    onClick={scrollToTop}
                                    size="lg"
                                    className="h-12 w-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-gradient-to-r from-[#008ACC] to-[#005C99] hover:from-[#005C99] hover:to-[#002C54] text-white border-2 border-[#FFCC00]/20 hover:border-[#FFCC00]/40"
                                    aria-label="Scroll to top of page"
                                >
                                    <ArrowUp className="h-5 w-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Back to top</p>
                            </TooltipContent>
                        </Tooltip>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Universal Chatbot */}
            <UniversalChatbot 
                variant="fixed" 
                position="bottom-right" 
                size="md" 
                contextAware={true}
            />

            {/* Footer */}
            <footer className="bg-gradient-to-r from-[#002C54] via-[#004477] to-[#002C54] text-white pt-16 pb-8 relative overflow-hidden" role="contentinfo">
                {/* Decorative background elements */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23FFCC00%22%20fill-opacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
                
                <div className="container mx-auto px-4 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        <div>
                            <div className="flex items-center mb-6">
                                <div className="bg-gradient-to-br from-[#FFCC00] to-[#FFB300] text-[#002C54] p-3 rounded-xl mr-3 shadow-lg">
                                    <Home className="text-xl" />
                                </div>
                                <span className="text-xl font-bold text-white">HOME MASTER</span>
                            </div>
                            <p className="text-[#B8D4F0] mb-6 leading-relaxed">
                                Connecting skilled professionals with homeowners for a seamless home service experience.
                            </p>
                            <div className="flex space-x-3">
                                {['Facebook', 'Twitter', 'Instagram', 'LinkedIn'].map((social) => (
                                    <a
                                        key={social}
                                        href="#"
                                        className="w-11 h-11 bg-gradient-to-br from-[#008ACC] to-[#005C99] text-white rounded-full flex items-center justify-center hover:from-[#FFCC00] hover:to-[#FFB300] hover:text-[#002C54] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-110"
                                        aria-label={`Follow us on ${social}`}
                                    >
                                        {social.charAt(0)}
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-6 text-white flex items-center">
                                <div className="w-1 h-6 bg-gradient-to-b from-[#FFCC00] to-[#FFB300] rounded-full mr-3"></div>
                                Quick Links
                            </h3>
                            <ul className="space-y-3">
                                {navigationLinks.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="text-[#B8D4F0] hover:text-[#FFCC00] transition-all duration-300 flex items-center group no-underline hover:translate-x-1"
                                        >
                                            <span className="mr-3 group-hover:scale-110 transition-transform">{link.icon}</span>
                                            <span>{link.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-6 text-white flex items-center">
                                <div className="w-1 h-6 bg-gradient-to-b from-[#FFCC00] to-[#FFB300] rounded-full mr-3"></div>
                                Popular Services
                            </h3>
                            <ul className="space-y-3">
                                {[
                                    "Plumbing", "Electrical", "Cleaning",
                                    "Carpentry", "Painting", "AC Repair",
                                    "Gardening", "Moving", "Appliance Repair"
                                ].map((service) => (
                                    <li key={service}>
                                        <a
                                            href="#"
                                            className="text-[#B8D4F0] hover:text-[#FFCC00] transition-all duration-300 hover:translate-x-1 inline-block"
                                        >
                                            {service}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-6 text-white flex items-center">
                                <div className="w-1 h-6 bg-gradient-to-b from-[#FFCC00] to-[#FFB300] rounded-full mr-3"></div>
                                Contact & Support
                            </h3>
                            <ul className="space-y-4 text-[#B8D4F0]">
                                <li className="flex items-start group">
                                    <div className="p-1 rounded-full bg-[#FFCC00]/20 mr-3 mt-1 group-hover:bg-[#FFCC00]/30 transition-colors">
                                        <MapPin className="h-4 w-4 text-[#FFCC00]" />
                                    </div>
                                    <span className="group-hover:text-white transition-colors">123 Tech Street, Colombo 05, Sri Lanka</span>
                                </li>
                                <li className="flex items-center group">
                                    <div className="p-1 rounded-full bg-[#FFCC00]/20 mr-3 group-hover:bg-[#FFCC00]/30 transition-colors">
                                        <Phone className="h-4 w-4 text-[#FFCC00]" />
                                    </div>
                                    <span className="group-hover:text-white transition-colors">+94 11 234 5678</span>
                                </li>
                                <li className="flex items-center group">
                                    <div className="p-1 rounded-full bg-[#FFCC00]/20 mr-3 group-hover:bg-[#FFCC00]/30 transition-colors">
                                        <Mail className="h-4 w-4 text-[#FFCC00]" />
                                    </div>
                                    <span className="group-hover:text-white transition-colors">support@homemaster.lk</span>
                                </li>
                                <li className="flex items-center group">
                                    <div className="p-1 rounded-full bg-[#FFCC00]/20 mr-3 group-hover:bg-[#FFCC00]/30 transition-colors">
                                        <MessageSquare className="h-4 w-4 text-[#FFCC00]" />
                                    </div>
                                    <span className="group-hover:text-white transition-colors">24/7 AI Chat Support</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-gradient-to-r from-[#FFCC00]/20 via-[#005C99]/20 to-[#FFCC00]/20 pt-8">
                        <div className="flex flex-col md:flex-row justify-between items-center">
                            <p className="text-[#B8D4F0] mb-4 md:mb-0 flex items-center">
                                © {new Date().getFullYear()} HOME MASTER. All rights reserved. Made with 
                                <span className="mx-1 text-[#FFCC00]">❤️</span> 
                                for connecting communities.
                            </p>
                            <div className="flex space-x-6">
                                <a href="#" className="text-[#B8D4F0] hover:text-[#FFCC00] transition-all duration-300 hover:translate-y-[-2px]">
                                    Privacy Policy
                                </a>
                                <a href="#" className="text-[#B8D4F0] hover:text-[#FFCC00] transition-all duration-300 hover:translate-y-[-2px]">
                                    Terms of Service
                                </a>
                                <a href="#" className="text-[#B8D4F0] hover:text-[#FFCC00] transition-all duration-300 hover:translate-y-[-2px]">
                                    Accessibility
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
        </TooltipProvider>
    </ChatbotProvider>
    );
}
