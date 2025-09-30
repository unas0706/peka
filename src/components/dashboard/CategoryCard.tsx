'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { GameCategory } from '@/lib/types';

interface CategoryCardProps {
  name: GameCategory;
  icon: React.ReactNode;
  description: string;
}

export function CategoryCard({ name, icon, description }: CategoryCardProps) {
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  const imageData = PlaceHolderImages.find(img => img.id === slug);

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
      {imageData && (
        <div className="relative h-48 w-full">
          <Image
            src={imageData.imageUrl}
            alt={imageData.description}
            data-ai-hint={imageData.imageHint}
            fill
            className="object-cover"
          />
        </div>
      )}
      <CardHeader className="flex-row items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <CardTitle className="font-headline text-2xl">{name}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow"></CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-primary/90 hover:bg-primary text-primary-foreground">
          <Link href={`/games/${slug}`}>
            View Games <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
