const express = require('express');
const router = express.Router();
const User = require('./../models/user');
const {jwtAuthMiddleware,generateToken}=require('./../jwt');


// POST route to add a person 

router.post('/signup',async(req,res)=>{
    try{
        console.log(req.body)
        const data = req.body;  
        
        // assuming the request body contains the person //data

        const newUser= new User(data);


        // Create a new Person document using the mongoose model

        const response = await newUser.save();
        console.log('Data saved');

        const payload= {
            id:response.id
        }

        console.log(JSON.stringify(payload));
        const token = generateToken(payload);
        console.log("TOken is :",token);

        res.status(200).json({response:response,token :token});
    }
    catch(err){
        console.error(err);
        res.status(401).json({error :"Invalid username or password"});

        
    }
}

)


// Login route

router.post('/login',async(req,res)=>{
    try{
        const {adharCardNumber,password}=req.body;

        const user= await User.findOne({adharCardNumber:adharCardNumber});

        // If the user does not exist or password does not  exist , return error

        if(!user || !(await user.comparePassword(password) )){
            return res.status(401).json({error: 'Invalid username or password'});
        }

        // generate token

        const payload={
            id:user.id,
        }

         const token = generateToken(payload);

        //  return token as response
        res.json({token})
    }catch(err){
        console.error(err);
        res.status(500).json({error:"Internal server Error"});
    }
})


// Profile route

router.get('/profile',jwtAuthMiddleware,async(req,res)=>{
    try{
        const userData= req.user;
        const userId = userData.id;
        const user= await User.findById(userId);

        res.status(200).json({user});
    }catch(err){
        console.log(err);
        res.status(500).json({error:"Internal server Error"});
    }
})


router.put('/profile/password',jwtAuthMiddleware,async(req,res)=>{
    try{
        const userId= req.user.id;
        const {currentPassword,newPassword}=req.body;

        const user= await User.findById(userId);

        if(!(await user.comparePassword(currentPassword))){
            return res.status(401).json({error:'Invalid username or password'});
        }

        // Update the user's password
            
         user.password=newPassword;
        await user.save();

        console.log('Password Updated');
        res.status(200).json({message:"Password updated"});
    }
    catch(err){
        console.log(err);
        res.status(500).json({error:'Internal Server Error'});
    }
})

module.exports=router;