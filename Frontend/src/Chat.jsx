import "./Chat.css";
import { useContext, useState, useEffect, useRef } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import { ScaleLoader } from "react-spinners";
import blackLogo from "./assets/blacklogo.png";
import "highlight.js/styles/github-dark.css";

const STARTER_PROMPTS = [
    {
        icon: "fa-solid fa-code",
        title: "Explain a concept",
        prompt: "Explain how REST APIs work with a simple real-world example."
    },
    {
        icon: "fa-solid fa-wand-magic-sparkles",
        title: "Write code",
        prompt: "Write a clean JavaScript function to debounce an input event."
    },
    {
        icon: "fa-solid fa-briefcase",
        title: "Interview prep",
        prompt: "Ask me 3 common React interview questions with concise answers."
    },
    {
        icon: "fa-solid fa-bolt",
        title: "Brainstorm ideas",
        prompt: "Give me 4 impressive full-stack project ideas for a student resume."
    }
];

function Chat({ onSelectPrompt }) {
    const {
        newChat,
        prevChats,
        reply,
        loading,
        pendingPrompt,
        shouldAnimateReply,
        setShouldAnimateReply
    } = useContext(MyContext);

    const [latestReply, setLatestReply] = useState(null);
    const [copiedIdx, setCopiedIdx] = useState(null);
    const bottomRef = useRef(null);

    // Animate only newly received assistant replies at a snappy pace
    useEffect(() => {
        if (!shouldAnimateReply || !reply) {
            setLatestReply(null);
            return;
        }

        const words = reply.split(" ");
        const step = Math.max(1, Math.ceil(words.length / 80));
        let idx = 0;

        const interval = setInterval(() => {
            idx += step;
            if (idx >= words.length) {
                setLatestReply(reply);
                setShouldAnimateReply(false);
                clearInterval(interval);
            } else {
                setLatestReply(words.slice(0, idx).join(" "));
            }
        }, 20);

        return () => clearInterval(interval);
    }, [reply, shouldAnimateReply, setShouldAnimateReply]);

    // Auto-scroll to newest message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [prevChats, latestReply, pendingPrompt, loading]);

    const handleCopy = async (text, idx) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedIdx(idx);
            setTimeout(() => setCopiedIdx(null), 1500);
        } catch (err) {
            console.error(err);
        }
    };

    const showWelcome = newChat && prevChats.length === 0 && !pendingPrompt && !loading;

    if (showWelcome) {
        return (
            <section className="chatScroll welcomeContainer">
                <div className="welcomeInner">
                    <img src={blackLogo} alt="SigmaGPT" className="welcomeLogo" />
                    <h1 className="welcomeTitle">What can I help with?</h1>
                    <p className="welcomeSubtitle">
                        Ask a question, debug code, or pick a prompt below to start.
                    </p>

                    <div className="starterGrid">
                        {STARTER_PROMPTS.map((item) => (
                            <button
                                key={item.title}
                                type="button"
                                className="starterCard"
                                onClick={() => onSelectPrompt?.(item.prompt)}
                            >
                                <span className="starterIcon">
                                    <i className={item.icon} />
                                </span>
                                <span className="starterTitle">{item.title}</span>
                                <span className="starterText">{item.prompt}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="chatScroll">
            <div className="chats">
                {prevChats.map((chat, idx) => {
                    const isLastAssistant =
                        idx === prevChats.length - 1 && chat.role === "assistant";
                    const contentToRender =
                        isLastAssistant && latestReply !== null ? latestReply : chat.content;

                    if (chat.role === "user") {
                        return (
                            <div className="userDiv" key={idx}>
                                <p className="userMessage">{chat.content}</p>
                            </div>
                        );
                    }

                    return (
                        <div className="gptDiv" key={idx}>
                            <div className="gptAvatar">
                                <img src={blackLogo} alt="SigmaGPT" />
                            </div>
                            <div className="gptContent">
                                <div className="markdownBody">
                                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                                        {contentToRender}
                                    </ReactMarkdown>
                                </div>
                                <button
                                    type="button"
                                    className="copyBtn"
                                    onClick={() => handleCopy(chat.content, idx)}
                                    title="Copy response"
                                >
                                    <i
                                        className={
                                            copiedIdx === idx
                                                ? "fa-solid fa-check"
                                                : "fa-regular fa-copy"
                                        }
                                    />
                                    <span>{copiedIdx === idx ? "Copied" : "Copy"}</span>
                                </button>
                            </div>
                        </div>
                    );
                })}

                {pendingPrompt && (
                    <div className="userDiv">
                        <p className="userMessage">{pendingPrompt}</p>
                    </div>
                )}

                {loading && (
                    <div className="gptDiv thinkingRow">
                        <div className="gptAvatar">
                            <img src={blackLogo} alt="SigmaGPT" />
                        </div>
                        <div className="thinkingContent">
                            <ScaleLoader color="#a8a8a8" height={14} width={3} radius={2} margin={2} />
                            <span>Thinking...</span>
                        </div>
                    </div>
                )}

                <div ref={bottomRef} />
            </div>
        </section>
    );
}

export default Chat;
