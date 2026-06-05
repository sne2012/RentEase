const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Property = require('./models/Property');
require('dotenv').config();

const seedFlow = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // 1. Create/Find Owner: Sahil
        let owner = await User.findOne({ email: 'sahil@owner.com' });
        if (!owner) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('password123', salt);
            owner = new User({
                username: 'Sahil',
                email: 'sahil@owner.com',
                password: hashedPassword,
                role: 'owner',
                status: 'active'
            });
            await owner.save();
            console.log('Owner Sahil created');
        }

        // 2. Find Agent: Amit Mishra (whom the user is currently using)
        // Note: The user said "Amit Shah" but is logged in as "Amit Mishra"
        let agent = await User.findOne({ email: 'homekey@gmail.com' });

        // If not found, fallback to Amit Shah or create him
        if (!agent) {
            agent = await User.findOne({ email: 'amit@agent.com' });
        }

        if (!agent) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('password123', salt);
            agent = new User({
                username: 'Amit Shah',
                email: 'amit@agent.com',
                password: hashedPassword,
                role: 'agent',
                status: 'active',
                agentStatus: 'ACTIVE',
                agencyName: 'Shah Real Estate'
            });
            await agent.save();
            console.log('Agent Amit Shah created');
        }

        console.log(`Using Agent: ${agent.username} (${agent.email})`);

        // 3. Create Property: Antilla Annex
        // Set agentStatus to PENDING so it shows in the "Assignments" tab
        const propertyData = {
            title: 'Antilla Annex',
            description: 'Luxury annex near the famous Antilla. Sea facing, 50th floor.',
            price: 500000,
            location: 'Altamount Road',
            city: 'Mumbai',
            type: 'Apartment',
            bhk: 5,
            bathrooms: 6,
            furnishing: 'Furnished',
            size: 8000,
            status: 'DRAFT',
            amenities: ['Helipad', 'Swimming Pool', 'Gym', 'Spa', 'Concierge'],
            owner: owner._id,
            agent: agent._id,
            agentStatus: 'PENDING', // Key: Show in Assignments tab
            available: true,
            images: ['https://images.unsplash.com/photo-1600596542815-2a4d9f875c59?auto=format&fit=crop&w=800&q=80']
        };

        // Upsert property
        await Property.findOneAndUpdate(
            { title: 'Antilla Annex' },
            propertyData,
            { upsert: true, new: true }
        );

        console.log(`Property 'Antilla Annex' created/updated for ${agent.username} with status PENDING`);

        // 4. Create Second Property: Skyline Penthouse
        const propertyData2 = {
            title: 'Skyline Penthouse',
            description: 'Breathtaking 270-degree views of the Mumbai skyline. Private infinity pool and elevator.',
            price: 750000,
            location: 'Worli',
            city: 'Mumbai',
            type: 'Penthouse',
            bhk: 6,
            bathrooms: 7,
            furnishing: 'Fully Furnished',
            size: 12000,
            status: 'DRAFT',
            amenities: ['Private Pool', 'Gym', 'Home Theater', 'Automation', 'Butler Service'],
            owner: owner._id,
            agent: agent._id,
            agentStatus: 'PENDING',
            available: true,
            images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80']
        };

        await Property.findOneAndUpdate(
            { title: 'Skyline Penthouse' },
            propertyData2,
            { upsert: true, new: true }
        );

        console.log(`Property 'Skyline Penthouse' created/updated for ${agent.username} with status PENDING`);
        console.log('SEEDING COMPLETE');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedFlow();
