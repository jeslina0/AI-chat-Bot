import React, { useState, useRef, useEffect } from "react";
import styles from "./Controls.module.css";

export function Controls({ onSend, isDisabled }) {
  const [input, setInput] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!isDisabled) textareaRef.current?.focus();
  }, [isDisabled]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input.trim());
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={styles.Controls}>
      <div className={styles.TextAreaContainer}>
        <textarea
          ref={textareaRef}
          className={styles.TextArea}
          placeholder="Type your message..."
          disabled={isDisabled}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
      <button
        className={styles.Button}
        disabled={isDisabled}
        onClick={handleSend}
        >
        ➤
      </button>
    </div>
  );
}