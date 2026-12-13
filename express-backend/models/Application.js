import mongoose from 'mongoose';
export const statuses = ['interested','preparing','applied','interview','completed'];
const schema = new mongoose.Schema({
  id: {type:String, required:true, unique:true},
  company: {type:String, required:true},
  jobTitle: {type:String, required:true},
  requiredSkills: {type:[String], default:[]},
  matchScore: {type:Number, min:0, max:100, required:true},
  status: {type:String, enum:statuses, required:true},
  location:String, jobType:{type:String, enum:['Internship','Full-Time']},
  source:String, applyUrl:String, fitReason:String, updatedAt:String
}, {collection:'applications', versionKey:false, toJSON:{transform(_doc,ret){delete ret._id; return ret;}}});
export default mongoose.model('Application', schema);
