import React, { useState, useRef, useEffect } from 'react';
import { type ChatMessage } from '../types';
import { runQuery } from '../services/geminiService';
import { fetchStateData, fetchStateBudgetData } from '../services/dataService';

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);

const BotIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
        <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
    </svg>
);

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
    </svg>
);

interface ChatbotProps {
    setSelectedState: (state: string) => void;
    allStates: string[];
}

const Chatbot: React.FC<ChatbotProps> = ({ setSelectedState, allStates }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'model', content: "Hello! I'm Jan Swasthya Sahayak. Ask me about state-level health data, resource shortages, or budget allocations across India." }
    ]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || isLoading) return;

        const newUserMessage: ChatMessage = { role: 'user', content: userInput };
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            const dataKeywords = ['bed', 'doctor', 'vaccine', 'shortage', 'budget', 'allocate', 'supply', 'stock', 'hospital', 'state'];
            const isDataQuery = dataKeywords.some(keyword => userInput.toLowerCase().includes(keyword));

            // Try to detect if the user is asking for a specific state
            const stateMatch = allStates.find(
                s => userInput.toLowerCase().includes(s.toLowerCase())
            );

            if (isDataQuery && stateMatch) {
                // Fetch data and show stats directly if available
                const [stateData, budgetData] = await Promise.all([
                    fetchStateData(),
                    fetchStateBudgetData()
                ]);
                const stateInfo = stateData.find(s => s.name.toLowerCase() === stateMatch.toLowerCase());
                // Use the latest year available in budgetData for this state
                const stateBudgets = budgetData.filter(b => b.state.toLowerCase() === stateMatch.toLowerCase());
                const budgetInfo = stateBudgets.length > 0 ? stateBudgets.reduce((a, b) => (a.year > b.year ? a : b)) : undefined;
                if (stateInfo) {
                    let stats = `Here are the latest stats for **${stateInfo.name}**:\n`;
                    stats += `- Hospitals: ${stateInfo.hospitals}\n`;
                    stats += `- Doctors: ${stateInfo.doctors}\n`;
                    stats += `- ICU Beds: ${stateInfo.icuBeds.total} (Occupied: ${stateInfo.icuBeds.occupied})\n`;
                    stats += `- Ventilators: ${stateInfo.ventilators.total} (In Use: ${stateInfo.ventilators.inUse})\n`;
                    if (budgetInfo) {
                        stats += `- ${budgetInfo.year} Vaccine Budget: ₹${budgetInfo.vaccines} Cr\n`;
                        stats += `- Infrastructure: ₹${budgetInfo.infrastructure} Cr\n`;
                        stats += `- Salaries: ₹${budgetInfo.salaries} Cr`;
                    }
                    setMessages(prev => [...prev, { role: 'model', content: stats }]);
                    setSelectedState(stateInfo.name);
                    setIsLoading(false);
                    return;
                }
            }

            let prompt = userInput;
            if (isDataQuery) {
                const [stateData, budgetData] = await Promise.all([
                    fetchStateData(),
                    fetchStateBudgetData()
                ]);
                const context = `\nHere is the current state-level hospital resource data for India: ${JSON.stringify(stateData, null, 2)}\nHere is the current state-level health budget data for India. IMPORTANT: All budget figures (vaccines, infrastructure, salaries) are in Crores (Cr): ${JSON.stringify(budgetData, null, 2)}`;
                prompt = `Based on the following data, please answer the user's question. User question: "${userInput}" \n\n Data context: \n ${context}`;
            }

            const response = await runQuery(prompt);
            setMessages(prev => [...prev, { role: 'model', content: response }]);

            // Check if response or query mentions a state to highlight it
            const combinedText = userInput + " " + response;
            const stateRegex = new RegExp(`\\b(${allStates.join('|')})\\b`, 'i');
            const match = combinedText.match(stateRegex);
            if (match && match[0]) {
                const foundState = allStates.find(s => s.toLowerCase() === match[0].toLowerCase());
                if (foundState) {
                    setSelectedState(foundState);
                }
            }

        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting to my knowledge base. Please try again later." }]);
        } finally {
            setIsLoading(false);
        }
    };

    // Only scroll the chat area, not the whole page
    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end', inline: 'nearest' });
        }
    };

    useEffect(() => {
        // Prevent main page scroll by saving/restoring scroll position
        const chatContainer = messagesEndRef.current?.parentElement;
        if (chatContainer) {
            const prev = chatContainer.scrollTop;
            scrollToBottom();
            chatContainer.scrollTop = chatContainer.scrollHeight;
        } else {
            scrollToBottom();
        }
    }, [messages]);
    
    return (
        <div className="bg-white rounded-lg shadow-lg flex flex-col h-[85vh] max-h-[800px]">
            <div className="p-4 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-800">AI Assistant</h2>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center"><BotIcon /></div>}
                        <div className={`max-w-xs md:max-w-md lg:max-w-xs xl:max-w-md px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-700 rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                        {msg.role === 'user' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center"><UserIcon /></div>}
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center"><BotIcon /></div>
                        <div className="max-w-xs md:max-w-md lg:max-w-xs xl:max-w-md px-4 py-2 rounded-lg bg-slate-100 text-slate-700 rounded-bl-none flex items-center space-x-2">
                           <span className="h-2 w-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                           <span className="h-2 w-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                           <span className="h-2 w-2 bg-blue-500 rounded-full animate-bounce"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-slate-200">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Ask a question..."
                        className="flex-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white text-slate-800"
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading || !userInput.trim()} className="p-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors">
                        <SendIcon/>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;