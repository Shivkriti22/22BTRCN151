// const mongoose = require('mongoose');
import mongoose from "mongoose";

const RegisterSchema = new mongoose.Schema({
  email: { type: String, required: true },
  name: { type: String, required: true },
  mobileNo: { type: String, required: true },
  githubUsername: { type: String, required: true },
  rollNo: { type: String, required: true },
  accessCode: { type: String, required: true },
  clientID: { type: String, required: true },      // Save after registration response
  clientSecret: { type: String, required: true }   // Save after registration response
});

export default mongoose.model('Register', RegisterSchema);