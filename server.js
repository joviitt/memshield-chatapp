const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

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
  socket.on('image-upload', (data) => {
    const username = users.get(socket.id) || 'Anonymous';
    const messageData = {
      id: Date.now() + Math.random(),
      username: username,
      imageUrl: data.imageUrl,
      timestamp: new Date().toISOString(),
      type: 'image'
    };
    
    io.emit('message', messageData);
    console.log(`Image uploaded by ${username}`);
  });

  // Handle user typing
  socket.on('typing', (data) => {
    const username = users.get(socket.id) || 'Anonymous';
    socket.broadcast.emit('user-typing', { username, isTyping: data.isTyping });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const username = users.get(socket.id);
    if (username) {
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

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
