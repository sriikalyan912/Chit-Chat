import { Button, Checkbox, Form, Input, message, type FormProps } from "antd";
import useStompClient from "../services/useStompClient";
import { useEffect, useState } from "react";
import './lobby-style.css'
import type { ChatMessage } from "../models/ChatMessage";
import { SendOutlined } from "@ant-design/icons";
import useFormInstance from "antd/es/form/hooks/useFormInstance";

type FieldType = {
    username: string,
    chatroom: string
}

const CHAT_TOPIC = "/topic/"

const Lobby = () => {

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [subscription, setsubscription] = useState<any>();
    const [sessionInfo, setSessionInfo] = useState<FieldType | null>(null);

    const { isConnected, sendMessage, subscribe } = useStompClient();

    const [userMessageForm] = Form.useForm();

    const onFinish: FormProps<FieldType>['onFinish'] = (values) => {

        let subscription: any = null;

        if(isConnected) {
            subscription = subscribe(CHAT_TOPIC + values.chatroom, (chatMessage) => {
                setMessages(prevMessage => [...prevMessage, chatMessage]);
                console.log(messages);
            });
            setsubscription(subscription);
            setSessionInfo(values);

            const userJoinedMessage: ChatMessage = {
                    sender: values.username,
                    messageType: "JOINED",
                    content: values.username + " joined chat room!"
                }
            sendMessage('/app/' + values.chatroom + '/message', userJoinedMessage);
        }
    };

    const onSendMessage: FormProps['onFinish'] = (values) => {
        if(sessionInfo) {
            const messagePayload: ChatMessage = {
                sender: sessionInfo?.username,
                messageType: "MESSAGE",
                content: values.userMessage
            }
            sendMessage('/app/' + sessionInfo.chatroom + '/message', messagePayload);

        }
        userMessageForm.setFieldValue("userMessage", "");
    }

    const onFinishFailed: FormProps<FieldType>['onFinishFailed'] = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    type MessageProps = {
        sender: string;
        message: string;
    }

    const ChatMessageHolder = (message: MessageProps) => (
        <div className="message-container">
            <div className="sender-icon">
                <span>
                    {message.sender.charAt(0)}
                </span>
            </div>
            <div className="message-wrapper">
                <div className="sender-name">
                    <span>{message.sender}</span>
                </div>
                <div className="message-content">
                    <span>
                        {message.message}
                    </span>
                </div>
            </div>
        </div>
    );

    const NewUserJoinedMessageHolder = (message: {message: string}) => (
        <div className="user-joined-message-container">
            <div className="small-icon">
                <span>
                    !
                </span>
            </div>
            <div className="user-joined">
                    <span>{message.message}</span>
                </div>
        </div>
    );

    return (
        <div className="lobby-container">
            {!subscription && <div className="lobby-wrapper">
                <Form
                    name="basic"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    onFinishFailed={onFinishFailed}
                    autoComplete="off"

                    className="form-container"
                >
                    <div className="form-item">
                        <div className="form-item-label">
                            <span>
                                Username
                            </span>
                        </div>
                        <div className="form-item-field">
                            <Form.Item<FieldType>
                                label={null}
                                name="username"
                                rules={[{ required: true, message: 'Please enter your username!' }]}
                            >
                                <Input />
                            </Form.Item>
                        </div>
                    </div>

                    <div className="form-item">
                        <div className="form-item-label">
                            <span>
                                Chat Room Name
                            </span>
                        </div>
                        <div className="form-item-field">
                            <Form.Item<FieldType>
                                label={null}
                                name="chatroom"
                                rules={[{ required: true, message: 'Please enter your chat room name!' }]}
                            >
                                <Input />
                            </Form.Item>
                        </div>
                    </div>
                    
                    <div className="form-item">
                        <div className="form-item-field">
                            <Form.Item label={null}>
                                <Button type="primary" htmlType="submit" className="submit-button" disabled={!isConnected}>
                                    Connect
                                </Button>
                            </Form.Item>
                        </div>
                    </div>                    
                </Form>
            </div>}
            {subscription && 
                <div className="chat-box-wrapper">
                    <div className="chat-box">
                        {messages.map((message, _) => message.messageType == "JOINED" ? <NewUserJoinedMessageHolder message={message.content} /> : <ChatMessageHolder sender={message.sender} message={message.content} />)}
                    </div>
                    <div className="user-message-box">
                        <Form 
                        form={userMessageForm}
                        onFinish={onSendMessage}
                        className="user-message-box-form">
                            <div className="send-message-box">
                                <Form.Item
                                    label={null}
                                    name="userMessage"
                                    rules={[{ required: true, message: 'Please enter your chat room name!' }]}
                                >
                                    <Input />
                                </Form.Item>
                            </div>
                            <div className="send-message">
                                <Form.Item>
                                    <Button type="primary" htmlType="submit" className="send-message-button">
                                        <SendOutlined color="black"/>
                                    </Button>
                                </Form.Item>
                            </div>
                        </Form>
                    </div>
                </div>
            }
        </div>
    );
}

export default Lobby;