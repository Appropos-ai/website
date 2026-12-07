'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, MapPin, User } from 'lucide-react';
import { Section } from '@/components/ui';
import { BUSINESS, LOCAL_PATH } from '@/lib/site';

const highlights = [
  'Transparent communication',
  'Post-launch support',
  'Modern tech stack',
];

const facts = [
  {
    icon: User,
    title: 'Founded by Jeff Pelton',
    description:
      'You work with Jeff directly, from the first call through launch and support.',
  },
  {
    icon: MapPin,
    title: "Coeur d'Alene, Idaho",
    description:
      'Meet in person around the Inland Northwest, or work together over video from anywhere.',
  },
];

export default function About() {
  return (
    <Section id="about">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Left Content */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-medium mb-4 block"
          >
            About Appropos
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
          >
            A small studio for <span className="gradient-text">AI and software</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-foreground-secondary mb-6 text-lg"
          >
            Appropos is {BUSINESS.founder.name}&apos;s software studio. We build AI agents,
            automations and custom web and mobile apps that fit the way a business
            already works.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="text-foreground-secondary mb-8"
          >
            We&apos;re based in{' '}
            <Link href={LOCAL_PATH} className="text-primary hover:underline">
              Coeur d&apos;Alene, Idaho
            </Link>
            , and work with clients across the
            Inland Northwest and remotely.
          </motion.p>

          {/* Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {highlights.map((highlight) => (
              <div key={highlight} className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-sm text-foreground-secondary">{highlight}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Content - Facts */}
        <div className="space-y-6">
          {facts.map((fact, index) => (
            <motion.div
              key={fact.title}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-card border border-border rounded-2xl p-6 hover:bg-card-hover hover:border-border-hover transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                  <fact.icon className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">{fact.title}</h3>
                  <p className="text-foreground-secondary">{fact.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
