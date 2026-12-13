import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import applicationRoutes from './routes/applicationRoutes.js';
const app = express();
app.use(express.json({limit:'100kb'}));
app.use('/api/applications', applicationRoutes);
app.use((err,_req,res,_next) => {
  console.error(err.message);
  res.status(err.name === 'ValidationError' ? 400 : 500).json({error:'Application database request failed'});
});
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/unemployed_misfits');
  app.listen(Number(process.env.PORT || 5001),'127.0.0.1',()=>console.log('MongoDB connected; Express listening'));
} catch(err) { console.error('Database connection failed:',err.message); process.exit(1); }
