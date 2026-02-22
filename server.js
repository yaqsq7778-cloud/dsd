const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" } // Разрешаем подключения с любых адресов
});

// Хранилище всех игроков
let players = {};

io.on('connection', (socket) => {
    console.log('Игрок подключился:', socket.id);

    // Создаем нового игрока при подключении
    players[socket.id] = {
        x: Math.random() * 700 + 50,
        y: Math.random() * 500 + 50,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        hp: 100
    };

    // Отправляем всем обновленный список игроков
    io.emit('state', players);

    // Обработка движения от клиента
    socket.on('move', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            socket.broadcast.emit('state', players); // Рассылаем координаты остальным
        }
    });

    // Обработка стрельбы
    socket.on('shoot', (bulletData) => {
        socket.broadcast.emit('newBullet', {
            ...bulletData,
            ownerId: socket.id
        });
    });

    socket.on('disconnect', () => {
        console.log('Игрок отключился:', socket.id);
        delete players[socket.id];
        io.emit('state', players);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});