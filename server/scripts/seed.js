require('dotenv').config();
const mongoose = require('mongoose');
const Politician = require('../models/Politician');
const Event = require('../models/Event');
const Template = require('../models/Template');
const Campaign = require('../models/Campaign');

const samplePoliticians = [
  {
    name: "Rahul Sharma",
    designation: "MLA",
    party: "BJP",
    whatsapp: "9876543210",
    category: "Uttarakhand",
    subcategory: "Dharampur Vidhan Sabha",
    footerImage: "/uploads/politicians/default-footer.jpg"
  },
  {
    name: "Priya Singh",
    designation: "MP",
    party: "BJP",
    whatsapp: "9876543211",
    category: "National Level",
    subcategory: "Lok Sabha",
    footerImage: "/uploads/politicians/default-footer.jpg"
  },
  {
    name: "Amit Kumar",
    designation: "Councillor",
    party: "Congress",
    whatsapp: "9876543212",
    category: "Maharashtra",
    subcategory: "Ward 144",
    footerImage: "/uploads/politicians/default-footer.jpg"
  }
];

const sampleEvents = [
  {
    name: "Republic Day",
    day: 26,
    month: 1,
    party: "All",
    category: "National Holiday",
    description: "Celebration of Indian Republic Day"
  },
  {
    name: "Diwali",
    day: 23,
    month: 10,
    party: "All",
    category: "Religious Festival",
    description: "Festival of Lights"
  },
  {
    name: "Party Foundation Day",
    day: 6,
    month: 4,
    party: "BJP",
    category: "Party Event",
    description: "BJP Foundation Day Celebration"
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🌱 Seeding Volunteer Mitra database...');

    // Clear existing data
    await Politician.deleteMany({});
    await Event.deleteMany({});
    await Template.deleteMany({});
    await Campaign.deleteMany({});

    // Insert sample data
    const politicians = await Politician.insertMany(samplePoliticians);
    console.log(`✅ Added ${politicians.length} politicians`);

    const events = await Event.insertMany(sampleEvents);
    console.log(`✅ Added ${events.length} events`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Sample Data Created:');
    console.log('Politicians:', politicians.map(p => `• ${p.name} (${p.party})`).join('\n'));
    console.log('\nEvents:', events.map(e => `• ${e.name} (${e.formattedDate})`).join('\n'));
    
    console.log('\n🔗 Access URLs:');
    console.log('Frontend: http://localhost:3000');
    console.log('Backend:  http://localhost:5000');
    console.log('Login password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();