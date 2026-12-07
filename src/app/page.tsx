import { Navigation, Footer } from '@/components/layout';
import { Hero, Services, About, Contact } from '@/components/sections';
import { LatestPosts } from '@/components/blog';

export default function Home() {
  // One wrapping div so a client-side navigation here scrolls to the top (see BlogShell).
  return (
    <div>
      <Navigation />
      <main>
        <Hero />
        <Services />
        <About />
        <LatestPosts />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
