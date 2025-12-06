const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const todoRoutes = require('./routes/todoRoutes');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/todos', todoRoutes);

app.get('/', (req, res) => res.send({ message: 'NotePad MERN Todo API' }));

const PORT = parseInt(process.env.PORT, 10) || 5000;
const MAX_RETRIES = 10;

function startServer(port, remainingRetries) {
	const server = app.listen(port, () => console.log(`Server running on port ${port}`));

	server.on('error', (err) => {
		if (err && err.code === 'EADDRINUSE') {
			console.error(`Port ${port} is already in use.`);
			if (remainingRetries > 0) {
				const nextPort = port + 1;
				console.log(`Trying port ${nextPort} (${remainingRetries} retries left)...`);
				setTimeout(() => startServer(nextPort, remainingRetries - 1), 300);
				return;
			}
			console.error('No available ports found. Exiting.');
			console.error('To free a port manually, run:');
			console.error(`  lsof -i :${port} -sTCP:LISTEN -n -P`);
			console.error('Then kill the PID shown with `kill -9 <PID>` if appropriate.');
			process.exit(1);
		}
		console.error('Server error:', err);
		process.exit(1);
	});

	return server;
}

startServer(PORT, MAX_RETRIES);

process.on('unhandledRejection', (reason, promise) => {
	console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
	console.error('Uncaught Exception:', err);
	process.exit(1);
});
