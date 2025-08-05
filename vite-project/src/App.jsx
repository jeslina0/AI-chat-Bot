import { useState, useEffect } from "react";
import { Assistant } from "./assistants/googleai"; // Default Assistant
import { Loader } from "./components/Loader/Loader";
import { Chat } from "./components/Chat/Chat";
import { Controls } from "./components/Controls/Controls";
import styles from "./App.module.css";
import { v4 as uuidv4 } from "uuid";

function App() {
  const [assistant, setAssistant] = useState(new Assistant());
  const [chats, setChats] = useState(() => {
    const id = uuidv4();
    return {
      [id]: { id, title: "New Chat", messages: [] }
    };
  });
  const [currentChatId, setCurrentChatId] = useState(Object.keys(chats)[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const currentChat = chats[currentChatId];

  const updateLastMessageContent = (content) => {
    setChats((prev) => {
      const updated = { ...prev };
      const chat = updated[currentChatId];
      const msgs = chat.messages.map((msg, i) =>
        i === chat.messages.length - 1 ? { ...msg, content: msg.content + content } : msg
      );
      updated[currentChatId] = { ...chat, messages: msgs };
      return updated;
    });
  };

  const addMessage = (message) => {
    setChats((prev) => {
      const updated = { ...prev };
      updated[currentChatId].messages.push(message);
      return updated;
    });
  };

  const createNewChat = () => {
    if (
      currentChat.messages.length === 0 ||
      (currentChat.messages.length === 1 && currentChat.messages[0].role === "assistant")
    ) return;

    const id = uuidv4();
    setChats((prev) => ({
      ...prev,
      [id]: { id, title: "New Chat", messages: [] }
    }));
    setCurrentChatId(id);
  };

  const switchChat = (id) => setCurrentChatId(id);

  const handleContentSend = async (content) => {
    addMessage({ role: "user", content });

    // Auto-generate chat title
    if (chats[currentChatId].title === "New Chat") {
      setChats((prev) => {
        const updated = { ...prev };
        updated[currentChatId].title = content.slice(0, 30) + "...";
        return updated;
      });
    }

    setIsLoading(true);
    try {
      const history = chats[currentChatId].messages;
      const result = await assistant.chatStream(content, history);
      let isFirst = true;

      for await (const chunk of result) {
        if (isFirst) {
          isFirst = false;
          addMessage({ role: "assistant", content: "" });
          setIsLoading(false);
          setIsStreaming(true);
        }
        updateLastMessageContent(chunk);
      }
    } catch (err) {
      addMessage({ role: "system", content: "Something went wrong. Please try again." });
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className={styles.App}>
      {isLoading && <Loader />}
      <header className={styles.Header}>
        <img className={styles.Logo} src="/chat-bot.png" />
        <h2 className={styles.Title}>AI Chatbot</h2>
        <button onClick={createNewChat} className={styles.NewChatBtn}>+ New Chat</button>
      </header>

      <aside className={styles.ChatSidebar}>
        {Object.values(chats).map((chat) => (
          <button
            key={chat.id}
            className={`${styles.ChatListItem} ${chat.id === currentChatId ? styles.Active : ""}`}
            onClick={() => switchChat(chat.id)}
          >
            {chat.title}
          </button>
        ))}
      </aside>

      <div className={styles.ChatContainer}>
        <Chat messages={currentChat.messages} />
      </div>
      <Controls
        isDisabled={isLoading || isStreaming}
        onSend={handleContentSend}
      />
    </div>
  );
}

export default App;
