import { Navigation, Footer } from '@/components/layout';
import { Hero, Services, About, Contact } from '@/components/sections';
import { LatestPosts } from '@/components/blog';

export default function Home() {
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <Services />
        <About />
        <LatestPosts />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
