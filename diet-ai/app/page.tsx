import Link from 'next/link';

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-[#0D0D0F] flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="inline-block bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-6">
          Science-grounded · AI-personalised
        </div>
        <h1 className="text-5xl font-extrabold text-white mb-4 leading-tight">
          Diet<span className="text-green-400">AI</span>
        </h1>
        <p className="text-gray-400 text-lg mb-10 leading-relaxed">
          Your body stats. Your goal. A personalised diet plan built on precise nutrition science and AI.
        </p>
        <div className="flex justify-center">
          <Link
            href="/login"
            className="bg-green-500 hover:bg-green-400 text-black font-semibold px-10 py-3 rounded-xl transition-colors text-lg"
          >
            Get Started
          </Link>
        </div>
      </div>
      <p className="text-gray-600 text-xs mt-16">Powered by AI · Built for real goals</p>
    </main>
  );
}
