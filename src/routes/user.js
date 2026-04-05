import express from "express";

const router = express.Router();

router.get("/name", (req, res)=>{
    res.json("Name : Kishor");
})
router.get("/id", (req, res)=>{
    res.json("id : 102");
})

export default router;