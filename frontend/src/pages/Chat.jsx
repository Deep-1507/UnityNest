import { useEffect, useState, useRef } from "react";
import { Button } from "../components/Button";
import { Inputbox } from "../components/Inputbox";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { InnerAppbar } from "../components/InnerAppbar";
import { Sidebar } from "../components/Sidebar";
import { Footer } from "../components/Footer";
import { jwtDecode } from "jwt-decode";
import { useSnackbar } from "notistack";
import { io } from "socket.io-client";

function getUserIdFromToken() {
  const token = localStorage.getItem("token");
  if (token) {
    const decodedToken = jwtDecode(token);
    return decodedToken.id || decodedToken.userId;
  }
  return null;
}

export function Chat() {
  const [searchParams] = useSearchParams();
  const receiverId = searchParams.get("receiverId");
  const name = searchParams.get("name");
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [socket, setSocket] = useState(null);
  const messageEndRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();
  const senderId = getUserIdFromToken();
  const token = localStorage.getItem("token");

  // Initialize WebSocket connection and listen for new messages
  useEffect(() => {
    const newSocket = io("http://localhost:3000");
    setSocket(newSocket);
  
    newSocket.emit("register", senderId);
  
    newSocket.on("newMessage", (message) => {
      if (
        (message.senderId === senderId && message.receiverId === receiverId) ||
        (message.senderId === receiverId && message.receiverId === senderId)
      ) {
        setMessages((prev) => [...prev, message]);
      }
    });
  
    return () => {
      newSocket.disconnect();
    };
  }, [senderId, receiverId]);
  

  // Fetch chat history
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/v1/messages/show-messages?senderId=${senderId}&receiverId=${receiverId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setMessages(response.data);
      } catch (error) {
        if(response.status===404){
          enqueueSnackbar("No messages found", { variant: "error" });
        }
        enqueueSnackbar("Error fetching messages", { variant: "error" });
      }
    };

    fetchMessages();
  }, [senderId, receiverId, enqueueSnackbar]);

  // Scroll to the latest message
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle sending a message
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    const messageData = {
      senderId: senderId,
      receiverId: receiverId,
      message: newMessage,
    };

    try {
      // Send message to server
      await axios.post(
        "http://localhost:3000/api/v1/messages/send-message",
        messageData, // messageData is the body of the request
        {
          headers: {
            Authorization: `Bearer ${token}`, // Correctly pass token in headers
          },
        }
      );

      // Emit message through WebSocket
      socket.emit("sendMessage", messageData);

      // Optimistic UI update for immediate user feedback
      setMessages((prev) => [...prev, { ...messageData, timestamp: new Date() }]);
      setNewMessage(""); // Clear message input
    } catch (error) {
      enqueueSnackbar("Error sending message", { variant: "error" });
    }
  };

  return (
    <div>
      <InnerAppbar />

      <div className="flex w-screen">
        <div className="w-1/5">
          <Sidebar />
        </div>
        <div className="w-4/5 justify-between h-192 p-4">
          <div className="text-center font-bold text-xl mb-4">
          <span className="w-12 h-12 rounded-full bg-gray-900 text-white hover:animate-spin">
          {name ? name[0] : ''}
        </span> {name}
          </div>
          <div className="flex flex-col h-full bg-gray-100 rounded-lg shadow p-4 w-full">
            <div className="flex-grow overflow-y-auto mb-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-2 flex ${
                    msg.senderId === senderId ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2 rounded-lg max-w-xs text-white ${
                      msg.senderId === senderId
                        ? "bg-blue-500"
                        : "bg-gray-500"
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              ))}
              <div ref={messageEndRef} />
            </div>
            <div className="flex items-center w-xs">
              <input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-grow mr-2 w-xs p-4 shadow-[0_4px_6px_#45EB49] rounded-lg"
              />
              <button
                className="bg-black text-white px-10 py-4 rounded-lg"
                onClick={handleSendMessage}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
