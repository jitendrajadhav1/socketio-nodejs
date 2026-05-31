const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = http.createServer(app);  // create http server from express

// attach socket.io to http server
const io = new Server(httpServer, {
    cors: {
        origin: "*",  // allow all origins for practice
        methods: ["GET", "POST"]
    }
});

// serve html file
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// socket.io connection handler
// io.on('connection', (socket) => {
//     console.log(`✅ User connected: ${socket.id}`);

//     // listen for disconnect
//     socket.on('disconnect', () => {
//         console.log(`❌ User disconnected: ${socket.id}`);
//     });
// });

// SERVER - server.js
io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // receive event from client
    socket.on('greet', (data) => {
        console.log('Received greet:', data);

        // send back to same client
        socket.emit('greetResponse', {
            message: `Hello ${data.name}! Welcome!`
        });
    });

    // send event to ALL connected clients
    socket.on('announcement', (data) => {
        io.emit('announcement', {
            message: data.message,
            from: socket.id
        });
    });

    socket.on('disconnect', () => {
        console.log(`❌ User disconnected: ${socket.id}`);
    });
});

httpServer.listen(3000, () => {
    console.log('🚀 Server running on http://localhost:3000');
});