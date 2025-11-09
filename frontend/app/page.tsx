'use client';

import Link from 'next/link';
import {
  SparklesIcon,
  LightBulbIcon,
  ChartBarIcon,
  RocketLaunchIcon,
  DocumentTextIcon,
  UsersIcon
} from '@heroicons/react/24/outline';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in">
              Your AI <span className="text-primary-600">Co-Founder</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto animate-slide-up">
              The comprehensive platform that empowers solo founders to become
              the first to reach unicorn status with AI-powered insights
            </p>
            <div className="flex gap-4 justify-center animate-slide-up">
              <Link
                href="/register"
                className="px-8 py-4 bg-primary-600 text-white rounded-lg font-semibold text-lg hover:bg-primary-700 transition-colors shadow-lg hover:shadow-xl"
              >
                Get Started Free
              </Link>
              <Link
                href="/login"
                className="px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold text-lg hover:bg-gray-50 transition-colors border-2 border-primary-600"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h2 className="text-4xl font-bold text-center mb-16">
          Everything You Need to Build Your Unicorn
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<LightBulbIcon className="w-8 h-8" />}
            title="Idea Exploration"
            description="AI-powered brainstorming and validation to refine your startup ideas"
          />
          <FeatureCard
            icon={<DocumentTextIcon className="w-8 h-8" />}
            title="Business Planning"
            description="Create comprehensive business plans with AI assistance"
          />
          <FeatureCard
            icon={<ChartBarIcon className="w-8 h-8" />}
            title="Cap Table Management"
            description="Track equity, manage investors, and model dilution scenarios"
          />
          <FeatureCard
            icon={<SparklesIcon className="w-8 h-8" />}
            title="Market Analysis"
            description="Deep market insights and competitive analysis powered by AI"
          />
          <FeatureCard
            icon={<RocketLaunchIcon className="w-8 h-8" />}
            title="Exit Strategy"
            description="Plan your path to acquisition or IPO with strategic guidance"
          />
          <FeatureCard
            icon={<UsersIcon className="w-8 h-8" />}
            title="Team Collaboration"
            description="Seamlessly work with your team and share insights"
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Build the Next Unicorn?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of founders using AI to accelerate their startup journey
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg"
          >
            Start Your Journey Today
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            &copy; 2024 AI Startup. Built for founders, by founders.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-100">
      <div className="text-primary-600 mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
