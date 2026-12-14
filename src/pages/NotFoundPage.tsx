import React from 'react';
import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '../components/bh/Layout';

export const NotFoundPage: React.FC = () => {
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-5">
        <p className="text-sm font-bold text-[#9E7430] dark:text-[#B8893B] tracking-widest tabular-nums">
          404
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
          Page not found
        </h1>
        <p className="text-base text-[#4A5568] dark:text-slate-300 leading-relaxed">
          The page you are looking for has moved or does not exist. Explore Hutu Crest Estate or
          return to the BH Properties Ltd home page.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="min-h-[48px] px-6 rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-base inline-flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/developments/hutu-crest-estate"
            className="min-h-[48px] px-6 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] font-semibold text-base inline-flex items-center hover:border-[#B8893B] transition"
          >
            Explore Hutu Crest Estate
          </Link>
        </div>
      </div>
    </Layout>
  );
};
