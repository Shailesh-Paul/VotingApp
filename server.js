const express = require('express')
const app=express();
const db= require('./db')
require('dotenv').config();


const bodyParser= require('body-parser');

app.use(express.json());
const PORT = process.env.PORT ||3000;


const userRoutes = require('./routes/userRoutes');

app.use('/user',userRoutes);

app.listen(PORT ,()=>{
    console.log('Listening on port 3000');
})