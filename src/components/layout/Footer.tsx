'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';
import { Container } from '@/components/ui';
import { BUSINESS, EVENTS_PATH, GLOSSARY_PATH, LOCAL_PATH, SAME_AS, TOOLS_PATH } from '@/lib/site';

const socialLinks = [
  { name: 'Appropos on GitHub', icon: Github, href: SAME_AS.github },
  { name: 'Appropos on X', icon: Twitter, href: SAME_AS.x },
  { name: 'Jeff Pelton on LinkedIn', icon: Linkedin, href: BUSINESS.founder.linkedin },
  { name: 'Email Appropos', icon: Mail, href: `mailto:${BUSINESS.email}` },
];

// Absolute hrefs so the links work from every page (smooth-scrolled on the home page,
// client-side navigations elsewhere).
const footerLinks = [
  { name: 'Services', href: '/#services' },
  { name: 'About', href: '/#about' },
  { name: 'Contact', href: '/#contact' },
  { name: 'Blog', href: '/blog/' },
  { name: 'Glossary', href: GLOSSARY_PATH },
  { name: 'Free tools', href: TOOLS_PATH },
  { name: 'Events', href: EVENTS_PATH },
  { name: "Coeur d'Alene", href: LOCAL_PATH },
];

// next/link with framer-motion props, so internal links navigate client-side.
const MotionLink = motion.create(Link);

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const isHome = usePathname() === '/';

  return (
    <footer className="bg-background-secondary border-t border-border py-12">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Logo and Copyright */}
          <div className="text-center md:text-left">
            <MotionLink
              href="/"
              onClick={(e) => {
                if (!isHome) return;
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xl font-bold gradient-text cursor-pointer inline-block"
              whileHover={{ scale: 1.05 }}
            >
              Appropos
            </MotionLink>
            <p className="text-foreground-secondary text-sm mt-2">
              © {currentYear} Appropos. All rights reserved.
            </p>
          </div>

          {/* Footer Links */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <MotionLink
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  if (!isHome || !link.href.startsWith('/#')) return;
                  const element = document.querySelector(link.href.slice(1));
                  if (element) {
                    e.preventDefault();
                    element.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="whitespace-nowrap text-foreground-secondary hover:text-foreground text-sm transition-colors duration-200"
                whileHover={{ y: -2 }}
              >
                {link.name}
              </MotionLink>
            ))}
          </div>

          {/* Social Links */}
          <div className="flex justify-center md:justify-end gap-4">
            {socialLinks.map((social) => (
              <motion.a
                key={social.name}
                href={social.href}
                aria-label={social.name}
                className="text-foreground-secondary hover:text-primary p-2 rounded-lg hover:bg-card transition-all duration-200"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <social.icon size={20} />
              </motion.a>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-border text-center">
          <p className="text-foreground-secondary text-xs">
            AI agents and custom software, built in Coeur d&apos;Alene, Idaho.
          </p>
        </div>
      </Container>
    </footer>
  );
}
