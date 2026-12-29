import './App.css';
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import { MyContext } from "./MyContext.jsx";
import { useState, useCallback } from 'react';
import { v1 as uuidv1 } from "uuid";

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [shouldAnimateReply, setShouldAnimateReply] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => (typeof window !== "undefined" ? window.innerWidth > 768 : true)
  );

  const createNewChat = useCallback(() => {
    setNewChat(true);
    setPrompt("");
    setReply(null);
    setError(null);
    setPendingPrompt("");
    setShouldAnimateReply(false);
    setCurrThreadId(uuidv1());
    setPrevChats([]);
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  }, []);

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads,
    loading, setLoading,
    error, setError,
    pendingPrompt, setPendingPrompt,
    shouldAnimateReply, setShouldAnimateReply,
    sidebarOpen, setSidebarOpen,
    createNewChat
  };

  return (
    <div className="app">
      <MyContext.Provider value={providerValues}>
        {sidebarOpen && (
          <div
            className="sidebarBackdrop"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <Sidebar />
        <ChatWindow />
      </MyContext.Provider>
    </div>
  );
}

export default App;
