// Global variables
let socket;
let currentUsername = '';
let isTyping = false;
let typingTimeout;

// Configuration for the external model API
const MODEL_API_URL = 'https://subcommissarial-unregimented-kip.ngrok-free.dev/'; // e.g., 'https://api.yourmodel.com/analyze'
// Removed: const MODEL_API_KEY = 'YOUR_API_KEY'; 

// Emoji data
const emojis = [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
    '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
    '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩',
    '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
    '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬',
    '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗',
    '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯',
    '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐',
    '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈',
    '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾',
    '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿',
    '😾', '👶', '🧒', '👦', '👧', '🧑', '👨', '👩', '🧓', '👴',
    '👵', '👱', '👨‍🦱', '👩‍🦱', '👨‍🦰', '👩‍🦰', '👨‍🦳', '👩‍🦳', '👨‍🦲', '👩‍🦲',
    '🤵', '👰', '🤰', '🤱', '👼', '🎅', '🤶', '🦸', '🦹', '🧙',
    '🧚', '🧛', '🧜', '🧝', '🧞', '🧟', '💆', '💇', '🚶', '🏃',
    '💃', '🕺', '👯', '🧖', '🧗', '🤺', '🏇', '⛷️', '🏂', '🏌️',
    '🏄', '🚣', '🏊', '⛹️', '🏋️', '🚴', '🚵', '🤸', '🤼', '🤽',
    '🤾', '🤹', '🧘', '🛀', '🛌', '👭', '👫', '👬', '💏', '💑',
    '👪', '🗣️', '👤', '👥', '🫂', '👋', '🤚', '🖐️', '✋', '🖖',
    '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆',
    '🖕', '👇', '☝️', '👍', '👎', '👊', '✊', '🤛', '🤜', '👏',
    '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾',
    '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🦷', '🦴', '👀',
    '👁️', '👅', '👄', '💋', '🩸', '❤️', '🧡', '💛', '💚', '💙',
    '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗',
    '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️',
    '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋',
    '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️',
    '🕉️', '✡️', '☸️', '☯️', '✝️', '☦️', '🛐', '⛎', '♈', '♉',
    '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓',
    '🆔', '⚛️', '🕉️', '✡️', '☸️', '☯️', '✝️', '☦️', '🛐', '⛎'
];

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize socket connection
    socket = io();
    
    // Set up event listeners
    setupEventListeners();
    
    // Populate emoji picker
    populateEmojiPicker();
    
    // Show username modal
    showUsernameModal();
}

function setupEventListeners() {
    // Username modal
    const usernameInput = document.getElementById('username-input');
    const joinChatBtn = document.getElementById('join-chat');
    const usernameModal = document.getElementById('username-modal');
    
    joinChatBtn.addEventListener('click', handleJoinChat);
    usernameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleJoinChat();
        }
    });
    
    // Message input
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    messageInput.addEventListener('input', handleTyping);
    sendBtn.addEventListener('click', sendMessage);
    
    // Action buttons
    document.getElementById('emoji-btn').addEventListener('click', toggleEmojiPicker);
    document.getElementById('image-btn').addEventListener('click', () => {
        document.getElementById('image-input').click();
    });
    document.getElementById('close-emoji').addEventListener('click', hideEmojiPicker);
    document.getElementById('image-input').addEventListener('change', handleImageUpload);
    
    // Socket events
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('message', handleNewMessage);
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('user-typing', handleUserTyping);
    
    // Close emoji picker when clicking outside
    document.addEventListener('click', function(e) {
        const emojiPicker = document.getElementById('emoji-picker');
        const emojiBtn = document.getElementById('emoji-btn');
        
        if (!emojiPicker.contains(e.target) && !emojiBtn.contains(e.target)) {
            hideEmojiPicker();
        }
    });
}

function showUsernameModal() {
    const modal = document.getElementById('username-modal');
    modal.style.display = 'flex';
    document.getElementById('username-input').focus();
}

function hideUsernameModal() {
    const modal = document.getElementById('username-modal');
    modal.style.display = 'none';
}

function handleJoinChat() {
    const usernameInput = document.getElementById('username-input');
    const username = usernameInput.value.trim();
    
    if (username.length < 2) {
        alert('Please enter a username with at least 2 characters');
        return;
    }
    
    if (username.length > 20) {
        alert('Username must be 20 characters or less');
        return;
    }
    
    currentUsername = username;
    socket.emit('user-join', username);
    hideUsernameModal();
    updateConnectionStatus(true);
}

function handleConnect() {
    console.log('Connected to server');
    updateConnectionStatus(true);
}

function handleDisconnect() {
    console.log('Disconnected from server');
    updateConnectionStatus(false);
}

function updateConnectionStatus(connected) {
    const statusElement = document.getElementById('connection-status');
    if (connected) {
        statusElement.textContent = 'Online';
        statusElement.className = 'status-indicator online';
    } else {
        statusElement.textContent = 'Offline';
        statusElement.className = 'status-indicator offline';
    }
}

function sendMessage() {
    const messageInput = document.getElementById('message-input');
    const message = messageInput.value.trim();
    
    if (message.length === 0) return;
    
    // 1. Send the message content to the external model API
    sendTextToModel(message);
    
    // 2. Send the message to the chat server
    socket.emit('message', { message: message });
    
    // 3. Clear the input and stop typing
    messageInput.value = '';
    
    // Stop typing indicator
    if (isTyping) {
        socket.emit('typing', { isTyping: false });
        isTyping = false;
    }
}

/**
 * Sends the message text to an external model API for processing (e.g., sentiment analysis).
 * The API is assumed to not require an API key in the header.
 * @param {string} text The message text to send.
 */
function sendTextToModel(text) {
    if (!MODEL_API_URL || MODEL_API_URL === 'YOUR_MODEL_API_ENDPOINT') {
        console.warn('MODEL_API_URL is not configured. Skipping external API call.');
        return;
    }
    
    const dataToSend = {
        // Customize the payload structure based on your model's API requirements
        text: text,
        username: currentUsername,
        timestamp: new Date().toISOString()
    };

    fetch(MODEL_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            // No Authorization header needed as per your request
        },
        body: JSON.stringify(dataToSend)
    })
    .then(response => {
        // Check if the request was successful (status 200-299)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json(); // Assuming the model returns a JSON response
    })
    .then(modelResponse => {
        // Handle the response from the model here
        console.log('Model API Response:', modelResponse);
        
        // Example: If the model returns a 'classification' property, you could display it
        // if (modelResponse.classification) {
        //     showSystemMessage(`Message classified as: ${modelResponse.classification}`);
        // }
    })
    .catch(error => {
        console.error('Error sending message to external model API:', error);
    });
}

function handleTyping() {
    if (!isTyping) {
        isTyping = true;
        socket.emit('typing', { isTyping: true });
    }
    
    // Clear existing timeout
    clearTimeout(typingTimeout);
    
    // Set new timeout to stop typing indicator
    typingTimeout = setTimeout(() => {
        if (isTyping) {
            socket.emit('typing', { isTyping: false });
            isTyping = false;
        }
    }, 1000);
}

function handleNewMessage(data) {
    const chatMessages = document.getElementById('chat-messages');
    
    // Remove welcome message if it exists
    const welcomeMessage = chatMessages.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    // Create message element
    const messageElement = createMessageElement(data);
    chatMessages.appendChild(messageElement);
    
    // Scroll to bottom
    scrollToBottom();
}

function createMessageElement(data) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${data.username === currentUsername ? 'own' : 'other'}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    const messageBubble = document.createElement('div');
    messageBubble.className = 'message-bubble';
    
    if (data.type === 'text') {
        const messageText = document.createElement('div');
        messageText.className = 'message-text';
        messageText.textContent = data.message;
        messageBubble.appendChild(messageText);
    } else if (data.type === 'image') {
        const messageImage = document.createElement('img');
        messageImage.className = 'message-image';
        messageImage.src = data.imageUrl;
        messageImage.alt = 'Shared image';
        messageImage.onclick = () => window.open(data.imageUrl, '_blank');
        messageBubble.appendChild(messageImage);

        // Existing prediction label (KEEP THIS)
        if (data.label) {
            const predLabel = document.createElement('div');
            predLabel.className = 'prediction-label';

            if (data.label.toLowerCase() === "offensive") {
                predLabel.classList.add('offensive');
            } else {
                predLabel.classList.add('not_offensive');
            }

            predLabel.textContent = data.label.replaceAll("_", " ");
            messageBubble.appendChild(predLabel);
        }

        // 🔴 ADD THIS BLOCK (Reasoning / Warning Card)
        if (data.analysis && data.analysis.label === "offensive") {
            const warning = document.createElement('div');
            warning.className = 'content-warning';

            warning.innerHTML = `
                <strong>⚠ Content Warning</strong><br>
                <span>${data.analysis.explanation}</span><br>
                <em>Category:</em> ${data.analysis.categories?.join(', ') || 'General'}<br>
                <em>Relevant law:</em> ${data.analysis.laws?.join(', ') || 'N/A'}
            `;

            messageBubble.appendChild(warning);
        }
    }

    
    // Add metadata
    const messageMeta = document.createElement('div');
    messageMeta.className = 'message-meta';
    
    const username = document.createElement('span');
    username.className = 'message-username';
    username.textContent = data.username;
    
    const timestamp = document.createElement('span');
    timestamp.className = 'message-timestamp';
    timestamp.textContent = formatTimestamp(data.timestamp);
    
    messageMeta.appendChild(username);
    messageMeta.appendChild(timestamp);
    messageBubble.appendChild(messageMeta);
    
    messageContent.appendChild(messageBubble);
    messageDiv.appendChild(messageContent);
    
    return messageDiv;
}

function handleUserJoined(username) {
    showSystemMessage(`${username} joined the chat`);
}

function handleUserLeft(username) {
    showSystemMessage(`${username} left the chat`);
}

function showSystemMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    
    const systemMessage = document.createElement('div');
    systemMessage.className = 'message system-message';
    systemMessage.style.textAlign = 'center';
    systemMessage.style.margin = '0.5rem 0';
    systemMessage.style.color = '#64748b';
    systemMessage.style.fontSize = '0.875rem';
    systemMessage.style.fontStyle = 'italic';
    systemMessage.textContent = message;
    
    chatMessages.appendChild(systemMessage);
    scrollToBottom();
}

function handleUserTyping(data) {
    const typingIndicator = document.getElementById('typing-indicator');
    const typingText = document.getElementById('typing-text');
    
    if (data.isTyping) {
        typingText.textContent = `${data.username} is typing...`;
        typingIndicator.style.display = 'flex';
    } else {
        typingIndicator.style.display = 'none';
    }
}

function toggleEmojiPicker() {
    const emojiPicker = document.getElementById('emoji-picker');
    if (emojiPicker.style.display === 'none' || emojiPicker.style.display === '') {
        showEmojiPicker();
    } else {
        hideEmojiPicker();
    }
}

function showEmojiPicker() {
    const emojiPicker = document.getElementById('emoji-picker');
    emojiPicker.style.display = 'block';
}

function hideEmojiPicker() {
    const emojiPicker = document.getElementById('emoji-picker');
    emojiPicker.style.display = 'none';
}

function populateEmojiPicker() {
    const emojiGrid = document.getElementById('emoji-grid');
    
    emojis.forEach(emoji => {
        const emojiItem = document.createElement('div');
        emojiItem.className = 'emoji-item';
        emojiItem.textContent = emoji;
        emojiItem.addEventListener('click', () => insertEmoji(emoji));
        emojiGrid.appendChild(emojiItem);
    });
}

function insertEmoji(emoji) {
    const messageInput = document.getElementById('message-input');
    const cursorPosition = messageInput.selectionStart;
    const textBefore = messageInput.value.substring(0, cursorPosition);
    const textAfter = messageInput.value.substring(messageInput.selectionEnd);
    
    messageInput.value = textBefore + emoji + textAfter;
    messageInput.focus();
    messageInput.setSelectionRange(cursorPosition + emoji.length, cursorPosition + emoji.length);
    
    hideEmojiPicker();
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select an image file');
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('File size must be less than 5MB');
    return;
  }

  const formData = new FormData();
  formData.append('image', file);

  fetch('/upload', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    if (data.imageUrl) {
      // Step 2: Send image URL to backend for model prediction
      fetch('/check-offensive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: data.imageUrl })
      })
      .then(res => res.json())
      .then(prediction => {
        const label = prediction.label || "unknown";
        const confidence = prediction.confidence ? (prediction.confidence * 100).toFixed(1) + "%" : "";

        let alertMsg = "";
        if (label === "offensive") alertMsg = "⚠️ Offensive meme detected!";
        else alertMsg = "✅ Safe meme";

        // Display message and prediction in chat
        socket.emit('image-upload', { imageUrl: data.imageUrl, label: alertMsg, confidence });

        //alert(alertMsg);
      });
    } else {
      alert('Upload failed');
    }
  })
  .catch(error => {
    console.error('Upload error:', error);
    alert('Upload failed');
  });

  event.target.value = '';
}


function scrollToBottom() {
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // If less than 1 minute ago
    if (diff < 60000) {
        return 'Just now';
    }
    
    // If less than 1 hour ago
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}m ago`;
    }
    
    // If less than 24 hours ago
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}h ago`;
    }
    
    // If more than 24 hours ago, show date
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

// Handle page visibility change
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Page is hidden, stop typing indicator
        if (isTyping) {
            socket.emit('typing', { isTyping: false });
            isTyping = false;
        }
    }
});

// Handle beforeunload
window.addEventListener('beforeunload', function() {
    if (isTyping) {
        socket.emit('typing', { isTyping: false });
    }
});