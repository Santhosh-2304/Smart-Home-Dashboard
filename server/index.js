// server/index.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const auth = require('./routes/auth');
const homes = require('./routes/homes');
const users = require('./routes/users');//create user

const app = express();

// Request logger (helps debug)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} Origin: ${req.headers.origin || 'no-origin'}`);
  next();
});

// Allow requests from frontend dev server
app.use(cors({
  origin: ['http://127.0.0.1:5173', 'http://localhost:5173'],
  credentials: true,
}));

app.use(express.json());

// connect to MongoDB
const MONGO_URI = process.env.MONGO_URI ;

app.use('/api/auth', auth);
app.use('/api/homes', homes);
app.use('/api/users', users);//create user

const PORT = process.env.PORT ;

mongoose.connect(MONGO_URI)
  .then(()=> 
    console.log('MongoDB connected'),
    app.listen(PORT, '127.0.0.1', ()=> console.log(`Server running on http://127.0.0.1:${PORT}`))
)
  .catch(err => console.error('MongoDB connection error:', err));

// bind to IPv4 explicitly
