import { Suspense } from 'react';
import { UsernameAuthForm } from '@/components/auth/UsernameAuthForm';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F3EC] px-4 py-10 text-[#26211B]">
      <Suspense
        fallback={
          <div className="h-72 w-full max-w-md animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70" />
        }
      >
        <UsernameAuthForm />
      </Suspense>
    </main>
  );
}
