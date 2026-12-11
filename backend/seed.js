const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/user');
const Event = require('./models/event');

const DEMO_PASSWORD = 'password123';

const DUMMY_USERS = [
  {
    name: 'Asha Nair',
    email: 'asha.organizer@volunteerconnect.org',
    role: 'organizer',
  },
  {
    name: 'Rohan Verma',
    email: 'rohan.organizer@volunteerconnect.org',
    role: 'organizer',
  },
  {
    name: 'Meera Krishnan',
    email: 'meera.volunteer@volunteerconnect.org',
    role: 'volunteer',
  },
  {
    name: 'Karthik Rao',
    email: 'karthik.volunteer@volunteerconnect.org',
    role: 'volunteer',
  },
];

async function upsertUser(userData, hashedPassword) {
  let user = await User.findOne({ email: userData.email });
  if (!user) {
    user = await User.create({
      ...userData,
      password: hashedPassword,
    });
  }
  return user;
}

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set in .env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, salt);

  const usersByEmail = {};
  for (const userData of DUMMY_USERS) {
    const user = await upsertUser(userData, hashedPassword);
    usersByEmail[user.email] = user;
  }

  const asha = usersByEmail['asha.organizer@volunteerconnect.org'];
  const rohan = usersByEmail['rohan.organizer@volunteerconnect.org'];
  const meera = usersByEmail['meera.volunteer@volunteerconnect.org'];
  const karthik = usersByEmail['karthik.volunteer@volunteerconnect.org'];

  const dummyEvents = [
    {
      title: 'Cubbon Park Weekend Cleanup',
      description:
        'Join fellow volunteers to collect litter, sort recyclables, and keep our city park clean and welcoming.',
      date: new Date('2026-12-19T08:30:00'),
      location: 'Cubbon Park, Bengaluru',
      skillsRequired: ['Teamwork', 'Waste Sorting', 'Logistics'],
      organizerId: asha._id,
      volunteersRegistered: [meera._id, karthik._id],
    },
    {
      title: 'Community Food Drive & Packing',
      description:
        'Help sort donated dry rations and pack family meal kits for distribution across local shelters.',
      date: new Date('2026-12-22T10:00:00'),
      location: 'Indiranagar Community Hall',
      skillsRequired: ['Packing', 'Inventory', 'Coordination'],
      organizerId: asha._id,
      volunteersRegistered: [meera._id],
    },
    {
      title: 'Youth Coding & Digital Literacy Camp',
      description:
        'Mentor high school students on basic computer skills, internet safety, and introductory web concepts.',
      date: new Date('2026-12-27T09:30:00'),
      location: 'Public Library Center, Koramangala',
      skillsRequired: ['Teaching', 'Basic Computing', 'Mentoring'],
      organizerId: rohan._id,
      volunteersRegistered: [karthik._id],
    },
    {
      title: 'Senior Citizen Health & Wellness Walk',
      description:
        'Assist with check-in desks, hydration stations, and friendly companionship during a morning wellness walk.',
      date: new Date('2027-01-03T07:00:00'),
      location: 'Lalbagh Botanical Garden',
      skillsRequired: ['First Aid', 'Communication', 'Event Support'],
      organizerId: rohan._id,
      volunteersRegistered: [],
    },
    {
      title: 'Tree Plantation & Lake Restoration',
      description:
        'Plant native saplings around the lake perimeter and help maintain existing greenery beds.',
      date: new Date('2027-01-10T07:30:00'),
      location: 'Ulsoor Lake Walk',
      skillsRequired: ['Gardening', 'Physical Endurance', 'Teamwork'],
      organizerId: asha._id,
      volunteersRegistered: [],
    },
  ];

  let createdCount = 0;
  for (const eventData of dummyEvents) {
    const exists = await Event.findOne({
      title: eventData.title,
      organizerId: eventData.organizerId,
    });
    if (!exists) {
      await Event.create(eventData);
      createdCount += 1;
    }
  }

  console.log(`Seed complete: ${DUMMY_USERS.length} demo users ready, ${createdCount} new events created.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
