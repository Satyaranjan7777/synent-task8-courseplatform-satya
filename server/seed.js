const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');

dotenv.config();

const sampleCourses = [
  {
    title: 'Full-Stack React & Node.js Bootcamp',
    description:
      'Build production-ready web applications from scratch using React, Express, and MongoDB.',
    price: 1499,
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    category: 'Web Development',
    modules: [
      {
        title: 'React Fundamentals',
        lessons: [
          {
            title: 'Components, Props, and JSX',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_01',
            duration: '14:20',
          },
          {
            title: 'State and Lifecycle with Hooks',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_02',
            duration: '18:45',
          },
          {
            title: 'Client-Side Routing with React Router',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_03',
            duration: '16:10',
          },
        ],
      },
      {
        title: 'Node.js & Express APIs',
        lessons: [
          {
            title: 'Setting Up Express & Middleware',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_04',
            duration: '15:30',
          },
          {
            title: 'Connecting MongoDB with Mongoose',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_05',
            duration: '21:00',
          },
        ],
      },
    ],
  },
  {
    title: 'JavaScript Data Structures & Algorithms',
    description:
      'Master arrays, trees, graphs, dynamic programming, and interview problem-solving in JavaScript.',
    price: 999,
    thumbnail: 'https://img.youtube.com/vi/8hly31xKli0/hqdefault.jpg',
    category: 'Computer Science',
    modules: [
      {
        title: 'Linear Data Structures',
        lessons: [
          {
            title: 'Big-O Notation & Complexity Analysis',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_06',
            duration: '12:50',
          },
          {
            title: 'Linked Lists, Stacks, and Queues',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_07',
            duration: '22:15',
          },
        ],
      },
      {
        title: 'Trees & Graphs',
        lessons: [
          {
            title: 'Binary Search Trees & Traversals',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_08',
            duration: '19:40',
          },
          {
            title: 'Breadth-First & Depth-First Search',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_09',
            duration: '20:05',
          },
        ],
      },
    ],
  },
  {
    title: 'UI/UX Design Principles with Figma',
    description:
      'Learn wireframing, visual hierarchy, design systems, and interactive prototyping in Figma.',
    price: 799,
    thumbnail: 'https://img.youtube.com/vi/FTFaQWZBqQ8/hqdefault.jpg',
    category: 'Design',
    modules: [
      {
        title: 'Foundations of Visual Design',
        lessons: [
          {
            title: 'Typography, Color, and Spacing',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_10',
            duration: '13:45',
          },
          {
            title: 'Layout Grids & Responsive Constraints',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_11',
            duration: '17:20',
          },
        ],
      },
      {
        title: 'Components & Prototyping',
        lessons: [
          {
            title: 'Reusable Components & Variants',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_12',
            duration: '16:55',
          },
          {
            title: 'Interactive Flows & Handoff',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_13',
            duration: '14:10',
          },
        ],
      },
    ],
  },
  {
    title: 'Python for Data Analysis & Visualization',
    description:
      'Analyze real-world datasets using Python, Pandas, NumPy, and Matplotlib.',
    price: 0,
    thumbnail: 'https://img.youtube.com/vi/r-uOLxNrNk8/hqdefault.jpg',
    category: 'Data Science',
    modules: [
      {
        title: 'Data Wrangling with Pandas',
        lessons: [
          {
            title: 'Series, DataFrames, and Indexing',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_14',
            duration: '15:15',
          },
          {
            title: 'Cleaning Missing & Duplicate Data',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_15',
            duration: '18:00',
          },
          {
            title: 'Grouping and Aggregating Datasets',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_16',
            duration: '16:40',
          },
        ],
      },
      {
        title: 'Data Visualization',
        lessons: [
          {
            title: 'Line, Bar, and Scatter Plots in Matplotlib',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_17',
            duration: '14:30',
          },
          {
            title: 'Styling Charts for Reports',
            videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID_18',
            duration: '11:50',
          },
        ],
      },
    ],
  },
];

const seed = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
      process.exit(1);
    }

    const normalizedEmail = adminEmail.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);

      await User.create({
        name: 'Admin',
        email: normalizedEmail,
        password: hashedPassword,
        role: 'admin',
        isVerified: true,
      });
      console.log(`Admin user created: ${normalizedEmail}`);
    } else {
      console.log(`Admin user already exists: ${normalizedEmail}`);
    }

    let createdCount = 0;
    for (const courseData of sampleCourses) {
      const exists = await Course.findOne({ title: courseData.title });
      if (!exists) {
        await Course.create(courseData);
        createdCount += 1;
      }
    }

    console.log(`Seed complete. Inserted ${createdCount} new course(s).`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seed();
