
const emojiBtn = document.getElementById("emoji-btn");
const emojiPicker = document.getElementById("emoji-picker");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const micBtn = document.getElementById("mic-btn");


const emojis = ["😊","😂","😍","😎","🤖","❤️","💖","🎓","📚","💰","👍"];
emojis.forEach(emoji => {
  const span = document.createElement("span");
  span.textContent = emoji;
  span.addEventListener("click", () => {
    userInput.value += emoji;
    emojiPicker.classList.add("hidden");
    userInput.focus();
  });
  emojiPicker.appendChild(span);
});


emojiBtn.addEventListener("click", () => {
  emojiPicker.classList.toggle("hidden");
});


async function sendMessage(message = null) {
  const msg = message || userInput.value.trim();
  if (!msg) return;

  chatBox.innerHTML += `<div class="user-message">${msg}</div>`;
  if (!message) userInput.value = "";

  chatBox.scrollTop = chatBox.scrollHeight;

  // Typing indicator
  const typing = document.createElement("div");
  typing.className = "bot-message typing";
  typing.textContent = "Typing...";
  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const response = await fetch("/get", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ msg: msg })
    });

    const data = await response.json();
    typing.remove();
    chatBox.innerHTML += `<div class="bot-message">${data.response}</div>`;
    chatBox.scrollTop = chatBox.scrollHeight;

  } catch (error) {
    typing.remove();
    chatBox.innerHTML += `<div class="bot-message">Oops! Something went wrong 😢</div>`;
  }
}


function sendQuick(msg) {
  sendMessage(msg);
}


function checkEnter(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
}


if ('webkitSpeechRecognition' in window) {
  const recognition = new webkitSpeechRecognition();
  recognition.continuous = false;
  recognition.lang = "en-US";
  recognition.interimResults = false;

  recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript;
    userInput.value = transcript;
    sendMessage();
  }

  recognition.onerror = function() {
    alert("Sorry, couldn't hear you. Try again!");
  }

  micBtn.addEventListener("click", () => recognition.start());
} else {
  micBtn.disabled = true;
  console.log("Speech recognition not supported in this browser.");
}
