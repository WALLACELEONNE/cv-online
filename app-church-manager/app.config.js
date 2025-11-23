require('dotenv').config({ path: '.env.local' });

module.exports = ({ config }) => ({
    ...config,
    extra: {
        clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY,
    },
});
