// src/hooks/useStompClient.ts
import { useState, useEffect, useCallback } from 'react';
import { Client, StompHeaders, type StompSubscription } from '@stomp/stompjs';
import type { IFrame, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { ChatMessage } from '../models/ChatMessage';

// Your configured WebSocket endpoint
const SOCKET_URL = 'http://localhost:8080/ws-chat'; 

interface StompHook {
    client: Client | null;
    isConnected: boolean;
    // Method signature for sending a message
    sendMessage: (destination: string, payload: ChatMessage) => void;
    // Method signature for subscribing
    subscribe: (destination: string, callback: (message: ChatMessage) => void) => StompSubscription | null;
}

const useStompClient = (): StompHook => {
    // State to hold the connected STOMP client instance
    const [stompClient, setStompClient] = useState<Client | null>(null);
    const [isConnected, setIsConnected] = useState<boolean>(false);

    // 1. Connection Logic (useEffect)
    useEffect(() => {
        let client: Client | null = null;
        
        try {
            // Use SockJS as the WebSocket factory for Spring Boot fallback support
            const socketFactory = () => new SockJS(SOCKET_URL) as WebSocket;
            
            client = new Client({
                // The URL is passed via the custom socketFactory
                brokerURL: undefined, 
                webSocketFactory: socketFactory,
                reconnectDelay: 5000,
                // Connection lifecycle handlers
                onConnect: (frame: IFrame) => {
                    console.log('STOMP Connection established:', frame);
                    setStompClient(client);
                    setIsConnected(true);
                },
                onStompError: (frame: IFrame) => {
                    console.error('Broker reported error:', frame.headers['message']);
                    console.error('Additional details:', frame.body);
                },
                onDisconnect: () => {
                    console.log('STOMP disconnected.');
                    setIsConnected(false);
                    setStompClient(null);
                }
            });
            
            // Activate the client, initiating the connection
            client.activate();

        } catch (error) {
            console.error('Error during STOMP setup:', error);
            setIsConnected(false);
            setStompClient(null);
        }

        // Cleanup function runs when the component unmounts
        return () => {
            if (client && client.active) {
                console.log('Deactivating STOMP client...');
                client.deactivate();
            }
        };
    }, []);

    // Helper function for the SEND command
    const sendMessage = useCallback((destination: string, payload: ChatMessage) => {
        if (stompClient && isConnected) {
            // 3. Execute the SEND command
            stompClient.publish({
                destination: destination,
                body: JSON.stringify(payload),
                headers: { 'content-type': 'application/json' }
            });
        }
    }, [stompClient, isConnected]);

    // Helper function for the SUBSCRIBE command
    const subscribe = useCallback((destination: string, callback: (message: ChatMessage) => void): StompSubscription | null => {
        if (stompClient && isConnected) {
            // 2. Execute the SUBSCRIBE command
            return stompClient.subscribe(destination, (message: IMessage) => {
                const chatMessage: ChatMessage = JSON.parse(message.body);
                callback(chatMessage);
            });
        }
        return null;
    }, [stompClient, isConnected]);

    return { client: stompClient, isConnected, sendMessage, subscribe };
};

export default useStompClient;