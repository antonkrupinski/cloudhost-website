import DiscordProvider from 'next-auth/providers/discord';

const authOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async session({ session, token, user }) {
      // Add custom session properties here
      return session;
    },
  },
};

export default authOptions;
