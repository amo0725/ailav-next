import { Suspense } from 'react';
import { getContent } from '@/lib/content';
import EditorSkeleton from '@/components/admin/EditorSkeleton';
import SiteEditor from './SiteEditor';

export default function SitePage() {
  return (
    <>
      <div className="adm-head">
        <p className="adm-crumb">Content · Site</p>
        <h1 className="adm-title">網站資訊</h1>
        <p className="adm-subtitle">主標語、SEO 描述與社群連結。</p>
      </div>
      <Suspense fallback={<EditorSkeleton />}>
        <SiteEditorLoader />
      </Suspense>
    </>
  );
}

async function SiteEditorLoader() {
  const content = await getContent();
  return <SiteEditor key={content.version} initial={content.site} />;
}
