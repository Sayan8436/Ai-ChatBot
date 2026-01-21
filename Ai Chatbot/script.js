
import { apiKey } from './config.js';


const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-button');
const clearBtn=document.getElementById('clear-button');

clearBtn.onclick=()=>{
    localStorage.removeItem("chatHistory");
    chatBox.innerHTML="";
};
   

function addMessage(message, className) {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("message", className);
    msgDiv.textContent = message;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}


function showTyping() {
    const typingDiv = document.createElement("div");
    typingDiv.classList.add("message", "bot-message");
    typingDiv.textContent = "Bot is typing...";
    chatBox.appendChild(typingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return typingDiv;
}



async function getBotReply(userMessage) {
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: userMessage }]
                    }
                ]
            })
        });

        if (!response.ok) {
            const err = await response.text();
            console.error("HTTP Error:", response.status, err);
            return `Server error (${response.status}).`;
        }

        const data = await response.json();
        console.log("Gemini response:", data);

       
        return (
            data?.candidates?.[0]?.content?.parts?.[0]?.text
            || "No reply generated."
        );

    } catch (error) {
        console.error("Network error:", error);
        return "Network error occurred.";
    }
}



sendBtn.onclick = async () => {
    const message = userInput.value.trim();
    if (message === "") return;

    addMessage(message, "user-message");
    userInput.value = "";

    const typingDiv = showTyping();

    const botReply = await getBotReply(message);
    typingDiv.remove();

    addMessage(botReply, "bot-message");

   
    localStorage.setItem("chatHistory", chatBox.innerHTML);
};


userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendBtn.click();
    }
});

window.onload = () => {
    const savedChat = localStorage.getItem("chatHistory");
    if (savedChat) {
        chatBox.innerHTML = savedChat;
        chatBox.scrollTop = chatBox.scrollHeight;
    }
};
