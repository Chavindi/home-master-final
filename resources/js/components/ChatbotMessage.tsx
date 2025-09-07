import React, { useState, useEffect } from 'react';
import { useChatbot } from '../contexts/ChatbotContext';

interface ChatbotMessageProps {
    className?: string;
    autoHide?: boolean;
    hideDelay?: number;
}

const ChatbotMessage: React.FC<ChatbotMessageProps> = ({ 
    className = '',
    autoHide = true,
    hideDelay = 8000
}) => {
    const { state } = useChatbot();
    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState<string>('');
    const [messageType, setMessageType] = useState<'info' | 'success' | 'search'>('info');

    useEffect(() => {
        // Check for chatbot message in URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const chatbotMessage = urlParams.get('chatbot_message');
        
        // Also check navigation data from context
        const navigationMessage = state.navigationData?.message;
        
        const displayMessage = chatbotMessage || navigationMessage;
        
        if (displayMessage) {
            setMessage(displayMessage);
            setVisible(true);
            
            // Determine message type based on content
            if (displayMessage.includes('Searching') || displayMessage.includes('Finding')) {
                setMessageType('search');
            } else if (displayMessage.includes('Perfect') || displayMessage.includes('Great') || displayMessage.includes('Excellent')) {
                setMessageType('success');
            } else {
                setMessageType('info');
            }
            
            // Clean URL after reading the message
            if (chatbotMessage) {
                const newUrl = new URL(window.location.href);
                newUrl.searchParams.delete('chatbot_message');
                window.history.replaceState({}, '', newUrl.toString());
            }
            
            // Auto hide the message
            if (autoHide) {
                const timer = setTimeout(() => {
                    setVisible(false);
                }, hideDelay);
                
                return () => clearTimeout(timer);
            }
        }
    }, [state.navigationData, autoHide, hideDelay]);

    if (!visible || !message) {
        return null;
    }

    const getIconAndColors = () => {
        switch (messageType) {
            case 'success':
                return {
                    icon: '🎯',
                    bgColor: 'bg-green-50',
                    borderColor: 'border-green-200',
                    textColor: 'text-green-800',
                    iconColor: 'text-green-600'
                };
            case 'search':
                return {
                    icon: '🔍',
                    bgColor: 'bg-blue-50',
                    borderColor: 'border-blue-200',
                    textColor: 'text-blue-800',
                    iconColor: 'text-blue-600'
                };
            default:
                return {
                    icon: '🤖',
                    bgColor: 'bg-gray-50',
                    borderColor: 'border-gray-200',
                    textColor: 'text-gray-800',
                    iconColor: 'text-gray-600'
                };
        }
    };

    const { icon, bgColor, borderColor, textColor, iconColor } = getIconAndColors();

    return (
        <div className={`relative ${className}`}>
            <div 
                className={`
                    ${bgColor} ${borderColor} ${textColor} 
                    border rounded-lg p-4 mb-6 shadow-sm
                    transform transition-all duration-500 ease-in-out
                    ${visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}
                `}
                role="alert"
                aria-live="polite"
            >
                <div className="flex items-start space-x-3">
                    <div className={`${iconColor} text-xl mt-0.5 flex-shrink-0`}>
                        {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                            <div>
                                <h4 className="font-medium text-sm mb-1">
                                    Chatbot Assistant
                                </h4>
                                <p className="text-sm leading-relaxed">
                                    {message}
                                </p>
                            </div>
                            <button
                                onClick={() => setVisible(false)}
                                className={`
                                    ${textColor} hover:${textColor.replace('800', '900')} 
                                    flex-shrink-0 ml-4 -mt-1 p-1 rounded-md 
                                    hover:bg-white hover:bg-opacity-50 
                                    transition-colors duration-200
                                `}
                                aria-label="Close message"
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path 
                                        fillRule="evenodd" 
                                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
                                        clipRule="evenodd" 
                                    />
                                </svg>
                            </button>
                        </div>
                        
                        {/* Optional: Show additional info for search results */}
                        {messageType === 'search' && (
                            <div className="mt-2 text-xs opacity-75">
                                💡 Tip: You can use the chatbot on any page to search again or get help!
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Progress bar for auto-hide */}
                {autoHide && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white bg-opacity-30 rounded-b-lg overflow-hidden">
                        <div 
                            className={`h-full ${iconColor.replace('text-', 'bg-')} rounded-b-lg transition-all duration-300 ease-linear`}
                            style={{
                                width: '100%',
                                animation: `shrink ${hideDelay}ms linear forwards`
                            }}
                        />
                    </div>
                )}
            </div>
            
            <style>{`
                @keyframes shrink {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </div>
    );
};

export default ChatbotMessage;