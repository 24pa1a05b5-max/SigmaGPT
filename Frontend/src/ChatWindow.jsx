import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useRef, useEffect } from "react";
import { API_BASE_URL } from "./config.js";

function ChatWindow() {
    const {
        prompt,
        setPrompt,
        setReply,
        currThreadId,
        setPrevChats,
        setNewChat,
        setAllThreads,
        loading,
        setLoading,
        error,
        setError,
        setPendingPrompt,
        setShouldAnimateReply,
        sidebarOpen,
        setSidebarOpen,
        createNewChat
    } = useContext(MyContext);

    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const textareaRef = useRef(null);

    // Close profile dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    // Auto-resize textarea height
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    }, [prompt]);

    const refreshThreads = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/thread`);
            if (!response.ok) return;
            const res = await response.json();
            setAllThreads(res.map((thread) => ({ threadId: thread.threadId, title: thread.title })));
        } catch (err) {
            console.error(err);
        }
    };

    const sendMessage = async (overrideText) => {
        const messageText = (typeof overrideText === "string" ? overrideText : prompt).trim();
        if (!messageText || loading) return;

        setError(null);
        setPrompt("");
        setNewChat(false);
        setPendingPrompt(messageText);
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: messageText,
                    threadId: currThreadId
                })
            });

            const res = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(res.error || `Server error (${response.status})`);
            }

            setShouldAnimateReply(true);
            setReply(res.reply);
            setPrevChats((prev) => [
                ...prev,
                { role: "user", content: messageText },
                { role: "assistant", content: res.reply }
            ]);
            setPendingPrompt("");
            refreshThreads();
        } catch (err) {
            console.error(err);
            setPendingPrompt("");
            setError(
                err.message?.includes("Failed to fetch")
                    ? "Cannot reach the backend server. Make sure the API is running."
                    : err.message || "Something went wrong. Please try again."
            );
            setPrompt(messageText);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const canSend = prompt.trim().length > 0 && !loading;

    return (
        <main className="chatWindow">
            <header className="navbar">
                <div className="navLeft">
                    {!sidebarOpen && (
                        <>
                            <button
                                type="button"
                                className="navIconBtn"
                                onClick={() => setSidebarOpen(true)}
                                title="Open sidebar"
                                aria-label="Open sidebar"
                            >
                                <i className="fa-solid fa-bars" />
                            </button>
                            <button
                                type="button"
                                className="navIconBtn"
                                onClick={createNewChat}
                                title="New chat"
                                aria-label="New chat"
                            >
                                <i className="fa-regular fa-pen-to-square" />
                            </button>
                        </>
                    )}
                    <div className="navBrand">
                        <span className="navTitle">SigmaGPT</span>
                        <span className="modelBadge">GPT-OSS 120B</span>
                    </div>
                </div>

                <div className="userMenu" ref={dropdownRef}>
                    <button
                        type="button"
                        className="userIcon"
                        onClick={() => setIsOpen((prev) => !prev)}
                        aria-label="Open user menu"
                        aria-expanded={isOpen}
                    >
                        <i className="fa-solid fa-user" />
                    </button>

                    {isOpen && (
                        <div className="dropDown" role="menu">
                            <div className="dropDownHeader">
                                <span className="dropDownTitle">SigmaGPT</span>
                                <span className="dropDownSub">ID: 24PA1A05B5</span>
                            </div>
                            <button
                                type="button"
                                className="dropDownItem"
                                role="menuitem"
                                onClick={() => {
                                    setIsOpen(false);
                                    createNewChat();
                                }}
                            >
                                <i className="fa-solid fa-plus" /> New chat
                            </button>
                            <div className="dropDownItem staticItem">
                                <i className="fa-solid fa-microchip" /> Model: openai/gpt-oss-120b
                            </div>
                        </div>
                    )}
                </div>
            </header>

            <Chat onSelectPrompt={sendMessage} />

            <div className="chatInputWrapper">
                {error && (
                    <div className="errorBanner" role="alert">
                        <div className="errorContent">
                            <i className="fa-solid fa-circle-exclamation" />
                            <span>{error}</span>
                        </div>
                        <button
                            type="button"
                            className="errorClose"
                            onClick={() => setError(null)}
                            aria-label="Dismiss error"
                        >
                            <i className="fa-solid fa-xmark" />
                        </button>
                    </div>
                )}

                <div className="inputBox">
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        placeholder="Message SigmaGPT..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={loading}
                    />
                    <button
                        type="button"
                        id="submit"
                        className={canSend ? "sendBtn active" : "sendBtn"}
                        onClick={() => sendMessage()}
                        disabled={!canSend}
                        aria-label="Send message"
                        title="Send message"
                    >
                        <i className="fa-solid fa-arrow-up" />
                    </button>
                </div>

                <p className="info">
                    SigmaGPT can make mistakes. Verify important information.
                </p>
            </div>
        </main>
    );
}

export default ChatWindow;
