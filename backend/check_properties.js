const mongoose = require('mongoose');
const Property = require('./models/Property');

mongoose.connect("mongodb://localhost:27017/rentease")
    .then(async () => {
        const count = await Property.countDocuments();
        const liveCount = await Property.countDocuments({ status: 'LIVE' });
        const properties = await Property.find({ status: 'LIVE' }).limit(5);
        console.log(`Total Properties: ${count}`);
        console.log(`LIVE Properties: ${liveCount}`);
        console.log('Sample LIVE Properties:', JSON.stringify(properties, null, 2));
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
