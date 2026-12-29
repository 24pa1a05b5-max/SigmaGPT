import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import blackLogo from "./assets/blacklogo.png";
import { API_BASE_URL } from "./config.js";

function Sidebar() {
    const {
        allThreads,
        setAllThreads,
        currThreadId,
        setNewChat,
        setReply,
        setCurrThreadId,
        setPrevChats,
        setError,
        setPendingPrompt,
        setShouldAnimateReply,
        sidebarOpen,
        setSidebarOpen,
        createNewChat
    } = useContext(MyContext);

    useEffect(() => {
        const getAllThreads = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/thread`);
                if (!response.ok) {
                    throw new Error("Failed to fetch threads");
                }
                const res = await response.json();
                const filteredData = res.map((thread) => ({
                    threadId: thread.threadId,
                    title: thread.title
                }));
                setAllThreads(filteredData);
            } catch (err) {
                console.error(err);
            }
        };

        getAllThreads();
    }, [currThreadId, setAllThreads]);

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);
        setError(null);
        setPendingPrompt("");
        setShouldAnimateReply(false);

        if (typeof window !== "undefined" && window.innerWidth <= 768) {
            setSidebarOpen(false);
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/thread/${newThreadId}`);
            if (!response.ok) {
                throw new Error("Failed to load conversation");
            }
            const res = await response.json();
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
        } catch (err) {
            console.error(err);
            setError("Could not load that conversation. Please try again.");
        }
    };

    const deleteThread = async (threadId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/thread/${threadId}`, {
                method: "DELETE"
            });
            if (!response.ok) {
                throw new Error("Failed to delete thread");
            }
            await response.json();

            setAllThreads((prev) => prev.filter((thread) => thread.threadId !== threadId));

            if (threadId === currThreadId) {
                createNewChat();
            }
        } catch (err) {
            console.error(err);
            setError("Could not delete that conversation.");
        }
    };

    return (
        <aside className={`sidebar ${sidebarOpen ? "open" : "collapsed"}`} aria-label="Chat history">
            <div className="sidebarHeader">
                <button
                    type="button"
                    className="brandBtn"
                    onClick={createNewChat}
                    title="Start a new chat"
                >
                    <img src={blackLogo} alt="SigmaGPT logo" className="logo" />
                    <span className="brandName">SigmaGPT</span>
                </button>
                <button
                    type="button"
                    className="iconBtn"
                    onClick={() => setSidebarOpen(false)}
                    title="Close sidebar"
                    aria-label="Close sidebar"
                >
                    <i className="fa-solid fa-xmark" />
                </button>
            </div>

            <button type="button" className="newChatBtn" onClick={createNewChat}>
                <span className="newChatLeft">
                    <i className="fa-solid fa-plus" />
                    <span>New chat</span>
                </span>
                <i className="fa-regular fa-pen-to-square newChatHint" />
            </button>

            <div className="historySection">
                <div className="historyLabel">Recent chats</div>
                <ul className="history">
                    {allThreads.length === 0 ? (
                        <li className="emptyHistory">
                            No conversations yet. Start by asking something.
                        </li>
                    ) : (
                        allThreads.map((thread) => (
                            <li
                                key={thread.threadId}
                                onClick={() => changeThread(thread.threadId)}
                                className={thread.threadId === currThreadId ? "historyItem highlighted" : "historyItem"}
                                title={thread.title}
                            >
                                <span className="threadTitle">{thread.title}</span>
                                <button
                                    type="button"
                                    className="deleteBtn"
                                    aria-label={`Delete ${thread.title}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteThread(thread.threadId);
                                    }}
                                >
                                    <i className="fa-regular fa-trash-can" />
                                </button>
                            </li>
                        ))
                    )}
                </ul>
            </div>

            <div className="sign">
                <span className="signDot" aria-hidden="true" />
                <p>24PA1A05B5</p>
            </div>
        </aside>
    );
}

export default Sidebar;
