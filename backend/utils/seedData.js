const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Topic = require('../models/Topic');
const Debate = require('../models/Debate');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-dialogue');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Topic.deleteMany({});
    await Debate.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      username: 'admin',
      email: 'admin@studentdialogue.com',
      password: 'Admin123!',
      firstName: 'System',
      lastName: 'Administrator',
      bio: 'Platform administrator',
      role: 'admin',
      reputation: {
        points: 10000,
        rank: 'Debate Master'
      },
      badges: [
        {
          name: 'Platform Founder',
          description: 'Founding member of Student Dialogue'
        }
      ]
    });
    await adminUser.save();

    // Create moderator user
    const moderatorUser = new User({
      username: 'moderator',
      email: 'moderator@studentdialogue.com',
      password: 'Mod123!',
      firstName: 'Content',
      lastName: 'Moderator',
      bio: 'Keeping discussions civil and productive',
      role: 'moderator',
      reputation: {
        points: 5000,
        rank: 'Expert Debater'
      },
      badges: [
        {
          name: 'Community Mentor',
          description: 'Guides and moderates community discussions'
        }
      ]
    });
    await moderatorUser.save();

    // Create sample users
    const sampleUsers = [
      {
        username: 'alice_tech',
        email: 'alice@example.com',
        password: 'Password123!',
        firstName: 'Alice',
        lastName: 'Johnson',
        bio: 'Computer Science student passionate about AI and ethics',
        reputation: { points: 1250, rank: 'Rising Voice' },
        statistics: { totalDebates: 8, debatesWon: 5, argumentsPosted: 24 }
      },
      {
        username: 'bob_science',
        email: 'bob@example.com',
        password: 'Password123!',
        firstName: 'Bob',
        lastName: 'Smith',
        bio: 'Physics major interested in climate science and renewable energy',
        reputation: { points: 890, rank: 'Active Participant' },
        statistics: { totalDebates: 6, debatesWon: 3, argumentsPosted: 18 }
      },
      {
        username: 'carol_ethics',
        email: 'carol@example.com',
        password: 'Password123!',
        firstName: 'Carol',
        lastName: 'Davis',
        bio: 'Philosophy student exploring moral and ethical questions',
        reputation: { points: 2100, rank: 'Skilled Arguer' },
        statistics: { totalDebates: 12, debatesWon: 8, argumentsPosted: 36 }
      },
      {
        username: 'david_politics',
        email: 'david@example.com',
        password: 'Password123!',
        firstName: 'David',
        lastName: 'Wilson',
        bio: 'Political science major interested in policy and governance',
        reputation: { points: 670, rank: 'Contributor' },
        statistics: { totalDebates: 4, debatesWon: 2, argumentsPosted: 12 }
      },
      {
        username: 'emma_education',
        email: 'emma@example.com',
        password: 'Password123!',
        firstName: 'Emma',
        lastName: 'Brown',
        bio: 'Education major passionate about learning methodologies',
        reputation: { points: 1450, rank: 'Rising Voice' },
        statistics: { totalDebates: 9, debatesWon: 6, argumentsPosted: 27 }
      }
    ];

    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }

    console.log('Created sample users');

    // Create topics
    const topics = [
      {
        title: 'Should AI Development Be Regulated by Government?',
        description: 'As artificial intelligence becomes more powerful and widespread, should governments step in to regulate its development and deployment? This topic explores the balance between innovation and safety.',
        category: 'Technology',
        tags: ['artificial-intelligence', 'regulation', 'government', 'innovation'],
        createdBy: moderatorUser._id
      },
      {
        title: 'Is Nuclear Energy the Solution to Climate Change?',
        description: 'With the urgent need to reduce carbon emissions, nuclear energy presents both opportunities and risks. Should we embrace nuclear power as a clean energy solution?',
        category: 'Science',
        tags: ['nuclear-energy', 'climate-change', 'renewable-energy', 'environment'],
        createdBy: moderatorUser._id
      },
      {
        title: 'Should Social Media Platforms Be Held Liable for User Content?',
        description: 'As social media influences public discourse, should platforms be responsible for moderating and controlling user-generated content?',
        category: 'Ethics',
        tags: ['social-media', 'content-moderation', 'free-speech', 'responsibility'],
        createdBy: moderatorUser._id
      },
      {
        title: 'Is Universal Basic Income a Viable Economic Policy?',
        description: 'Universal Basic Income proposes giving all citizens regular, unconditional payments. Would this policy help or harm society and the economy?',
        category: 'Politics',
        tags: ['universal-basic-income', 'economics', 'social-policy', 'welfare'],
        createdBy: moderatorUser._id
      },
      {
        title: 'Should Standardized Testing Be Eliminated from Education?',
        description: 'Standardized tests have long been used to measure student achievement, but critics argue they harm learning. Should we move away from standardized testing?',
        category: 'Education',
        tags: ['standardized-testing', 'education-reform', 'assessment', 'learning'],
        createdBy: moderatorUser._id
      },
      {
        title: 'Is Remote Work Better Than Office Work?',
        description: 'The pandemic changed how we work. Is remote work more productive and beneficial than traditional office environments?',
        category: 'Open Forum',
        tags: ['remote-work', 'productivity', 'work-life-balance', 'office-culture'],
        createdBy: moderatorUser._id
      }
    ];

    const createdTopics = [];
    for (const topicData of topics) {
      const topic = new Topic(topicData);
      await topic.save();
      createdTopics.push(topic);
    }

    console.log('Created sample topics');

    // Create sample debates
    const debates = [
      {
        title: 'AI Regulation: Innovation vs Safety',
        description: 'A structured debate on whether government regulation of AI development is necessary or harmful to innovation.',
        topic: createdTopics[0]._id,
        type: 'structured',
        creator: createdUsers[0]._id,
        status: 'completed',
        participants: {
          for: [{ user: createdUsers[0]._id }],
          against: [{ user: createdUsers[1]._id }],
          observers: [{ user: createdUsers[2]._id }]
        },
        arguments: [
          {
            author: createdUsers[0]._id,
            content: 'Government regulation is essential to prevent AI systems from causing harm. Without proper oversight, we risk creating systems that could be biased, unsafe, or used maliciously. Regulation ensures accountability and public safety.',
            side: 'for',
            round: 1,
            votes: { upvotes: [{ user: createdUsers[2]._id }, { user: createdUsers[3]._id }], downvotes: [] },
            score: 2
          },
          {
            author: createdUsers[1]._id,
            content: 'Excessive regulation will stifle innovation and put us behind other countries in AI development. The tech industry can self-regulate, and market forces will naturally eliminate harmful AI systems. Government bureaucracy is too slow for rapidly evolving technology.',
            side: 'against',
            round: 1,
            votes: { upvotes: [{ user: createdUsers[4]._id }], downvotes: [{ user: createdUsers[2]._id }] },
            score: 0
          }
        ],
        voting: {
          isOpen: false,
          votes: [
            { voter: createdUsers[2]._id, side: 'for' },
            { voter: createdUsers[3]._id, side: 'for' },
            { voter: createdUsers[4]._id, side: 'against' }
          ],
          results: { forVotes: 2, againstVotes: 1, winner: 'for' }
        }
      },
      {
        title: 'Nuclear Energy: Clean Solution or Dangerous Risk?',
        description: 'An open discussion about nuclear energy as a climate change solution.',
        topic: createdTopics[1]._id,
        type: 'discussion',
        creator: createdUsers[1]._id,
        status: 'active',
        participants: {
          for: [{ user: createdUsers[1]._id }, { user: createdUsers[3]._id }],
          against: [{ user: createdUsers[2]._id }],
          observers: [{ user: createdUsers[0]._id }, { user: createdUsers[4]._id }]
        },
        arguments: [
          {
            author: createdUsers[1]._id,
            content: 'Nuclear energy produces virtually no carbon emissions during operation and can provide reliable baseload power. Modern reactor designs are much safer than older generations, and nuclear waste can be managed responsibly.',
            side: 'for',
            round: 1,
            votes: { upvotes: [{ user: createdUsers[3]._id }, { user: createdUsers[0]._id }], downvotes: [] },
            score: 2
          },
          {
            author: createdUsers[2]._id,
            content: 'Nuclear accidents like Chernobyl and Fukushima show the catastrophic risks. Nuclear waste remains dangerous for thousands of years, and we still don\'t have permanent storage solutions. Renewable energy is becoming cheaper and safer.',
            side: 'against',
            round: 1,
            votes: { upvotes: [{ user: createdUsers[4]._id }], downvotes: [] },
            score: 1
          }
        ]
      }
    ];

    for (const debateData of debates) {
      const debate = new Debate(debateData);
      await debate.save();
    }

    console.log('Created sample debates');

    // Update topic statistics
    for (const topic of createdTopics) {
      const debateCount = await Debate.countDocuments({ topic: topic._id });
      const participantCount = await Debate.aggregate([
        { $match: { topic: topic._id } },
        {
          $project: {
            participants: {
              $concatArrays: ['$participants.for', '$participants.against']
            }
          }
        },
        { $unwind: '$participants' },
        { $group: { _id: '$participants.user' } },
        { $count: 'total' }
      ]);

      const argumentCount = await Debate.aggregate([
        { $match: { topic: topic._id } },
        { $project: { argumentCount: { $size: '$arguments' } } },
        { $group: { _id: null, total: { $sum: '$argumentCount' } } }
      ]);

      topic.updateStatistics(
        debateCount,
        participantCount[0]?.total || 0,
        argumentCount[0]?.total || 0
      );

      await topic.save();
    }

    console.log('Updated topic statistics');
    console.log('Seed data created successfully!');
    console.log('\nSample login credentials:');
    console.log('Admin: admin@studentdialogue.com / Admin123!');
    console.log('Moderator: moderator@studentdialogue.com / Mod123!');
    console.log('User: alice@example.com / Password123!');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run seed data if called directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;