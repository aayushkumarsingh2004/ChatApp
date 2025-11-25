import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io.connect("http://localhost:3001");

function App() {
  const [username, setUsername] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState("");
  const [messageList, setMessageList] = useState([]);

  // Automatically join the "Global" room
  const joinChat = () => {
    if (username !== "") {
      socket.emit("join_room", "Global"); // Hardcoded room name
      setShowChat(true);
    }
  };

  const sendMessage = async () => {
    if (message !== "") {
      const messageData = {
        room: "Global", // Send to the global room
        author: username,
        message: message,
        time: new Date(Date.now()).getHours() + ":" + new Date(Date.now()).getMinutes(),
      };

      await socket.emit("send_message", messageData);
      setMessageList((list) => [...list, messageData]);
      setMessage("");
    }
  };

  useEffect(() => {
    const receiveMessage = (data) => {
      setMessageList((list) => [...list, data]);
    };
    socket.on("receive_message", receiveMessage);
    
    // Cleanup listener
    return () => socket.off("receive_message", receiveMessage);
  }, [socket]);

  return (
    <div className="App">
      {!showChat ? (
        <div className="joinChatContainer">
          <h3>Join Global Chat</h3>
          <input
            type="text"
            placeholder="Enter your name..."
            onChange={(event) => setUsername(event.target.value)}
            onKeyPress={(event) => { event.key === "Enter" && joinChat() }}
          />
          <button onClick={joinChat}>Join Chat</button>
        </div>
      ) : (
        <div className="chat-window">
          <div className="chat-header">
            <p>Live Chat 🟢</p>
          </div>
          <div className="chat-body">
            {messageList.map((msg, index) => {
              return (
                <div
                  className="message"
                  id={username === msg.author ? "you" : "other"}
                  key={index}
                >
                  <div>
                    <div className="message-content">
                      <p>{msg.message}</p>
                    </div>
                    <div className="message-meta">
                      <p>{msg.time}</p>
                      <p style={{fontWeight: "bold"}}>{msg.author}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="chat-footer">
            <input
              type="text"
              value={message}
              placeholder="Type a message..."
              onChange={(event) => setMessage(event.target.value)}
              onKeyPress={(event) => { event.key === "Enter" && sendMessage() }}
            />
            <button onClick={sendMessage}>&#9658;</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;