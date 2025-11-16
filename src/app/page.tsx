import { Header } from '@/components/header';
import { Dashboard } from '@/components/dashboard';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === 'hero-banner');

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <section className="relative mb-12 h-80 w-full overflow-hidden rounded-xl shadow-lg">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-4 text-center">
            <h1 className="font-headline text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              Know Your Impact
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-primary-foreground md:text-xl">
              Calculate, predict, and reduce your carbon footprint with
              EcoPredict. Start your journey towards a sustainable lifestyle
              today.
            </p>
          </div>
        </section>

        <Dashboard />
      </main>
      <footer className="mt-12 w-full border-t py-6">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} EcoPredict. Climate Action for a
            better future.
          </p>
        </div>
      </footer>
    </div>
  );
}
