const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

const userMessageHistory = new Map();
const MAX_CONTEXT_MESSAGES = 5;   // 👈 tune this (3–5 is ideal)

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Store connected users
const users = new Map();

const MODEL_API_URL = "https://subcommissarial-unregimented-kip.ngrok-free.dev/predict";


// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle user joining
  socket.on('user-join', (username) => {
    users.set(socket.id, username);
    socket.broadcast.emit('user-joined', username);
    console.log(`${username} joined the chat`);
  });

  // Handle text messages
  socket.on('message', (data) => {
    const username = users.get(socket.id) || 'Anonymous';
    // Initialize history if not exists
    if (!userMessageHistory.has(socket.id)) {
      userMessageHistory.set(socket.id, []);
    }

    const history = userMessageHistory.get(socket.id);

    // Store message
    history.push(data.message);

    // Keep only last N messages
    if (history.length > MAX_CONTEXT_MESSAGES) {
      history.shift();
    }

    userMessageHistory.set(socket.id, history);
    const messageData = {
      id: Date.now() + Math.random(),
      username: username,
      message: data.message,
      timestamp: new Date().toISOString(),
      type: 'text'
    };
    
    io.emit('message', messageData);
    console.log(`Message from ${username}: ${data.message}`);
  });

  // Handle image uploads
// Handle image uploads
socket.on('image-upload', async (data) => {
  const username = users.get(socket.id) || 'Anonymous';
  const localPath = path.join(__dirname, data.imageUrl);

  try {
    const formData = new FormData();
    formData.append('image', fs.createReadStream(localPath));
    const history = userMessageHistory.get(socket.id) || [];
    const contextualText = history.join(" ");

    formData.append('text', contextualText);
    const response = await axios.post(MODEL_API_URL, formData, {
      headers: { ...formData.getHeaders() },
    });

    const result = response.data;
    console.log('🔍 Model prediction →', result);

    const label = result.label || "Unknown";
    const confidence = result.confidence ? (result.confidence * 100).toFixed(1) + "%" : "";
    const flagged = ["very_offensive", "hateful_offensive"].includes(label.toLowerCase());

    io.emit('message', {
      id: Date.now() + Math.random(),
      type: 'image',
      username,
      imageUrl: data.imageUrl,
      label: result.label,
      analysis: result,
      timestamp: new Date().toISOString(),
    });

  } catch (err) {
    console.error("❌ Error sending image to model:", err.message);
  }
});




    // Optionally send a private alert if meme is offensive
    /*if (prediction === "offensive") {
      io.to(socket.id).emit('alert', { message: "⚠️ Offensive meme detected!" });
    }

  } catch (error) {
    console.error("Error sending image to model:", error.message);
  }
});*/

  // Handle user typing
  socket.on('typing', (data) => {
    const username = users.get(socket.id) || 'Anonymous';
    socket.broadcast.emit('user-typing', { username, isTyping: data.isTyping });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const username = users.get(socket.id);
    if (username) {
      userMessageHistory.delete(socket.id);
      socket.broadcast.emit('user-left', username);
      users.delete(socket.id);
      console.log(`${username} left the chat`);
    }
  });
});

// API endpoint for image uploads
app.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ imageUrl: imageUrl });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// 🔹 Route to check offensiveness via model API (ngrok URL)
app.post('/check-offensive', async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const fullImageUrl = `http://localhost:${PORT}${imageUrl}`;
    // Send the uploaded image URL to your model API
    const response = await fetch(MODEL_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image_url: fullImageUrl })
    });

    const result = await response.json();
    res.json(result);

  } catch (error) {
    console.error("Model API error:", error);
    res.status(500).json({ error: "Model API request failed" });
  }
});


// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
