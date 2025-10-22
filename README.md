# MemeShield Chat App 🛡️💬

A modern, real-time chat application with emoji support and meme/image sharing capabilities. Built with Node.js, Express, Socket.IO, and vanilla HTML/CSS/JavaScript.

## Features ✨

- **Real-time messaging** with Socket.IO
- **Emoji picker** with 200+ emojis
- **Image/meme uploads** with drag-and-drop support
- **Modern UI** with gradient backgrounds and smooth animations
- **Typing indicators** to show when someone is typing
- **Auto-scroll** to latest messages
- **Responsive design** for mobile and desktop
- **User presence** indicators (online/offline status)
- **Message timestamps** with smart formatting
- **Image preview** with click-to-open functionality

## Screenshots 📸

### Desktop View
- Modern gradient design with chat bubbles
- Emoji picker overlay
- Image upload functionality
- Real-time typing indicators

### Mobile View
- Responsive design that works on all screen sizes
- Touch-friendly interface
- Optimized for mobile chat experience

## Installation & Setup 🚀

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Step 1: Clone/Download the Project
```bash
# If you have git, clone the repository
git clone <repository-url>
cd memshield-chatapp

# Or download and extract the ZIP file
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Or production mode
npm start
```

### Step 4: Open in Browser
Navigate to: `http://localhost:3000`

## Project Structure 📁

```
memshield-chatapp/
├── server.js              # Express server with Socket.IO
├── package.json           # Dependencies and scripts
├── public/                # Frontend files
│   ├── index.html         # Main HTML file
│   ├── styles.css         # CSS styles
│   └── script.js          # JavaScript functionality
├── uploads/               # Image uploads directory (auto-created)
└── README.md              # This file
```

## Usage Guide 📖

### Getting Started
1. **Enter Username**: When you first open the app, enter your username
2. **Start Chatting**: Type messages and press Enter or click Send
3. **Add Emojis**: Click the smiley face button to open the emoji picker
4. **Share Images**: Click the image button to upload memes/images
5. **See Who's Online**: Check the connection status in the header

### Features in Detail

#### Emoji Picker 😀
- Click the smiley face button to open the emoji picker
- Click any emoji to insert it into your message
- Click outside the picker or the X button to close it

#### Image Uploads 🖼️
- Click the image button to select files
- Supports: JPG, PNG, GIF, WebP
- Maximum file size: 5MB
- Images are stored in the `/uploads` folder
- Click uploaded images to view them in full size

#### Typing Indicators ⌨️
- See when someone is typing in real-time
- Indicators disappear after 1 second of inactivity
- Shows the username of who's typing

#### Message Features 💬
- Messages show sender name and timestamp
- Your messages appear on the right (blue gradient)
- Others' messages appear on the left (white with shadow)
- Auto-scroll to latest messages
- Smart timestamp formatting (e.g., "2m ago", "1h ago")

## API Endpoints 🔌

### POST /upload
Upload an image file
- **Body**: FormData with 'image' field
- **Response**: `{ "imageUrl": "/uploads/filename.jpg" }`

### WebSocket Events
- `user-join`: User joins the chat
- `message`: Send/receive text messages
- `image-upload`: Send/receive image messages
- `typing`: Typing indicators
- `user-joined`: Broadcast when user joins
- `user-left`: Broadcast when user leaves

## Customization 🎨

### Changing Colors
Edit `public/styles.css` to customize the color scheme:
```css
/* Main gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Message bubbles */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Adding More Emojis
Edit the `emojis` array in `public/script.js`:
```javascript
const emojis = [
    '😀', '😃', '😄', // Add more emojis here
    // ... existing emojis
];
```

### File Upload Limits
Modify `server.js` to change upload limits:
```javascript
limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
}
```

## Troubleshooting 🔧

### Common Issues

**Port already in use:**
```bash
# Kill process using port 3000
npx kill-port 3000
# Or change port in server.js
const PORT = process.env.PORT || 3001;
```

**Images not uploading:**
- Check if `/uploads` directory exists
- Verify file size is under 5MB
- Ensure file type is supported (JPG, PNG, GIF, WebP)

**Socket connection issues:**
- Check if server is running
- Verify no firewall blocking port 3000
- Try refreshing the browser

**Styling issues:**
- Clear browser cache
- Check if CSS file is loading
- Verify no JavaScript errors in console

### Development Tips

**Enable debug mode:**
```javascript
// In server.js, add more logging
console.log('Debug: User connected:', socket.id);
```

**Monitor file uploads:**
```javascript
// Check uploads directory
ls -la uploads/
```

## Security Considerations 🔒

- File upload validation (type and size limits)
- CORS configuration for cross-origin requests
- Input sanitization for usernames and messages
- Rate limiting (consider adding for production)

## Production Deployment 🚀

### Environment Variables
```bash
PORT=3000
NODE_ENV=production
```

### Process Management
```bash
# Using PM2
npm install -g pm2
pm2 start server.js --name "memshield-chat"
```

### Reverse Proxy (Nginx)
```nginx
location / {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

## Contributing 🤝

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License 📄

MIT License - feel free to use this project for personal or commercial purposes.

## Support 💬

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Look at the browser console for errors
3. Verify all dependencies are installed
4. Ensure Node.js version is 14 or higher

---

**Happy Chatting! 🎉**

Built with ❤️ using Node.js, Express, Socket.IO, and vanilla JavaScript.
