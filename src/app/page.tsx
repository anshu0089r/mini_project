import Image from 'next/image';
import { Header } from '@/components/header';
import { Dashboard } from '@/components/dashboard';
import { AlternativeFinder } from '@/components/alternative-finder';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        {/* Hero Section */}
        <section className="relative mb-12 h-96 w-full overflow-hidden rounded-2xl shadow-2xl">
          <Image
            src="https://images.unsplash.com/photo-1476231682828-37e571bc172f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxkZWVwJTIwZm9yZXN0fGVufDB8fHx8MTc2MzM4MTU4Mnww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="A lush green valley with mountains in the background, representing nature and sustainability."
            fill
            className="object-cover"
            data-ai-hint="deep forest"
            priority
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 p-4 text-center">
            <h1 className="font-headline text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              Know Your Impact
            </h1>
            <p className="mt-4 max-w-2xl font-body text-lg text-primary-foreground md:text-xl">
              Calculate, predict, and reduce your carbon footprint with
              EcoPredict. Start your journey towards a sustainable lifestyle
              today.
            </p>
          </div>
        </section>

        <Dashboard />

        <section className="mt-16">
          <AlternativeFinder />
        </section>
      </main>
      <footer className="mt-16 w-full border-t bg-card py-8">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>© 2025 EcoPredict. Climate Action for a better future.</p>
        </div>
      </footer>
    </div>
  );
}
