import mongoose from "mongoose";
import config from "./config.js";

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log("DB connection success");
  } catch (error) {
    console.log("DB connection error");
  }
};

export default connectDB;