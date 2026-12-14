import React from 'react';
import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '../components/bh/Layout';

export const NotFoundPage: React.FC = () => {
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <p className="font-mono text-sm font-bold text-[#0369A8] dark:text-sky-400">404</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16183D] dark:text-white">
          Page not found
        </h1>
        <p className="text-slate-600 dark:text-slate-300">
          The page you are looking for has moved or does not exist. Explore Hutu Crest Estate or
          return to the BH Properties Ltd home page.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="min-h-[46px] px-5 rounded-xl bg-[#2E3192] hover:bg-[#232675] text-white font-semibold text-sm inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/developments/hutu-crest-estate"
            className="min-h-[46px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm inline-flex items-center"
          >
            Explore Hutu Crest Estate
          </Link>
        </div>
      </div>
    </Layout>
  );
};
