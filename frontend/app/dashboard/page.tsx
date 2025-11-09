'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useCompanyStore } from '@/lib/store';
import { companies } from '@/lib/api';
import {
  LightBulbIcon,
  DocumentTextIcon,
  ChartBarIcon,
  RocketLaunchIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { companies: companyList, setCompanies, setCurrentCompany } = useCompanyStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    loadCompanies();
  }, [isAuthenticated]);

  const loadCompanies = async () => {
    try {
      const response = await companies.getAll();
      setCompanies(response.data.data.companies);
    } catch (error) {
      console.error('Failed to load companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = () => {
    router.push('/dashboard/companies/new');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.firstName}!
            </h1>
            <button
              onClick={() => useAuthStore.getState().logout()}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {companyList.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Let's start your startup journey
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Create your first company to begin exploring ideas with your AI co-founder
            </p>
            <button
              onClick={handleCreateCompany}
              className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              Create Your First Company
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Companies</h2>
                <button
                  onClick={handleCreateCompany}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  New Company
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {companyList.map((company: any) => (
                  <div
                    key={company.id}
                    onClick={() => {
                      setCurrentCompany(company);
                      router.push(`/dashboard/companies/${company.id}`);
                    }}
                    className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
                  >
                    <h3 className="text-xl font-semibold mb-2">{company.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {company.description || 'No description'}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{company.industry || 'No industry'}</span>
                      <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded">
                        {company.stage || 'IDEA'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
              <QuickAction
                icon={<LightBulbIcon className="w-8 h-8" />}
                title="Explore Ideas"
                description="Brainstorm and validate with AI"
                onClick={() => router.push('/dashboard/ai/explore')}
              />
              <QuickAction
                icon={<DocumentTextIcon className="w-8 h-8" />}
                title="Business Plan"
                description="Build your business plan"
                onClick={() => router.push('/dashboard/business-plan')}
              />
              <QuickAction
                icon={<ChartBarIcon className="w-8 h-8" />}
                title="Cap Table"
                description="Manage equity and investors"
                onClick={() => router.push('/dashboard/cap-table')}
              />
              <QuickAction
                icon={<RocketLaunchIcon className="w-8 h-8" />}
                title="Exit Strategy"
                description="Plan your exit path"
                onClick={() => router.push('/dashboard/exit-strategy')}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function QuickAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
    >
      <div className="text-primary-600 mb-3">{icon}</div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}
