import mongoose from "mongoose";
import { DB_URI, NODE_ENV } from "../config/env.js";

if(!DB_URI){
    throw new Error("DB_URI not defined");
}

//connection

async function connectToDB(){
    try{
        await mongoose.connect(DB_URI);

        console.log(`Connected to DB in ${NODE_ENV} environment successfully`);

    } catch(error){
        console.error("Error connecing to DB",error);
        process.exit(1);
    }
}

export default connectToDB;