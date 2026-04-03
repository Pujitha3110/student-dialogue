const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Topic = require('../models/Topic');
const Debate = require('../models/Debate');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create sample users
    console.log('Creating sample users...');
    
    const alice = new User({
      username: 'alice_tech',
      email: 'alice@example.com',
      password: 'Password123!',
      firstName: 'Alice',
      lastName: 'Johnson',
      role: 'user'
    });
    await alice.save();

    const bob = new User({
      username: 'bob_science',
      email: 'bob@example.com',
      password: 'Password123!',
      firstName: 'Bob',
      lastName: 'Smith',
      role: 'user'
    });
    await bob.save();

    const carol = new User({
      username: 'carol_ethics',
      email: 'carol@example.com',
      password: 'Password123!',
      firstName: 'Carol',
      lastName: 'Davis',
      role: 'moderator'
    });
    await carol.save();

    console.log('✓ Created 3 sample users');

    // Create sample topics
    console.log('Creating sample topics...');
    
    const topics = [
      {
        title: 'Should AI Development Be Regulated by Government?',
        description: 'As artificial intelligence becomes more powerful, should governments step in to regulate its development? This topic explores the balance between innovation and safety.',
        category: 'Technology',
        createdBy: carol._id,
        statistics: { totalDebates: 2, engagementScore: 150 }
      },
      {
        title: 'Is Nuclear Energy the Solution to Climate Change?',
        description: 'With the urgent need to reduce carbon emissions, nuclear energy presents both opportunities and risks. Should we embrace nuclear power?',
        category: 'Science',
        createdBy: carol._id,
        statistics: { totalDebates: 1, engagementScore: 100 }
      },
      {
        title: 'Should Social Media Platforms Moderate Content?',
        description: 'As social media influences public discourse, should platforms be responsible for moderating user-generated content?',
        category: 'Ethics',
        createdBy: carol._id,
        statistics: { totalDebates: 1, engagementScore: 120 }
      },
      {
        title: 'Is Remote Work Better Than Office Work?',
        description: 'The pandemic changed how we work. Is remote work more productive and beneficial than traditional office environments?',
        category: 'Open Forum',
        createdBy: alice._id,
        statistics: { totalDebates: 1, engagementScore: 90 }
      },
      {
        title: 'Should Standardized Testing Be Eliminated?',
        description: 'Standardized tests have long been used to measure student achievement, but critics argue they harm learning.',
        category: 'Education',
        createdBy: carol._id,
        statistics: { totalDebates: 0, engagementScore: 50 }
      }
    ];

    const createdTopics = await Topic.insertMany(topics);
    console.log('✓ Created 5 sample topics');

    // Create sample debates
    console.log('Creating sample debates...');
    
    const debates = [
      {
        title: 'AI Regulation: Innovation vs Safety',
        description: 'A debate on whether government regulation of AI is necessary or harmful to innovation.',
        topic: createdTopics[0]._id,
        type: 'structured',
        creator: alice._id,
        status: 'active',
        participants: {
          for: [{ user: alice._id }],
          against: [{ user: bob._id }]
        },
        arguments: [
          {
            author: alice._id,
            content: 'Government regulation is essential to prevent AI systems from causing harm. Without proper oversight, we risk creating systems that could be biased, unsafe, or used maliciously.',
            side: 'for',
            score: 5
          },
          {
            author: bob._id,
            content: 'Excessive regulation will stifle innovation and put us behind other countries. The tech industry can self-regulate, and market forces will naturally eliminate harmful AI systems.',
            side: 'against',
            score: 3
          }
        ],
        statistics: { totalViews: 45 }
      },
      {
        title: 'Nuclear Energy: Clean Solution or Dangerous Risk?',
        description: 'An open discussion about nuclear energy as a climate change solution.',
        topic: createdTopics[1]._id,
        type: 'discussion',
        creator: bob._id,
        status: 'active',
        participants: {
          for: [{ user: bob._id }],
          against: [{ user: carol._id }]
        },
        arguments: [
          {
            author: bob._id,
            content: 'Nuclear energy produces virtually no carbon emissions and can provide reliable baseload power. Modern reactor designs are much safer than older generations.',
            side: 'for',
            score: 4
          },
          {
            author: carol._id,
            content: 'Nuclear accidents like Chernobyl and Fukushima show the catastrophic risks. Nuclear waste remains dangerous for thousands of years.',
            side: 'against',
            score: 4
          }
        ],
        statistics: { totalViews: 32 }
      },
      {
        title: 'Content Moderation: Free Speech vs Safety',
        description: 'Should social media platforms actively moderate user content?',
        topic: createdTopics[2]._id,
        type: 'discussion',
        creator: carol._id,
        status: 'active',
        participants: {
          for: [{ user: carol._id }],
          against: [{ user: alice._id }]
        },
        arguments: [
          {
            author: carol._id,
            content: 'Platforms have a responsibility to prevent the spread of misinformation and hate speech. Moderation protects vulnerable users.',
            side: 'for',
            score: 6
          },
          {
            author: alice._id,
            content: 'Heavy-handed moderation can suppress legitimate speech and create echo chambers. Users should be able to decide what content they see.',
            side: 'against',
            score: 5
          }
        ],
        statistics: { totalViews: 28 }
      }
    ];

    await Debate.insertMany(debates);
    console.log('✓ Created 3 sample debates');

    console.log('\n✅ Database seeded successfully!');
    console.log('\nSample accounts:');
    console.log('- alice@example.com / Password123!');
    console.log('- bob@example.com / Password123!');
    console.log('- carol@example.com / Password123! (moderator)');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

seedDatabase();