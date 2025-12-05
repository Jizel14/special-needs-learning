'use client';

import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, Brain, Heart, Users, ArrowRight, Sparkles, BookOpen, Award, Target } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ParticleBackground } from '@/components/animations/ParticleBackground';

export default function Home() {
  const { t, i18n } = useTranslation();
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar');
  };

  const features = [
    {
      icon: Brain,
      title: t('home.features.personalized'),
      description: 'Adaptive learning paths tailored to each child\'s needs',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Sparkles,
      title: t('home.features.ai'),
      description: 'Advanced AI analysis for progress tracking and insights',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Heart,
      title: t('home.features.accessible'),
      description: 'Designed with accessibility at its core',
      color: 'from-red-500 to-orange-500'
    },
    {
      icon: Globe,
      title: t('home.features.bilingual'),
      description: 'Full support for Arabic and English',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  return (
    <div className="min-h-screen animated-gradient dark:from-gray-900 dark:via-gray-800 relative overflow-hidden">
      {/* Hero Section with Parallax */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <ParticleBackground />
        </div>

        <motion.div
          style={{ opacity, scale }}
          className="container mx-auto max-w-6xl px-4 relative z-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-block mb-6"
            >
              <div className="flex items-center justify-center gap-6 mb-6">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-red-600 to-red-400 flex items-center justify-center shadow-2xl"
                >
                  <span className="text-white font-bold text-4xl">ت</span>
                </motion.div>
                <div className="flex gap-4">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-left"
                  >
                    <div className="text-sm font-semibold text-red-600 dark:text-red-400">SDG 4</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">{t('home.sdg4')}</div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-left"
                  >
                    <div className="text-sm font-semibold text-red-600 dark:text-red-400">SDG 10</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">{t('home.sdg10')}</div>
                  </motion.div>
                </div>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-6xl md:text-8xl lg:text-9xl font-bold mb-6 bg-gradient-to-r from-red-600 via-red-500 to-red-400 bg-clip-text text-transparent"
            >
              {t('home.title')}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-3xl md:text-4xl lg:text-5xl text-gray-700 dark:text-gray-300 mb-4 max-w-3xl mx-auto font-semibold"
            >
              {t('home.subtitle')}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto"
            >
              {t('home.description')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link href="/register">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button size="lg" className="gap-2 text-lg px-8 py-6 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600">
                    {t('home.cta')}
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </motion.div>
              </Link>
              <Link href="#features">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-2">
                    {t('home.learnMore')}
                  </Button>
                </motion.div>
              </Link>
            </motion.div>

            {/* Inspirational Quote */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-12 max-w-2xl mx-auto"
            >
              <Card className="bg-gradient-to-r from-red-50 to-white dark:from-gray-800 dark:to-gray-900 border-red-200 dark:border-gray-700 shadow-xl">
                <CardContent className="pt-6">
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-xl md:text-2xl italic text-gray-700 dark:text-gray-300"
                  >
                    "{t('home.quote')}"
                  </motion.p>
                  <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 mt-3">— Nelson Mandela</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center"
          >
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-3 bg-gray-400 rounded-full mt-2"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
              {t('home.features.title')}
            </h2>
            <p className="text-2xl md:text-3xl text-gray-600 dark:text-gray-400">
              Everything you need for inclusive education
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  onHoverStart={() => setHoveredCard(index)}
                  onHoverEnd={() => setHoveredCard(null)}
                  whileHover={{ y: -10 }}
                >
                  <Card
                    className={`h-full transition-all duration-300 cursor-pointer border-2 ${
                      hoveredCard === index
                        ? 'shadow-2xl scale-105 border-red-300 dark:border-red-700'
                        : 'hover:shadow-lg'
                    }`}
                  >
                    <CardHeader>
                      <motion.div
                        animate={{
                          rotate: hoveredCard === index ? 360 : 0,
                          scale: hoveredCard === index ? 1.2 : 1
                        }}
                        transition={{ duration: 0.5 }}
                        className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}
                      >
                        <Icon className="w-8 h-8 text-white" />
                      </motion.div>
                      <CardTitle className="text-2xl md:text-3xl font-bold">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-lg md:text-xl">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="container mx-auto px-4 text-center">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-gray-400"
          >
            © 2025 Tunisian Educational Platform. {t('home.title')}
          </motion.p>
        </div>
      </footer>
    </div>
  );
}
