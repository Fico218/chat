import React, { useEffect, useState, useRef } from "react";

const Chat = ({ socket, username, room }) => {
    const [currentMessage, setCurrentMessage] = useState("");
    const [messageList, setMessageList] = useState([]);
    const messagesEndRef = useRef(null);

    const sendMessage = async () => {
        if (username && currentMessage) {
            const info = {
                message: currentMessage,
                room,
                author: username,
                time: new Date(Date.now()).getHours() +
                    ":" +
                    new Date(Date.now()).getMinutes(),
            };

            await socket.emit("send_message", info);
            setMessageList((list) => [...list, info]);
            setCurrentMessage("");
        }
    };

    useEffect(() => {
        const handleReceive = (data) => {
            setMessageList((list) => [...list, data]);
        };
        socket.on("receive_message", handleReceive);
        return () => socket.off("receive_message", handleReceive);
    }, [socket]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messageList]);

    return (
        <div className="chat">
            <section className="chat-header">
                Chat en vivo — Sala: {room}
            </section>
            <section className="chat-messages">
                {messageList.map((msg, i) => (
                    <div
                        key={i}
                        className={`message ${msg.author === username ? "own" : ""}`}
                    >
                        <div>
                            <span className="msg-author">{msg.author}</span>
                            <span className="msg-time">{msg.time}</span>
                        </div>
                        <p>{msg.message}</p>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </section>
            <section className="chat-footer">
                <input
                    type="text"
                    placeholder="Mensaje..."
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button onClick={sendMessage}>Enviar &#9658;</button>
            </section>
        </div>
    );
};

export default Chat;
