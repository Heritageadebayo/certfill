'use client';

import Image from 'next/image';
import thinktech from '@/public/thinktechLogo.svg';
import cert from '@/public/images/certImage.svg';
import logo from '@/public/certLogoWithText.svg';
import React, { Suspense } from 'react';
import { layoutAsideDescription } from './data';
import { cn } from '@/utils/utils';
import { AppContext } from '@/service/context';
import Link from 'next/link';
import { LoadingAtom } from '@/components/atom/loading';

const DownloadPage = () => {
     const { id } = useParams();
  const app = React.useContext(AppContext);
  if (!app.user?.user) {
    return <LoadingAtom />;
  }
  if (!app.user?.user?.username) {
    return (
      <div>
        <p className="text-red-500">Error: {'You have not completed your profile'}</p>
        <Link href={'/admin/profile'}>
          <Button>Go to profile</Button>
        </Link>
      </div>
    );
  return <div>DownloadPage</div>;
};

export default DownloadPage;
