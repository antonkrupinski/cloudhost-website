import Link from 'next/link';
import { getSession } from '../../lib/auth';

export default async function Dashboard() {
  const session = await getSession();
  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white cool-card">
        <h1 className="text-4xl font-bold mb-6">CloudHost Dashboard</h1>
        <p className="mb-8 text-lg max-w-xl text-center">
          Please log in with Discord to access your dashboard.
        </p>
        <a href="/api/auth/signin">
          <button className="px-6 py-3 cool-btn">Login with Discord</button>
        </a>
      </main>
    );
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white cool-card">
      <h1 className="text-4xl font-bold mb-6">CloudHost Dashboard</h1>
      <p className="mb-8 text-lg max-w-xl text-center">
        Welcome, {session.user?.name || 'user'}! Here you can manage your servers and account.
      </p>
      <div className="flex gap-4 mb-8">
        <a href="https://discord.gg/tvy8Mtz4Ru" target="_blank" rel="noopener noreferrer">
          <button className="px-6 py-3 cool-btn" style={{background: 'linear-gradient(90deg,#ffe259,#ffa751)'}}>Buy Premium</button>
        </a>
        <Link href="/dashboard/create-server">
          <button className="px-6 py-3 cool-btn">Create Server</button>
        </Link>
      </div>
      <div className="w-full max-w-2xl bg-gray-800 p-6 cool-card">
        <h2 className="text-2xl font-semibold mb-4">Your Servers</h2>
        <p className="text-gray-300">No servers yet. Click 'Create Server' to get started!</p>
      </div>
    </main>
  );
}
