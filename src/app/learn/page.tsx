import { redirect } from "next/navigation";

interface LearnRedirectPageProps {
  searchParams: Promise<{ moduleId?: string }>;
}

export default async function LearnRedirectPage({
  searchParams,
}: LearnRedirectPageProps) {
  const params = await searchParams;
  if (params.moduleId) {
    redirect(`/belajar?moduleId=${encodeURIComponent(params.moduleId)}`);
  }
  redirect("/belajar");
}

