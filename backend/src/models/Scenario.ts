import mongoose from 'mongoose';

const ScenarioSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  cost: { type: Number, required: true },
  healthImpact: { type: Number, required: true },
  type: { type: String, enum: ['expense', 'income'], required: true },
  rarity: { type: String, enum: ['common', 'uncommon', 'rare', 'epic'], default: 'common' }
});

export default mongoose.model('Scenario', ScenarioSchema);
