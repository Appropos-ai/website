'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Section, Card } from '@/components/ui';
import { getTopic, topicPath } from '@/lib/blog-topics';
import { SERVICE_GROUPS } from '@/lib/services';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export default function Services() {
  return (
    <Section id="services" background="secondary">
      <div className="text-center mb-16">
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-primary font-medium mb-4 block"
        >
          Our Services
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
        >
          What We <span className="gradient-text">Offer</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-foreground-secondary max-w-2xl mx-auto"
        >
          We build AI agents and automation, custom software and apps, and run AI-assisted
          marketing for businesses, from first plan to launch and support.
        </motion.p>
      </div>

      <div className="space-y-20">
        {SERVICE_GROUPS.map((group) => (
          <div key={group.id} id={group.id} className="scroll-mt-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h3 className="text-2xl sm:text-3xl font-bold mb-3">{group.title}</h3>
              <p className="text-foreground-secondary max-w-3xl">{group.intro}</p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {group.services.map((service) => (
                <motion.div key={service.title} variants={itemVariants}>
                  <Card glow="primary" className="h-full">
                    <div className="flex flex-col h-full">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                        <service.icon className="w-6 h-6 text-primary" />
                      </div>
                      <h4 className="text-xl font-semibold mb-3">{service.title}</h4>
                      <p className="text-foreground-secondary flex-grow">
                        {service.description}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            <p className="mt-6 text-sm text-foreground-secondary">
              <span className="font-medium text-foreground">Read more on the blog:</span>{' '}
              {group.hubs.map((slug, i) => (
                <span key={slug}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  <Link
                    href={topicPath(slug)}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    {getTopic(slug)?.name}
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
