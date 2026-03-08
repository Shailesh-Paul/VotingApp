const mongoose = require('mongoose');
require('dotenv').config();

// Define MongoDb url 
const mongoURL= process.env.MONGODB_URL;

// set up mongodb connection

mongoose.connect(mongoURL,{
   
})


// Get the default connection 
// Mongoose maintains a default connnection object representing the mongoDb connection

const db = mongoose.connection;

// Define event listeners for database connection

db.on('connected',()=>{
    console.log('Connected to MongoDb server');


});

db.on('error',(err)=>{
    console.error('MongoDb connection error',err)
})