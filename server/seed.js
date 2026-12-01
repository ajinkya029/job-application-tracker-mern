import 'dotenv/config';
import mongoose from 'mongoose';
import Application from './models/Application.js';
import User from './models/User.js';

const demoApplications = [
  { company: 'Infosys', role: 'Full Stack Developer', location: 'Pune', status: 'Applied', appliedDate: '2026-11-24', jobUrl: 'https://careers.infosys.com/', notes: 'Tailored resume for MERN stack. Follow up with recruiter next week.' },
  { company: 'TCS', role: 'React Developer', location: 'Mumbai', status: 'Interview', appliedDate: '2026-11-22', jobUrl: 'https://www.tcs.com/careers', notes: 'Initial HR interview scheduled. Prepare React hooks and project explanations.' },
  { company: 'Wipro', role: 'MERN Stack Developer', location: 'Bengaluru', status: 'Saved', appliedDate: '2026-11-27', jobUrl: 'https://careers.wipro.com/', notes: 'Saved job. Review requirements and apply after tailoring portfolio.' },
  { company: 'Accenture', role: 'Software Engineer', location: 'Pune', status: 'Rejected', appliedDate: '2026-11-18', jobUrl: 'https://www.accenture.com/in-en/careers', notes: 'Application closed. Review interview preparation for future roles.' },
  { company: 'Capgemini', role: 'Frontend Developer', location: 'Mumbai', status: 'Applied', appliedDate: '2026-11-25', jobUrl: 'https://www.capgemini.com/careers/', notes: 'Highlight React, responsive design, and UI project experience.' },
  { company: 'Cognizant', role: 'Node.js Developer', location: 'Hyderabad', status: 'Interview', appliedDate: '2026-11-20', jobUrl: 'https://careers.cognizant.com/', notes: 'Technical round expected. Revise Express, REST APIs, MongoDB, and authentication.' },
  { company: 'Persistent Systems', role: 'Junior Full Stack Developer', location: 'Pune', status: 'Offer', appliedDate: '2026-11-15', jobUrl: 'https://www.persistent.com/careers/', notes: 'Offer received. Review compensation, joining date, and benefits.' },
  { company: 'Zoho', role: 'Web Developer', location: 'Chennai', status: 'Applied', appliedDate: '2026-11-26', jobUrl: 'https://www.zoho.com/careers/', notes: 'Application submitted. Practice JavaScript fundamentals and problem solving.' },
  { company: 'Tech Mahindra', role: 'React.js Developer', location: 'Bengaluru', status: 'Rejected', appliedDate: '2026-11-19', jobUrl: 'https://www.techmahindra.com/careers/', notes: 'Rejected. Improve React interview preparation and resume keywords.' },
  { company: 'LTIMindtree', role: 'MERN Developer', location: 'Mumbai', status: 'Saved', appliedDate: '2026-11-28', jobUrl: 'https://www.ltimindtree.com/careers/', notes: 'Saved for later. Check experience requirements and customize application.' }
];

async function seed() {
  const email = process.env.SEED_USER_EMAIL?.trim().toLowerCase();
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing. Set it in server/.env.');
  if (!email) throw new Error('SEED_USER_EMAIL is missing. Set it to the email address of your registered account.');
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email });
  if (!user) throw new Error(`No account found for ${email}. Register in the app first, then run the seed script again.`);

  const operations = demoApplications.map(application => ({
    updateOne: {
      filter: { userId: user._id, company: application.company, role: application.role },
      update: { $set: { ...application, userId: user._id } },
      upsert: true
    }
  }));
  const result = await Application.bulkWrite(operations);
  console.log(`Seed complete for ${email}. Inserted: ${result.upsertedCount}; updated: ${result.modifiedCount}.`);
}

seed()
  .catch(error => { console.error('Seed failed:', error.message); process.exitCode = 1; })
  .finally(async () => { await mongoose.disconnect().catch(() => {}); });
