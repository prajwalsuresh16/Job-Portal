import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ApiService from '../services/api.service';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import AuthService from '../services/auth.service';

const ChatWindow = ({ receiverId, receiverName, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef();

    const currentUser = AuthService.getCurrentUser();
    const stompClientRef = useRef(null);

    useEffect(() => {
        fetchHistory();
        connectWebSocket();

        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.disconnect();
            }
        };
    }, [receiverId]);

    const connectWebSocket = () => {
        const socket = new SockJS('http://localhost:8081/ws');
        const stompClient = Stomp.over(socket);

        stompClient.connect({}, () => {
            stompClientRef.current = stompClient;

            // Subscribe to private messages
            stompClient.subscribe(`/user/${currentUser.id}/queue/messages`, (payload) => {
                const newMessage = JSON.parse(payload.body);
                // Only add if it belongs to this conversation
                if (newMessage.sender.id === parseInt(receiverId) || newMessage.receiver.id === parseInt(receiverId)) {
                    setMessages((prev) => [...prev, newMessage]);
                }
            });
        }, (error) => {
            console.error("WebSocket error", error);
        });
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const fetchHistory = async () => {
        try {
            const response = await ApiService.getChatHistory(receiverId);
            setMessages(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching chat", error);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const response = await ApiService.sendMessage(receiverId, newMessage);
            setMessages([...messages, response.data]);
            setNewMessage('');
        } catch (error) {
            console.error("Error sending message", error);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-8 right-8 w-96 h-[500px] glass-card flex flex-col shadow-2xl border-primary/20"
        >
            <div className="p-4 border-b border-glass-border flex justify-between items-center bg-primary/10 rounded-t-2xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-bold text-white">
                        {receiverName?.charAt(0).toUpperCase() || <User size={20} />}
                    </div>
                    <div>
                        <h3 className="text-white font-bold">{receiverName || 'Chat'}</h3>
                        <p className="text-xs text-green-500 font-medium">Online</p>
                    </div>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    &times;
                </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
                {loading ? (
                    <div className="flex justify-center p-4"><Loader2 className="animate-spin text-primary" /></div>
                ) : messages.length === 0 ? (
                    <div className="text-center p-8">
                        <MessageSquare className="w-12 h-12 text-gray-700 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">Start a conversation with {receiverName}</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.sender.id !== parseInt(receiverId);
                        return (
                            <div key={index} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-white/10 text-gray-200 border border-glass-border rounded-tl-none'
                                    }`}>
                                    {msg.content}
                                    <p className="text-[10px] mt-1 opacity-50">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-glass-border bg-white/5 rounded-b-2xl">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-white/5 border border-glass-border rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-primary/50"
                    />
                    <button type="submit" className="p-2 bg-primary rounded-xl text-white hover:bg-primary-dark transition-colors">
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </motion.div>
    );
};

export default ChatWindow;
