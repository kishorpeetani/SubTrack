import { Router } from "express";

import { authorize, isAdmin } from "../middleware/auth.middleware.js";

import { getUsers, getUser } from "../controllers/user.controller.js"

const userRouter = Router();

// All Users
userRouter.get("/", authorize, isAdmin, getUsers);

// User with Id
userRouter.get("/:id", authorize , isAdmin, getUser);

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