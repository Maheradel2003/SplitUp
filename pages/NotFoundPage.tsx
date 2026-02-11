
import React from 'react';
import { Link } from 'react-router-dom';
import PageWrapper from '../components/common/PageWrapper';
import Button from '../components/common/Button';

const NotFoundPage: React.FC = () => {
  return (
    <PageWrapper>
      <div className="text-center py-20">
        <h1 className="text-6xl font-bold text-brand-primary">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-slate-800">Page Not Found</h2>
        <p className="mt-2 text-slate-500">Sorry, the page you are looking for does not exist.</p>
        <div className="mt-8">
          <Link to="/">
            <Button>Go to Home</Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
};

export default NotFoundPage;
