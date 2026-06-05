const mongoose = require('mongoose');
const Property = require('./models/Property');
const User = require('./models/User');
require('dotenv').config();

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    const agent = await User.findOne({ email: 'homekey@gmail.com' });
    if (!agent) {
        console.log('Agent homekey@gmail.com not found');
        process.exit();
    }
    const props = await Property.find({ agent: agent._id });
    console.log(`Found ${props.length} properties for ${agent.username}:`);
    props.forEach(p => {
        console.log(`- ${p.title}: status=${p.status}, agentStatus=${p.agentStatus}, owner=${p.owner}`);
    });
    process.exit();
}
check();
