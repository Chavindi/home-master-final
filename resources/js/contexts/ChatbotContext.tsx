import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';

// Types for chatbot state management
interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    system_action?: {
        type: string;
        url?: string;
        message?: string;
        data?: any;
        show_message?: boolean;
        chatbot_data?: any;
    };
}

interface ChatbotState {
    messages: Message[];
    isOpen: boolean;
    isLoading: boolean;
    sessionId: string;
    currentPage: string;
    navigationData: any;
    showWelcomeMessage: boolean;
}

// Action types for state management
type ChatbotAction =
    | { type: 'SET_MESSAGES'; payload: Message[] }
    | { type: 'ADD_MESSAGE'; payload: Message }
    | { type: 'SET_OPEN'; payload: boolean }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_SESSION_ID'; payload: string }
    | { type: 'SET_CURRENT_PAGE'; payload: string }
    | { type: 'SET_NAVIGATION_DATA'; payload: any }
    | { type: 'SET_WELCOME_MESSAGE'; payload: boolean }
    | { type: 'LOAD_STATE'; payload: Partial<ChatbotState> }
    | { type: 'CLEAR_STATE' };

// Initial state
const initialState: ChatbotState = {
    messages: [],
    isOpen: false,
    isLoading: false,
    sessionId: '',
    currentPage: '',
    navigationData: null,
    showWelcomeMessage: true,
};

// Reducer function
function chatbotReducer(state: ChatbotState, action: ChatbotAction): ChatbotState {
    switch (action.type) {
        case 'SET_MESSAGES':
            return { ...state, messages: action.payload };
        case 'ADD_MESSAGE':
            return { ...state, messages: [...state.messages, action.payload] };
        case 'SET_OPEN':
            return { ...state, isOpen: action.payload };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_SESSION_ID':
            return { ...state, sessionId: action.payload };
        case 'SET_CURRENT_PAGE':
            return { ...state, currentPage: action.payload };
        case 'SET_NAVIGATION_DATA':
            return { ...state, navigationData: action.payload };
        case 'SET_WELCOME_MESSAGE':
            return { ...state, showWelcomeMessage: action.payload };
        case 'LOAD_STATE':
            return { ...state, ...action.payload };
        case 'CLEAR_STATE':
            return { ...initialState, sessionId: state.sessionId };
        default:
            return state;
    }
}

// Context interface
interface ChatbotContextType {
    state: ChatbotState;
    dispatch: React.Dispatch<ChatbotAction>;
    addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
    setOpen: (isOpen: boolean) => void;
    setLoading: (isLoading: boolean) => void;
    generateSessionId: () => string;
    saveStateToStorage: () => void;
    loadStateFromStorage: () => void;
    clearState: () => void;
    navigateWithChatbot: (url: string, data?: any, message?: string) => void;
}

// Create context
const ChatbotContext = createContext<ChatbotContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
    MESSAGES: 'chatbot_messages',
    SESSION_ID: 'chatbot_session_id',
    IS_OPEN: 'chatbot_is_open',
    CURRENT_PAGE: 'chatbot_current_page',
    NAVIGATION_DATA: 'chatbot_navigation_data',
    SHOW_WELCOME: 'chatbot_show_welcome',
};

// Provider component
export function ChatbotProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(chatbotReducer, initialState);

    // Generate unique session ID
    const generateSessionId = (): string => {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9);
        return `session_${timestamp}_${random}`;
    };

    // Add message helper
    const addMessage = (message: Omit<Message, 'id' | 'timestamp'>) => {
        const newMessage: Message = {
            ...message,
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date(),
        };
        dispatch({ type: 'ADD_MESSAGE', payload: newMessage });
    };

    // Set open state helper
    const setOpen = (isOpen: boolean) => {
        dispatch({ type: 'SET_OPEN', payload: isOpen });
        localStorage.setItem(STORAGE_KEYS.IS_OPEN, JSON.stringify(isOpen));
    };

    // Set loading state helper
    const setLoading = (isLoading: boolean) => {
        dispatch({ type: 'SET_LOADING', payload: isLoading });
    };

    // Save state to localStorage
    const saveStateToStorage = () => {
        try {
            localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(state.messages));
            localStorage.setItem(STORAGE_KEYS.SESSION_ID, state.sessionId);
            localStorage.setItem(STORAGE_KEYS.IS_OPEN, JSON.stringify(state.isOpen));
            localStorage.setItem(STORAGE_KEYS.CURRENT_PAGE, state.currentPage);
            localStorage.setItem(STORAGE_KEYS.NAVIGATION_DATA, JSON.stringify(state.navigationData));
            localStorage.setItem(STORAGE_KEYS.SHOW_WELCOME, JSON.stringify(state.showWelcomeMessage));
        } catch (error) {
            console.warn('Failed to save chatbot state to localStorage:', error);
        }
    };

    // Load state from localStorage
    const loadStateFromStorage = () => {
        try {
            const savedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
            const savedSessionId = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
            const savedIsOpen = localStorage.getItem(STORAGE_KEYS.IS_OPEN);
            const savedCurrentPage = localStorage.getItem(STORAGE_KEYS.CURRENT_PAGE);
            const savedNavigationData = localStorage.getItem(STORAGE_KEYS.NAVIGATION_DATA);
            const savedShowWelcome = localStorage.getItem(STORAGE_KEYS.SHOW_WELCOME);

            const loadedState: Partial<ChatbotState> = {};

            if (savedMessages) {
                loadedState.messages = JSON.parse(savedMessages).map((msg: any) => ({
                    ...msg,
                    timestamp: new Date(msg.timestamp)
                }));
            }

            if (savedSessionId) {
                loadedState.sessionId = savedSessionId;
            } else {
                loadedState.sessionId = generateSessionId();
            }

            if (savedIsOpen !== null) {
                loadedState.isOpen = JSON.parse(savedIsOpen);
            }

            if (savedCurrentPage) {
                loadedState.currentPage = savedCurrentPage;
            }

            if (savedNavigationData) {
                loadedState.navigationData = JSON.parse(savedNavigationData);
            }

            if (savedShowWelcome !== null) {
                loadedState.showWelcomeMessage = JSON.parse(savedShowWelcome);
            }

            dispatch({ type: 'LOAD_STATE', payload: loadedState });

        } catch (error) {
            console.warn('Failed to load chatbot state from localStorage:', error);
            // Generate new session ID if loading fails
            dispatch({ type: 'SET_SESSION_ID', payload: generateSessionId() });
        }
    };

    // Clear state helper
    const clearState = () => {
        dispatch({ type: 'CLEAR_STATE' });
        localStorage.removeItem(STORAGE_KEYS.MESSAGES);
        localStorage.removeItem(STORAGE_KEYS.IS_OPEN);
        localStorage.removeItem(STORAGE_KEYS.CURRENT_PAGE);
        localStorage.removeItem(STORAGE_KEYS.NAVIGATION_DATA);
        localStorage.removeItem(STORAGE_KEYS.SHOW_WELCOME);
        // Keep session ID for continuity
    };

    // Navigate with chatbot data
    const navigateWithChatbot = (url: string, data?: any, message?: string) => {
        dispatch({ type: 'SET_NAVIGATION_DATA', payload: { url, data, message } });
        
        // Use Inertia to navigate with chatbot data
        if (typeof window !== 'undefined' && window.location) {
            const urlParams = new URLSearchParams();
            if (data) {
                Object.keys(data).forEach(key => {
                    if (data[key] !== null && data[key] !== undefined) {
                        urlParams.append(key, data[key]);
                    }
                });
            }
            if (message) {
                urlParams.append('chatbot_message', message);
            }
            
            const fullUrl = url + (urlParams.toString() ? '?' + urlParams.toString() : '');
            window.location.href = fullUrl;
        }
    };

    // Initialize on mount
    useEffect(() => {
        loadStateFromStorage();
        
        // Update current page
        if (typeof window !== 'undefined') {
            dispatch({ type: 'SET_CURRENT_PAGE', payload: window.location.pathname });
        }
    }, []);

    // Save state whenever it changes
    useEffect(() => {
        if (state.sessionId) { // Only save if session is initialized
            saveStateToStorage();
        }
    }, [state.messages, state.isOpen, state.currentPage, state.navigationData, state.showWelcomeMessage]);

    // Update current page on route changes
    useEffect(() => {
        const handleLocationChange = () => {
            if (typeof window !== 'undefined') {
                dispatch({ type: 'SET_CURRENT_PAGE', payload: window.location.pathname });
            }
        };

        // Listen for navigation events
        window.addEventListener('popstate', handleLocationChange);
        
        return () => {
            window.removeEventListener('popstate', handleLocationChange);
        };
    }, []);

    const contextValue: ChatbotContextType = {
        state,
        dispatch,
        addMessage,
        setOpen,
        setLoading,
        generateSessionId,
        saveStateToStorage,
        loadStateFromStorage,
        clearState,
        navigateWithChatbot,
    };

    return (
        <ChatbotContext.Provider value={contextValue}>
            {children}
        </ChatbotContext.Provider>
    );
}

// Custom hook to use chatbot context
export function useChatbot() {
    const context = useContext(ChatbotContext);
    if (context === undefined) {
        throw new Error('useChatbot must be used within a ChatbotProvider');
    }
    return context;
}

export default ChatbotContext;