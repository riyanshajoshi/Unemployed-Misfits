import { Router } from 'express';
import Application, { statuses } from '../models/Application.js';
const router = Router();
const handle = fn => (req,res,next) => Promise.resolve(fn(req,res)).catch(next);
router.get('/', handle(async (_req,res) => {
  res.json(await Application.find().sort({updatedAt:-1}));
}));
router.post('/', handle(async (req,res) => {
  const {id, company, jobTitle, requiredSkills, matchScore, status, location, jobType, source, applyUrl, fitReason} = req.body;
  if(typeof id !== 'string' || !id || typeof company !== 'string' || !company || typeof jobTitle !== 'string' || !jobTitle || !statuses.includes(status) || typeof matchScore !== 'number' || !Array.isArray(requiredSkills)) return res.status(400).json({error:'Invalid application'});
  const record = await Application.findOneAndUpdate({id}, {$set:{company,jobTitle,requiredSkills,matchScore,status,location,jobType,source,applyUrl,fitReason,updatedAt:new Date().toISOString()}}, {upsert:true,new:true,runValidators:true});
  res.json(record);
}));
router.put('/:id', handle(async (req,res) => {
  if(!statuses.includes(req.body.status)) return res.status(400).json({error:'Invalid status'});
  const record = await Application.findOneAndUpdate({id:req.params.id}, {$set:{status:req.body.status,updatedAt:new Date().toISOString()}}, {new:true,runValidators:true});
  if(!record) return res.status(404).json({error:'Application not found'});
  res.json(record);
}));
router.delete('/:id', handle(async (req,res) => {
  await Application.deleteOne({id:req.params.id});
  res.status(204).end();
}));
export default router;
