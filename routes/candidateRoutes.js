const express = require("express");
const router = express.Router();
const Candidate = require("./../models/candidate");
const { jwtAuthMiddleware, generateToken } = require("./../jwt");
const User = require('./../models/user')

const checkAdminRole = async(userId)=>{
    try{
        const user= await User.findById(userId);
        if(user.role==='admin'){
            return true;
        }
    }catch(err){
        console.error(err);
        return false;
    }
}

// POST route to add a candidate

router.post('/',jwtAuthMiddleware,async (req,res)=>{
    try{

        if(! await checkAdminRole(req.user.id)){
            return res.status(403).json({message:"User has not admin role"});
        }

        const data = req.body;
        
        const newCandidate= new Candidate(data);

        const response= await newCandidate.save();
        console.log('Data saved');

        res.status(200).json({response:response })
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Internal Server Error'});
    }
})





router.put("/:candidateId", jwtAuthMiddleware, async (req, res) => {
  try {
    if(! await checkAdminRole(req.user.id)){
        return res.status(403).json({message:"User has not admin role"});
    }

    const candidateId= req.params.candidateId;
    const updatedCandidateData= req.body;
    

    const response = await Candidate.findByIdAndUpdate(candidateId,updatedCandidateData)

    if(!response){
        return res.status(403)
.json({error: "Candidate not found"});    }


console.log("Candidate data updated");
res.status(200).json(response);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


router.delete("/:candidateId",jwtAuthMiddleware, async (req, res) => {
  try {
    if (! await checkAdminRole(req.user.id)) {
      return res.status(401).json({ message: "User has not admin role" });
    }

    const candidateId = req.params.candidateId;
    
    const response = await Candidate.findByIdAndDelete(
      candidateId
    );

    if (!response) {
      return res.status(401).json({ error: "Candidate not found" });
    }

    console.log("Candidate Deleted");
    res.status(200).json(response);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


router.post('/vote/:candidateId',jwtAuthMiddleware,async (req,res)=>{
    // no admin can vote
    // user can vote only once
    candidateId= req.params.candidateId;
    userId= req.user.id;

    try{

        const candidate = await Candidate.findById(candidateId);
        if(!candidate){
            return res.status(404).json({message:"Candidate not found"});
        }

        const user= await User.findById(userId);
        if(!user){
            return res.status(404).json({message:"user not found"});
        }
        if(user.isVoted){
          return   res.status(400).json({message:"You have already voted"
            })
        }
        if(user.role=='admin'){
            return res.status(403).json({message:'admin is not allowed to vote'});
        }


        candidate.votes.push({user:userId})
        candidate.voteCount++;
        await candidate.save();


        //update the user document

        user.isVoted=true;
        await user.save();

        res.status(200).json({message:"vote recorded successfully"});
    }
    catch(err){
        console.log(err);
        res.status(500).json({error:"Internal server error"});

    }

})


//vote count

router.get('/vote/count',async(req,res)=>{
    try{
            const candidate = await Candidate.find().sort({voteCount:'desc'});

            const voteRecord = candidate.map((data)=>{
                return {
                    party:data.party,
                    count:data.voteCount
                }
            })
            return res.status(200).json(voteRecord);
    }
    catch(err){
        console.log(err);
        res.status(500).json({error:"Internal server error"});
    }
})


router.get("/candidate", async (req, res) => {
  try {
    // Find all candidates and select only the name and party fields, excluding _id

    const candidates = await Candidate.find({}, "name party-_id");

    // Return the list of candidates
    res.status(200).json(candidates);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
