import { IslandExperienceLoader } from '@/components/island/IslandExperienceLoader';
import { getPublicContent } from '@/lib/publicContent';
import { isPreviewRequest, type PageSearchParams } from '@/lib/publicPreview';
import type { CmsModalTab } from '@/store/useIslandStore';

export const dynamic = 'force-dynamic';

function parseTab(raw: unknown): CmsModalTab {
  if (raw === 'letters' || raw === 'quiz' || raw === 'plans') return raw;
  return null;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams?: PageSearchParams;
}) {
  const isPreview = await isPreviewRequest(searchParams);
  const content = await getPublicContent(isPreview);

  if (!content.unlocked && !content.preview) {
    return (
      <IslandExperienceLoader
        isLocked
        unlockIso={content.unlockIso}
      />
    );
  }

  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialTab = parseTab(resolvedParams?.tab);
  const initialFinale = resolvedParams?.finale === 'letters';

  return (
    <IslandExperienceLoader
      isLocked={false}
      isPreview={content.preview}
      initialTab={initialTab}
      initialFinale={initialFinale}
      finalMessage={content.site_settings?.final_message ?? null}
      birthdayMessage={content.site_settings?.birthday_message ?? null}
      letters={content.letters}
      quizQuestions={content.quiz_questions}
      plans={content.plans}
    />
  );
}
