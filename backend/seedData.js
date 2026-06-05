const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Property = require('./models/Property');

// Connect to DB
mongoose.connect('mongodb://localhost:27017/rentease')
    .then(() => console.log('MongoDB Connected for Seeding'))
    .catch(err => console.log(err));

const seed = async () => {
    try {
        console.log("Cleaning database...");
        await User.deleteMany({});
        await Property.deleteMany({});

        console.log("Seeding Users...");

        // Helper to hash password
        const hashPass = async (pass) => await bcrypt.hash(pass, 10);

        const users = [
            // AGENTS (From Screenshot 1)
            { username: "Amit Mishra", email: "amit.homekey@gmail.com", phone: "9810000000", agency: "HomeKey", role: "agent", password: await hashPass("Amit@123") },
            { username: "Rakesh M", email: "rakesh.primespace@gmail.com", phone: "9820000000", agency: "Prime Space", role: "agent", password: await hashPass("Rakesh@123") },
            { username: "Suresh Y", email: "suresh.urbannest@gmail.com", phone: "7080000000", agency: "UrbanNest", role: "agent", password: await hashPass("Suresh@123") },
            { username: "Neha Kapur", email: "neha.saferent@gmail.com", phone: "9900000000", agency: "SafeRent", role: "agent", password: await hashPass("Neha@123") },
            { username: "Vikas Singh", email: "vikas.metro@gmail.com", phone: "9770000000", agency: "Metro Home", role: "agent", password: await hashPass("Vikas@123") },
            { username: "Pankaj M", email: "pankaj.elite@gmail.com", phone: "9870000000", agency: "Elite Rent", role: "agent", password: await hashPass("Pankaj@123") },
            { username: "Ankit V", email: "ankit.quick@gmail.com", phone: "9810000001", agency: "QuickLease", role: "agent", password: await hashPass("Ankit@123") },
            { username: "Rajesh P", email: "rajesh.south@gmail.com", phone: "9850000000", agency: "SouthSide", role: "agent", password: await hashPass("Rajesh@123") },
            { username: "Manoj P", email: "manoj.west@gmail.com", phone: "9830000000", agency: "WestEnd", role: "agent", password: await hashPass("Manoj@123") },
            { username: "Kunal J", email: "kunal.easy@gmail.com", phone: "9870000002", agency: "EasyStay", role: "agent", password: await hashPass("Kunal@123") },

            // TENANTS (From Screenshot 2)
            { username: "Priyal Para", email: "priyal@gmail.com", phone: "7980000001", role: "tenant", password: await hashPass("Priyal@123") },
            { username: "Kavya", email: "kavya12@gmail.com", phone: "9080000001", role: "tenant", password: await hashPass("Kavya@123") },
            { username: "Nidhika", email: "nidhika@gmail.com", phone: "7010000001", role: "tenant", password: await hashPass("Nidhika@123") },
            { username: "Ayushi Le", email: "ayushi.len@gmail.com", phone: "8850000001", role: "tenant", password: await hashPass("Ayushi@123") },
            { username: "Sakshi Par", email: "sakshi190@gmail.com", phone: "9820000002", role: "tenant", password: await hashPass("Sakshi@123") },
            { username: "Arya", email: "arya.jhc@gmail.com", phone: "8480000001", role: "tenant", password: await hashPass("Arya@123") },
            { username: "Sonali", email: "hoogg@gmail.com", phone: "8670000001", role: "tenant", password: await hashPass("Sonali@123") },
            { username: "Shreya De", email: "deshmukh@gmail.com", phone: "7710000001", role: "tenant", password: await hashPass("Shreya@123") },
            { username: "Pradnya", email: "sapnapart@gmail.com", phone: "9970000001", role: "tenant", password: await hashPass("Pradnya@123") },
            { username: "Isha Nalav", email: "nalawade@gmail.com", phone: "8880000001", role: "tenant", password: await hashPass("Isha@123") },

            // OWNERS (From Screenshot 3)
            { username: "Myth Diso", email: "myth@gmail.com", phone: "7980000002", role: "owner", password: await hashPass("Myth@123") },
            { username: "Sahil Desai", email: "sahil45@gmail.com", phone: "7980000003", role: "owner", password: await hashPass("Sahil@123") },
            { username: "Pramod La", email: "pramod@gmail.com", phone: "9220000001", role: "owner", password: await hashPass("Pramod@123") },
            { username: "Purv Mai", email: "purv@gmail.com", phone: "9220000002", role: "owner", password: await hashPass("Purv@123") },
            { username: "Laxman", email: "laxman1@gmail.com", phone: "9220000003", role: "owner", password: await hashPass("Laxman@123") },
            { username: "Shardul D", email: "dalvishard@gmail.com", phone: "8930000001", role: "owner", password: await hashPass("Shardul@123") },
            { username: "Rohan Pat", email: "rohanpati@gmail.com", phone: "8360000001", role: "owner", password: await hashPass("Rohan@123") },
            { username: "Hemant D", email: "hemantde@gmail.com", phone: "9970000002", role: "owner", password: await hashPass("Hemant@123") },
            { username: "Dinesh Pa", email: "dinesh.p@gmail.com", phone: "9240000001", role: "owner", password: await hashPass("Dinesh@123") },
            { username: "Swayam B", email: "swayam2@gmail.com", phone: "9980000001", role: "owner", password: await hashPass("Swayam@123") },

            // ADMIN
            { username: "Admin User", email: "admin@rentease.com", phone: "0000000000", role: "admin", password: await hashPass("admin123") }
        ];

        const createdUsers = await User.insertMany(users);
        console.log(`${createdUsers.length} Users Created.`);

        // Separate Agents for Property Assignment
        const agents = createdUsers.filter(u => u.role === 'agent');
        const owners = createdUsers.filter(u => u.role === 'owner');

        console.log("Seeding Properties...");

        const propertyTypes = ['Apartment', 'PG / Hostel', 'Independent House'];
        const cities = ['Mumbai', 'Pune', 'Bangalore', 'Delhi', 'Noida', 'Gurgaon', 'Indore', 'Ahmedabad', 'Jaipur', 'Chandigarh'];
        const locations = {
            'Mumbai': ['Bandra', 'Andheri', 'Powai', 'Dadars', 'Juhu'],
            'Pune': ['Viman Nagar', 'Koregaon Park', 'Baner', 'Hinjewadi'],
            'Bangalore': ['Whitefield', 'Indiranagar', 'Koramangala'],
            'Delhi': ['Saket', 'Vasant Kunj', 'Dwarka'],
            'Noida': ['Sector 62', 'Sector 18'],
            'Gurgaon': ['Cyber City', 'Sector 56'],
            'Indore': ['Vijay Nagar', 'Palasia'],
            'Ahmedabad': ['Satellite', 'Vastrapur'],
            'Jaipur': ['Malviya Nagar', 'Vaishali Nagar'],
            'Chandigarh': ['Sector 17', 'Sector 35']
        };
        // Real HD Property Images from Unsplash
        const propertyImages = [
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80', // Modern Apartment
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80', // Living Room
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80', // Cozy Apartment
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80', // Luxury Villa
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80', // Modern House
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80', // House Exterior
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80', // Dream Home
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80', // Interior Design
            'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80', // Bedroom
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80'  // Mansion
        ];

        const properties = [];

        for (let i = 0; i < 50; i++) {
            const city = cities[Math.floor(Math.random() * cities.length)];
            const locationList = locations[city] || ['City Center'];
            const location = locationList[Math.floor(Math.random() * locationList.length)];
            const type = propertyTypes[Math.floor(Math.random() * propertyTypes.length)];
            const bhk = type === 'PG / Hostel' ? 0 : Math.floor(Math.random() * 3) + 1;
            const price = type === 'PG / Hostel' ? (5000 + Math.random() * 10000) : (15000 + Math.random() * 60000);

            // Randomly Assign Agent
            const assignedAgent = agents[Math.floor(Math.random() * agents.length)];
            // Randomly Assign Owner (for reference)
            const assignedOwner = owners[Math.floor(Math.random() * owners.length)];

            properties.push({
                title: `${bhk > 0 ? bhk + 'BHK ' : ''}${type} in ${location}, ${city}`,
                description: `A beautiful ${type.toLowerCase()} located in the heart of ${location}. Close to amenities. Perfect for families or professionals.`,
                price: Math.floor(price / 500) * 500, // Round to nearest 500
                location: location,
                city: city,
                type: type,
                bhk: bhk,
                bathrooms: Math.max(1, Math.floor(bhk)),
                furnishing: ['Furnished', 'Semi-Furnished', 'Unfurnished'][Math.floor(Math.random() * 3)],
                size: 500 + (bhk * 400),
                status: 'LIVE',
                amenities: ['Wifi', 'Parking', 'Gym', 'AC'].sort(() => 0.5 - Math.random()).slice(0, 3),
                images: [propertyImages[i % propertyImages.length]], // Real HD images
                owner: assignedOwner._id,
                agent: assignedAgent._id,
                agentStatus: 'ACCEPTED',
                available: true,
                views: Math.floor(Math.random() * 100),
                createdAt: new Date()
            });
        }

        await Property.insertMany(properties);
        console.log(`${properties.length} Properties Created.`);

        console.log("Seeding Completed Successfully!");
        process.exit();

    } catch (err) {
        console.error("Seeding Error:", err);
        process.exit(1);
    }
};

seed();
