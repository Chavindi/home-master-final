import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, X, Send, Bot, User, ChevronDown, ChevronUp } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useChatbot } from '../contexts/ChatbotContext';

interface ChatbotProps {
    className?: string;
    showMinimized?: boolean;
}

export default function Chatbot({ className = '', showMinimized = false }: ChatbotProps) {
    const { state, addMessage, setOpen, setLoading, navigateWithChatbot } = useChatbot();
    const [inputMessage, setInputMessage] = useState('');
    const [isMinimized, setIsMinimized] = useState(showMinimized);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initialize welcome message if no messages exist
    useEffect(() => {
        if (state.messages.length === 0 && state.showWelcomeMessage) {
            const welcomeMessage = {
                text: "🤖 Hello! I'm your intelligent Home Master assistant. I can help you with:\n\n🔧 **Find Laborers** - Plumbers, electricians, cleaners, and more\n💼 **Search Jobs** - Find work opportunities in your area\n📝 **Registration** - Join as customer or laborer\n🤝 **Support** - Get help with anything\n\nJust tell me what you need! For example:\n• 'I need a plumber in Colombo'\n• 'Find cleaning jobs near me'\n• 'Help me register as a laborer'",
                sender: 'bot' as const,
            };
            addMessage(welcomeMessage);
        }
    }, [state.messages.length, state.showWelcomeMessage, addMessage]);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        scrollToBottom();
    }, [state.messages]);

    // Check for navigation data and URL parameters on mount
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const chatbotMessage = urlParams.get('chatbot_message');
        
        if (chatbotMessage) {
            const decodedMessage = decodeURIComponent(chatbotMessage);
            addMessage({
                text: decodedMessage,
                sender: 'bot',
            });
            setOpen(true);
            
            // Clean up the URL parameter
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete('chatbot_message');
            window.history.replaceState({}, '', newUrl.toString());
        }
    }, [addMessage, setOpen]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendMessage = async () => {
        if (!inputMessage.trim() || state.isLoading) return;

        // Add user message
        addMessage({
            text: inputMessage,
            sender: 'user',
        });

        const currentMessage = inputMessage;
        setInputMessage('');
        setLoading(true);

        try {
            const response = await fetch('/api/chatbot/process-message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    message: currentMessage,
                    session_id: state.sessionId,
                }),
            });

            const data = await response.json();
            
            // Handle API response format
            const responseData = data.data || data;
            
            // Add bot response
            const botMessage = {
                text: responseData.reply || 'I understand. How else can I help you?',
                sender: 'bot' as const,
                system_action: responseData.system_action,
            };
            
            addMessage(botMessage);

            // Handle system actions (navigation, etc.)
            if (responseData.system_action) {
                const action = responseData.system_action;
                console.log('Processing system action:', action);
                
                if (action.type === 'navigate' && action.url) {
                    // Show navigation message
                    if (action.show_message && action.message) {
                        addMessage({
                            text: `🚀 ${action.message}... Taking you there now!`,
                            sender: 'bot',
                        });
                    }
                    
                    // Delay navigation to let user see the message
                    setTimeout(() => {
                        console.log('Navigating to:', action.url);
                        
                        // Navigate using the context helper
                        const successMessage = action.chatbot_data?.message || action.message;
                        navigateWithChatbot(action.url, action.data, successMessage);
                        
                        // Keep chatbot open but minimized after navigation
                        setIsMinimized(true);
                    }, 1500);
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            addMessage({
                text: 'Sorry, I encountered an error. Please try again or contact support.',
                sender: 'bot',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const formatMessage = (text: string) => {
        // Enhanced formatting with support for emojis and markdown-style formatting
        return text.split('\n').map((line, index) => {
            // Handle bold text (**text**)
            const boldFormatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            
            return (
                <div key={index} className={index > 0 ? 'mt-1' : ''}>
                    <span dangerouslySetInnerHTML={{ __html: boldFormatted }} />
                </div>
            );
        });
    };

    const toggleChatbot = () => {
        if (state.isOpen) {
            if (isMinimized) {
                setIsMinimized(false);
            } else {
                setOpen(false);
                setIsMinimized(false);
            }
        } else {
            setOpen(true);
            setIsMinimized(false);
        }
    };

    const minimizeChatbot = () => {
        setIsMinimized(!isMinimized);
    };

    return (
        <>
            {/* Chatbot Toggle Button */}
            <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
                <Button
                    onClick={toggleChatbot}
                    className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 bg-blue-600 hover:bg-blue-700"
                    size="lg"
                    title={state.isOpen ? (isMinimized ? 'Expand Chatbot' : 'Close Chatbot') : 'Open Chatbot'}
                >
                    {state.isOpen ? (
                        isMinimized ? (
                            <ChevronUp className="h-6 w-6" />
                        ) : (
                            <X className="h-6 w-6" />
                        )
                    ) : (
                        <MessageCircle className="h-6 w-6" />
                    )}
                </Button>
                
                {/* Unread messages indicator */}
                {!state.isOpen && state.messages.length > 1 && (
                    <div className="absolute -top-2 -left-2 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {Math.min(state.messages.filter(m => m.sender === 'bot').length, 9)}+
                    </div>
                )}
            </div>

            {/* Chatbot Window */}
            {state.isOpen && (
                <div 
                    className={`
                        fixed bottom-20 right-4 bg-white rounded-lg shadow-xl border z-50 flex flex-col transition-all duration-300
                        ${isMinimized ? 'w-80 h-16' : 'w-96 h-[500px]'}
                    `}
                >
                    {/* Header */}
                    <CardHeader 
                        className={`
                            bg-blue-600 text-white rounded-t-lg cursor-pointer hover:bg-blue-700 transition-colors
                            ${isMinimized ? 'rounded-b-lg' : ''}
                        `}
                        onClick={minimizeChatbot}
                    >
                        <CardTitle className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bot className="h-5 w-5" />
                                <span className="font-medium">AI Assistant</span>
                                {state.messages.length > 1 && (
                                    <Badge variant="secondary" className="bg-blue-500 text-white text-xs">
                                        {state.messages.length - 1}
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {isMinimized ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </div>
                        </CardTitle>
                    </CardHeader>

                    {/* Messages and Input - Only show when not minimized */}
                    {!isMinimized && (
                        <CardContent className="flex-1 p-0 flex flex-col">
                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {state.messages.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[85%] rounded-lg p-3 shadow-sm ${
                                                message.sender === 'user'
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-100 text-gray-900 border'
                                            }`}
                                        >
                                            <div className="flex items-start gap-2">
                                                {message.sender === 'bot' && (
                                                    <Bot className="h-4 w-4 mt-0.5 flex-shrink-0 text-blue-600" />
                                                )}
                                                <div className="text-sm leading-relaxed">
                                                    {formatMessage(message.text)}
                                                </div>
                                                {message.sender === 'user' && (
                                                    <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                                )}
                                            </div>
                                            {message.sender === 'bot' && (
                                                <div className="text-xs opacity-70 mt-1">
                                                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                
                                {state.isLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-gray-100 border rounded-lg p-3 shadow-sm">
                                            <div className="flex items-center gap-2">
                                                <Bot className="h-4 w-4 text-blue-600" />
                                                <div className="flex space-x-1">
                                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                                </div>
                                                <span className="text-sm text-gray-600">Thinking...</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Quick Actions */}
                            {state.messages.length <= 1 && (
                                <div className="px-4 pb-2">
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { text: '🔧 Find Plumber', action: 'I need a plumber' },
                                            { text: '⚡ Find Electrician', action: 'I need an electrician' },
                                            { text: '💼 Find Jobs', action: 'Find jobs for me' },
                                            { text: '📝 Register', action: 'Help me register' },
                                        ].map((quick) => (
                                            <Button
                                                key={quick.text}
                                                variant="outline"
                                                size="sm"
                                                className="text-xs h-7"
                                                onClick={() => {
                                                    setInputMessage(quick.action);
                                                    setTimeout(() => sendMessage(), 100);
                                                }}
                                            >
                                                {quick.text}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Input Area */}
                            <div className="p-4 border-t bg-gray-50">
                                <div className="flex gap-2">
                                    <Input
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Type your message... (e.g., 'I need a plumber in Colombo')"
                                        disabled={state.isLoading}
                                        className="flex-1"
                                    />
                                    <Button
                                        onClick={sendMessage}
                                        disabled={!inputMessage.trim() || state.isLoading}
                                        size="sm"
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="text-xs text-gray-500 mt-1 text-center">
                                    💡 I can help you navigate to the right pages with filtered results!
                                </div>
                            </div>
                        </CardContent>
                    )}
                </div>
            )}
        </>
    );
}
