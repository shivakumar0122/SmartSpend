const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/smartspend';

const UserSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model('User', UserSchema);

async function migrate() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');
  
  const users = await User.find({});
  let count = 0;
  for (const user of users) {
    if (user.get('level') > 0) {
      user.set('level', user.get('level') - 1);
      await user.save();
      count++;
    }
  }
  console.log(`Migrated ${count} users.`);
  
  await mongoose.disconnect();
}

migrate().catch(console.error);
