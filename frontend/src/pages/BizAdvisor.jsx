import { useState } from "react";
import axios from "axios";

export default function BizAdvisor() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hello! I'm BizAdvisor AI 👋\nHow can I help you today?" }
  ]);

  const [input, setInput] = useState("");
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();

    // Add user message
    setMessages((prev) => [...prev, { from: "user", text: userMessage }]);
    setInput("");

    try {
      const res = await axios.post(
        `http://localhost:8081/api/advisor/${userId}`,
        { question: userMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages((prev) => [
        ...prev,
        { from: "bot", text: res.data.answer }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "Sorry, something went wrong while processing your question."
        }
      ]);
    }
  };

  return (
    <div className="h-screen bg-[#050816] text-gray-100 flex flex-col">

      {/* Header */}
      <div className="
        p-5 text-xl font-extrabold 
        bg-gradient-to-r from-indigo-600 to-purple-600 
        shadow-lg text-white tracking-wide
      ">
        BizAdvisor AI
      </div>

      {/* Chat Area */}
      <div className="
        flex-1 overflow-y-auto p-6 space-y-4 
        bg-[#050816] backdrop-blur-xl
      ">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`
              max-w-[75%] p-4 rounded-2xl whitespace-pre-line
              shadow-xl backdrop-blur-xl transition-all 
              ${
                msg.from === "user"
                  ? "ml-auto bg-indigo-600/80 text-white border border-indigo-400/30"
                  : "mr-auto bg-white/10 border border-white/10 text-gray-200"
              }
            `}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Input Bar */}
      <div className="
        p-4 bg-[#0b1020] border-t border-white/10 
        flex items-center gap-3 backdrop-blur-xl
      ">
        <input
          type="text"
          placeholder="Ask something like: How much did I spend last month?"
          className="
            flex-1 bg-white/10 border border-white/10 
            px-4 py-2.5 rounded-xl text-gray-200 
            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 
            outline-none placeholder-gray-400
          "
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button
          onClick={sendMessage}
          className="
            px-6 py-2.5 rounded-xl font-semibold 
            bg-indigo-600 hover:bg-indigo-700 
            shadow-lg shadow-indigo-600/30 
            transition-all
          "
        >
          Send
        </button>
      </div>
    </div>
  );
}
