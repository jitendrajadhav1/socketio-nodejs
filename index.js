const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
    cors: { origin: "*" }
});

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index1.html');
});

// store connected users
const users = {};

io.on('connection', (socket) => {

    // 1. user joins with username
    socket.on('join', (username) => {
        users[socket.id] = username;
        console.log(`${username} joined`);

        // tell everyone someone joined
        io.emit('userJoined', {
            message: `${username} joined the chat!`,
            users: Object.values(users)
        });
    });

    // 2. user sends message
    socket.on('message', (data) => {
        const username = users[socket.id];
        console.log(`${username}: ${data.text}`);

        // broadcast to ALL users including sender
        io.emit('message', {
            username,
            text: data.text,
            time: new Date().toLocaleTimeString()
        });
    });

    // 3. user joins a room
    socket.on('joinRoom', (room) => {
        socket.join(room);
        console.log(`${users[socket.id]} joined room: ${room}`);

        // notify only users in that room
        io.to(room).emit('roomMessage', {
            message: `${users[socket.id]} joined room ${room}`
        });
    });

    // 4. user sends message to specific room
    socket.on('roomMessage', (data) => {
        const username = users[socket.id];

        // send only to users in that room
        io.to(data.room).emit('roomMessage', {
            username,
            text: data.text,
            room: data.room,
            time: new Date().toLocaleTimeString()
        });
    });

    // 5. private message to specific user
    socket.on('privateMessage', (data) => {
        const username = users[socket.id];

        // send only to specific socket id
        io.to(data.to).emit('privateMessage', {
            from: username,
            text: data.text,
            time: new Date().toLocaleTimeString()
        });
    });

    // 6. typing indicator
    socket.on('typing', () => {
        const username = users[socket.id];

        // send to everyone EXCEPT sender
        socket.broadcast.emit('typing', {
            username,
            message: `${username} is typing...`
        });
    });

    // 7. user disconnects
    socket.on('disconnect', () => {
        const username = users[socket.id];
        delete users[socket.id];

        io.emit('userLeft', {
            message: `${username} left the chat`,
            users: Object.values(users)
        });
    });
});

httpServer.listen(3000, () => {
    console.log('💬 Chat server running on http://localhost:3000');
});