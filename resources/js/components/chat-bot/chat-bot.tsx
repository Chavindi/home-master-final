import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageCircle, X, Send, Bot, User, Phone, Mail, MapPin, Star, AlertCircle, HelpCircle } from 'lucide-react';
import { router } from '@inertiajs/react';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    type?: 'text' | 'laborer_card' | 'error' | 'help';
    data?: any;
}

interface Laborer {
    id: number;
    name: string;
    phone: string;
    email: string;
    address: string;
    laborerProfile: {
        skills: string[];
        hourly_rate: number;
        experience_years: number;
    };
    averageRating: number;
    totalReviews: number;
}

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: "👋 Hello! I'm your friendly AI assistant. I can help you with:\n\n📝 Registration (Customer or Laborer)\n🔍 Finding laborers in your area\n💼 Finding jobs in your area\n📋 Job posting information\n📞 Booking services\n❓ General help\n\nWhat would you like to do?",
            sender: 'bot',
            timestamp: new Date(),
            type: 'help'
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Focus input when chat opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const sendMessage = async () => {
        if (!inputMessage.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputMessage,
            sender: 'user',
            timestamp: new Date(),
            type: 'text'
        };

        setMessages(prev => [...prev, userMessage]);
        const currentInput = inputMessage;
        setInputMessage('');
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/chatbot/process-message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    message: currentInput,
                    session_id: sessionId,
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.data?.session_id) {
                setSessionId(data.data.session_id);
            }

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: data.data?.reply || 'I understand. How else can I help you?',
                sender: 'bot',
                timestamp: new Date(),
                type: 'text'
            };

            setMessages(prev => [...prev, botMessage]);

            // Handle system actions (navigation, etc.)
            if (data.data?.system_action) {
                const action = data.data.system_action;
                console.log('Processing system action:', action);
                
                if (action.type === 'navigate' && action.url) {
                    // Show a brief message before navigation
                    setTimeout(() => {
                        console.log('Navigating to:', action.url);
                        // Use Inertia router for SPA navigation
                        router.visit(action.url);
                    }, 1500); // 1.5 second delay to let user read the message
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: 'Sorry, I\'m having trouble connecting right now. Please try again in a moment, or contact our support team for immediate assistance.',
                sender: 'bot',
                timestamp: new Date(),
                type: 'error'
            };
            setMessages(prev => [...prev, errorMessage]);
            setError('Connection error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const formatMessage = (text: string) => {
        // Enhanced formatting for better readability
        return text.split('\n').map((line, index) => {
            // Handle emojis and formatting
            const formattedLine = line
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold text
                .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic text
                .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm">$1</code>'); // Code

            return (
                <React.Fragment key={index}>
                    <span dangerouslySetInnerHTML={{ __html: formattedLine }} />
                    {index < text.split('\n').length - 1 && <br />}
                </React.Fragment>
            );
        });
    };

    const renderLaborerCard = (laborer: Laborer) => (
        <Card key={laborer.id} className="mb-4 border-2 border-primary/20">
            <CardContent className="p-4">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h4 className="font-semibold text-lg text-primary">{laborer.name}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span>{laborer.averageRating.toFixed(1)} ({laborer.totalReviews} reviews)</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                            <MapPin className="h-4 w-4" />
                            <span>{laborer.address}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                            {laborer.laborerProfile ? (
                                <>
                                    <span className="font-medium text-primary">${laborer.laborerProfile?.hourly_rate || 0}/hour</span>
                                    <span>• {laborer.laborerProfile?.experience_years || 0} years experience</span>
                                </>
                            ) : (
                                <span className="text-muted-foreground">Profile incomplete</span>
                            )}
                        </div>
                        {laborer.laborerProfile?.skills && laborer.laborerProfile?.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                                {laborer.laborerProfile?.skills.slice(0, 3).map((skill) => (
                                    <Badge key={skill} variant="secondary" className="text-xs">
                                        {skill}
                                    </Badge>
                                ))}
                                {laborer.laborerProfile?.skills.length > 3 && (
                                    <Badge variant="secondary" className="text-xs">
                                        +{laborer.laborerProfile?.skills.length - 3} more
                                    </Badge>
                                )}
                            </div>
                        )}
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                Call
                            </Button>
                            <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                Email
                            </Button>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    const renderMessage = (message: Message) => {
        const isUser = message.sender === 'user';
        const isError = message.type === 'error';
        const isHelp = message.type === 'help';

        return (
            <div
                key={message.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
            >
                <div
                    className={`max-w-[85%] rounded-lg p-3 ${
                        isUser
                            ? 'bg-primary text-primary-foreground'
                            : isError
                            ? 'bg-destructive/10 border border-destructive/20 text-destructive'
                            : isHelp
                            ? 'bg-accent/20 border border-accent/30'
                            : 'bg-muted text-foreground'
                    }`}
                >
                    <div className="flex items-start gap-2">
                        {!isUser && (
                            <Bot className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                isError ? 'text-destructive' : 'text-primary'
                            }`} />
                        )}
                        <div className="text-sm leading-relaxed">
                            {formatMessage(message.text)}
                        </div>
                        {isUser && (
                            <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            {/* Chatbot Toggle Button */}
            <Button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-4 right-4 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90"
                size="lg"
                aria-label={isOpen ? 'Close chat' : 'Open chat'}
            >
                {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
            </Button>

            {/* Chatbot Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-4 w-96 h-[600px] bg-background rounded-lg shadow-xl border z-50 flex flex-col">
                    <CardHeader className="bg-primary text-primary-foreground rounded-t-lg pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Bot className="h-5 w-5" />
                            AI Assistant
                            <HelpCircle className="h-4 w-4 ml-auto opacity-70" />
                        </CardTitle>
                        <p className="text-sm opacity-90">I'm here to help you!</p>
                    </CardHeader>

                    <CardContent className="flex-1 p-0 flex flex-col">
                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {messages.map(renderMessage)}
                            
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-muted rounded-lg p-3">
                                        <div className="flex items-center gap-2">
                                            <Bot className="h-4 w-4 text-primary" />
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Error Alert */}
                        {error && (
                            <Alert variant="destructive" className="mx-4 mb-2">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}

                        {/* Input Area */}
                        <div className="p-4 border-t bg-muted/30">
                            <div className="flex gap-2">
                                <Input
                                    ref={inputRef}
                                    value={inputMessage}
                                    onChange={(e) => setInputMessage(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Type your message here..."
                                    disabled={isLoading}
                                    className="flex-1"
                                    aria-label="Chat message input"
                                />
                                <Button
                                    onClick={sendMessage}
                                    disabled={!inputMessage.trim() || isLoading}
                                    size="sm"
                                    className="px-4"
                                    aria-label="Send message"
                                >
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 text-center">
                                Press Enter to send • Shift+Enter for new line
                            </p>
                        </div>
                    </CardContent>
                </div>
            )}
        </>
    );
}
