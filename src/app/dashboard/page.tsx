'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { CategoryCard } from '@/components/dashboard/CategoryCard';
import { GameCategory } from '@/lib/types';
import { Loader2, ListMinus, Workflow } from 'lucide-react';
import { SpadeIcon } from '@/components/icons/SpadeIcon';

const categories: { name: GameCategory; icon: React.ReactNode; description: string }[] = [
  { name: 'Least Count', icon: <ListMinus className="h-8 w-8" />, description: 'The classic game of minimizing points.' },
  { name: 'Sequence', icon: <Workflow className="h-8 w-8" />, description: 'Form rows, columns, or diagonals.' },
  { name: 'Spades', icon: <SpadeIcon className="h-8 w-8" />, description: 'A trick-taking game of strategy.' },
];

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container py-8">
          <h1 className="mb-2 font-headline text-3xl font-bold">Welcome, {user.username}!</h1>
          <p className="mb-8 text-lg text-muted-foreground">Select a game category to start playing.</p>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.name}
                name={category.name}
                icon={category.icon}
                description={category.description}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
