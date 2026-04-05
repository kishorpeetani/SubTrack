import { Router } from "express";

const userRouter = Router();

userRouter.get("/", (req, res)=>{
    res.json({ title : "Get all users"});
});

userRouter.get("/:id", (req, res)=>{
    res.json({ title : `Get the user details`});
});

userRouter.post("/", (req, res)=>{
    res.json({ title : `CREATE a new user`});
});

userRouter.put("/:id", (req, res)=>{
    res.json({ title : `UPDATE  a user`});
});

userRouter.delete("/:id", (req, res)=>{
    res.json({ title : `DELETE  a user`});
});

export default userRouter;