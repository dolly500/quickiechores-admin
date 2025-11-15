import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import baseUrl from "../../../server.js";

const socket = io(baseUrl, {
  transports: ["websocket"],
});

export default function AdminChats() {
  const [providers, setProviders] = useState([]);
  const [activeProvider, setActiveProvider] = useState(null);
  const [messages, setMessages] = useState({});
  const [text, setText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [onlineProviders, setOnlineProviders] = useState(new Set());
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Detect mobile resizing
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

const loadChatHistory = async (providerId) => {
  try {
    const res = await axios.get(`${baseUrl}/api/chat/system/${providerId}`);
    setMessages((prev) => ({
      ...prev,
      [providerId]: res.data.messages.map((m) => ({
        ...m,
        isOwn: m.senderId === "system",
      })),
    }));
  } catch (err) {
    console.error("Error fetching chat history:", err);
  }
};

  useEffect(() => {
    if (activeProvider?.id) {
      loadChatHistory(activeProvider.id);
    }
  }, [activeProvider]);

  useEffect(() => {
    socket.emit("register", { userId: "system" });

  socket.on("receive_message", ({ senderId, receiverId, text, timestamp }) => {
    console.log("Message received:", { senderId, receiverId, text });
    
    setMessages((prev) => ({
      ...prev,
      [senderId]: [
        ...(prev[senderId] || []),
        {
          sender: senderId,
          senderId: senderId,
          receiverId: "system",
          text,
          timestamp: timestamp || new Date().toISOString(),
          isOwn: false,
        },
      ],
    }));
  });

    socket.on("user_online", ({ userId }) => {
      setOnlineProviders((prev) => new Set([...prev, userId]));
    });

    socket.on("user_offline", ({ userId }) => {
      setOnlineProviders((prev) => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    });

    axios.get(`${baseUrl}/api/auth/providers`).then((res) => {
      setProviders(res.data.providers || []);
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_online");
      socket.off("user_offline");
    };
  }, []);

const sendMessage = () => {
  if (!text.trim() || !activeProvider) return;

  const messageData = {
    senderId: "system",
    receiverId: activeProvider.id, // Changed from activeProvider.id
    text: text.trim(),
    timestamp: new Date().toISOString(),
  };

  socket.emit("send_message", messageData);

  // Add to local state immediately
  setMessages((prev) => ({
    ...prev,
    [activeProvider.id]: [
      ...(prev[activeProvider.id] || []),
      {
        sender: "system",
        senderId: "system",
        text: text.trim(),
        timestamp: new Date().toISOString(),
        isOwn: true,
      },
    ],
  }));
  setText("");
};

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTimestamp = (timestamp) =>
    new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const getLastMessage = (providerId) => {
    const providerMessages = messages[providerId] || [];
    return providerMessages[providerMessages.length - 1];
  };

  const filteredProviders = providers.filter((provider) =>
    (provider.name || provider.email || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const hasUnreadMessages = (providerId) => {
    const providerMessages = messages[providerId] || [];
    return providerMessages.some((msg) => !msg.isOwn && !msg.read);
  };

  const renderSidebar = () => (
   <div
  style={{
    width: isMobile ? "100vw" : "400px", 
    backgroundColor: "#fff",
    borderRight: isMobile ? "none" : "1px solid #dee2e6",
    display: "flex",
    flexDirection: "column",
    boxShadow: isMobile ? "none" : "2px 0 4px rgba(0,0,0,0.1)",
  }}
>

      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid #dee2e6",
          backgroundColor: "#007bff",
          color: "white",
        }}
      >
        <h2 style={{ margin: "0 0 10px 0", fontSize: "20px", fontWeight: "600" }}>
          Admin Chat
        </h2>
        <p style={{ margin: 0, fontSize: "14px", opacity: 0.9 }}>
          {providers.length} Chores Helper
        </p>
      </div>

      <div style={{ padding: "15px" }}>
        <input
          type="text"
          placeholder="Search Chores Helper..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 15px",
            border: "1px solid #dee2e6",
            borderRadius: "25px",
            fontSize: "14px",
            outline: "none",
          }}
        />
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0 10px",
        }}
        className="scrollbar"
      >
        {filteredProviders.length === 0 ? (
          <div
            style={{
              padding: "20px",
              textAlign: "center",
              color: "#6c757d",
            }}
          >
            {searchTerm ? "No Chores Helper found" : "No Chores Helper available"}
          </div>
        ) : (
          filteredProviders.map((provider) => {
            const lastMessage = getLastMessage(provider.id);
            const isOnline = onlineProviders.has(provider.id);
            const unread = hasUnreadMessages(provider.id);

            return (
              <div
                key={provider.id}
                onClick={() => setActiveProvider(provider)}
                style={{
                  padding: "15px",
                  margin: "5px 0",
                  cursor: "pointer",
                  borderRadius: "12px",
                  backgroundColor:
                    activeProvider?.id === provider.id
                      ? "#007bff"
                      : "transparent",
                  color:
                    activeProvider?.id === provider.id ? "white" : "#212529",
                  border: unread ? "2px solid #007bff" : "2px solid transparent",
                  transition: "0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: "#007bff",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: "12px",
                      position: "relative",
                    }}
                  >
                    {(provider.name || provider.email || "P")[0].toUpperCase()}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "-2px",
                        right: "-2px",
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        backgroundColor: isOnline ? "#28a745" : "#dc3545",
                        border: "2px solid white",
                      }}
                    />
                  </div>
                  <div>
                    <div style={{ fontWeight: unread ? "600" : "500" }}>
                      {provider.name || provider.email}
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        opacity: 0.7,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {provider.businessName || "No business name"}
                    </div>
                  </div>
                </div>
                {lastMessage && (
                  <div
                    style={{
                      fontSize: "12px",
                      opacity: 0.8,
                      marginTop: "5px",
                      paddingLeft: "52px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {lastMessage.sender === "system" ? "You: " : ""}
                    {lastMessage.text}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderChatWindow = () =>
    activeProvider && (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "15px",
            borderBottom: "1px solid #dee2e6",
            display: "flex",
            alignItems: "center",
            backgroundColor: "#f8f9fa",
          }}
        >
          {isMobile && (
            <button
              onClick={() => setActiveProvider(null)}
              style={{
                background: "none",
                border: "none",
                fontSize: "18px",
                marginRight: "10px",
                cursor: "pointer",
              }}
            >
              ←
            </button>
          )}
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>
            {activeProvider.name || activeProvider.email}
          </h3>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px",
            backgroundColor: "#f8f9fa",
          }}
          className="scrollbar"
        >
          {(messages[activeProvider.id] || []).map((message, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: message.isOwn ? "flex-end" : "flex-start",
                marginBottom: "15px",
              }}
            >
              <div
                style={{
                  maxWidth: "70%",
                  backgroundColor: message.isOwn ? "#007bff" : "#fff",
                  color: message.isOwn ? "white" : "#212529",
                  padding: "10px 15px",
                  borderRadius: "20px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                }}
              >
                {message.text}
                <div
                  style={{
                    fontSize: "11px",
                    opacity: 0.6,
                    marginTop: "5px",
                    textAlign: "right",
                  }}
                >
                  {formatTimestamp(message.timestamp)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div
          style={{
            padding: "10px",
            borderTop: "1px solid #dee2e6",
            backgroundColor: "#fff",
            display: "flex",
            gap: "10px",
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            style={{
              flex: 1,
              padding: "10px 15px",
              borderRadius: "25px",
              border: "1px solid #dee2e6",
              outline: "none",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!text.trim()}
            style={{
              padding: "10px 20px",
              backgroundColor: text.trim() ? "#007bff" : "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "25px",
              cursor: text.trim() ? "pointer" : "not-allowed",
            }}
          >
            Send
          </button>
        </div>
      </div>
    );

  return (
    <div
  style={{
    display: "flex",
    height: "90vh",
    flexDirection: isMobile ? "column" : "row",
    width: "100vw",
    overflowX: "hidden",
  }}
>

      {isMobile ? (
        activeProvider ? (
          renderChatWindow()
        ) : (
          renderSidebar()
        )
      ) : (
        <>
          {renderSidebar()}
          {renderChatWindow() || (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#6c757d",
                flexDirection: "column",
              }}
            >
              <div style={{ fontSize: "64px", opacity: 0.3 }}>💬</div>
              <h3>Welcome to Admin Chat</h3>
              <p>Select a provider to start chatting</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
