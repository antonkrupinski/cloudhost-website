import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white cool-card">
      <h1 className="text-5xl font-bold mb-6">CloudHost</h1>
      <p className="mb-8 text-lg max-w-xl text-center">
        Host anything, from Discord bots to Minecraft servers. Simple, powerful, and managed in the cloud.
      </p>
      <div className="flex gap-4">
        <Link href="/dashboard">
          <button className="px-6 py-3 cool-btn">Get Started</button>
        </Link>
        <Link href="/dashboard">
          <button className="px-6 py-3 cool-btn" style={{background: 'linear-gradient(90deg,#ffe259,#ffa751)'}}>Dashboard</button>
        </Link>
      </div>
    </main>
  );
}
// ...existing code...
