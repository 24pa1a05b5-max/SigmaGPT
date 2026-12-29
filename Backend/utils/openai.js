import "dotenv/config";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";

const getAIResponse = async (messages) => {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("GROQ_API_KEY is not set in Backend/.env");
    }

    const model = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;
    const formattedMessages = Array.isArray(messages)
        ? messages.map(({ role, content }) => ({ role, content }))
        : [{ role: "user", content: String(messages) }];

    const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model,
            messages: [
                {
                    role: "system",
                    content: "You are SigmaGPT, a helpful, clear, and concise AI assistant. Format responses cleanly with Markdown when useful."
                },
                ...formattedMessages
            ]
        })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data?.error?.message || `Groq API error (${response.status})`);
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) {
        throw new Error("Groq API returned an empty reply");
    }

    return reply;
};

export default getAIResponse;
