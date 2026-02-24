//qrxWjnqYJFMK88zb

import mongoose from "mongoose";

export const  connectDB = async () => {
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected:${conn.connection.host}`);
         
    }catch (error){
        console.log("Error connencting to MONGODB",error.message);
        process.exit(1);
    } 

}
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("MongoDB connection closed");
  process.exit(0);
});
