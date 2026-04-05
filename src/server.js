import express from "express";
import { PORT } from "../config/env.js"

import user from "./routes/user.js";

const app = express();

app.get('/hello', (req, res)=>{
    res.json({message : "Hello world"});
});

app.use("/user", user);

app.listen(PORT, ()=>{
    console.log(`Server is running on ${PORT}`);
});




