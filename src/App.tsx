import React, { useState, useEffect } from 'react';
import useStompClient from './services/useStompClient'; 
import type { ChatMessage } from './models/ChatMessage';
import Lobby from './components/Lobby';
import './App.css';
// const CHAT_TOPIC = '/topic/chat';
// const SEND_DESTINATION = '/app/chat/message';
// import './App.css'

// function App() {
//     const [message, setMessage] = useState<string>('');
//     const [messages, setMessages] = useState<ChatMessage[]>([]);
    
//     // Use the custom hook
//     const { isConnected, sendMessage, subscribe } = useStompClient();

//     // Subscribe to the chat topic once connected
//     useEffect(() => {
//         let subscription: any = null; // StompSubscription type
        
//         if (isConnected) {
//             console.log(`Subscribing to ${CHAT_TOPIC}...`);
            
//             subscription = subscribe(CHAT_TOPIC, (chatMessage) => {
//                 // Callback executed on every MESSAGE frame from the server
//                 setMessages(prevMessages => [...prevMessages, chatMessage]);
//             });
//         }

//         // Cleanup: Unsubscribe when the component unmounts or disconnects
//         return () => {
//             if (subscription) {
//                 subscription.unsubscribe();
//                 console.log('Unsubscribed from chat topic.');
//             }
//         };
//     }, [isConnected, subscribe]);

//     // Function to handle the SEND command
//     const handleSendMessage = () => {
//         if (isConnected && message.trim()) {
//             const chatPayload: ChatMessage = {
//                 sender: 'ReactUser', // You would get this from a user context
//                 content: message.trim(),
//             };
            
//             sendMessage(SEND_DESTINATION, chatPayload); 
//             setMessage(''); // Clear input
//         }
//     };

//     return (
//         <div>
//             <h2>Chat Status: {isConnected ? 'Connected' : 'Disconnected'}</h2>
            
//             <div style={{ height: '300px', overflowY: 'scroll', border: '1px solid #ccc', padding: '10px' }}>
//                 {messages.map((msg, index) => (
//                     <p key={index}>
//                         <strong>{msg.sender}:</strong> {msg.content}
//                     </p>
//                 ))}
//             </div>

//             <input
//                 type="text"
//                 value={message}
//                 onChange={(e) => setMessage(e.target.value)}
//                 placeholder="Type your message..."
//                 disabled={!isConnected}
//             />
//             <button onClick={handleSendMessage} disabled={!isConnected}>
//                 Send
//             </button>
//         </div>
//     );
// }

const App = () => (
    <div className='app-style'>
        <Lobby />
    </div>
) 

export default App;