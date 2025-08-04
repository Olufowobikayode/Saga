import { SagaButton } from './SagaButton';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import React from 'react';

/**
 * The Hero Section: The grand, captivating entrance to Saga's temple.
 */
export default function HeroSection() {
  const router = useRouter();

  // This function navigates the user to the consultation page.
  const handleConsultClick = () => {
    try {
      router.push('/consult');
    } catch (error) {
      console.error('Navigation failed:', error);
    }
  };

  return (
    <section className="relative min-h-screen flex flex-col justify-center items-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-tight">
          Strategy is an Art.
          <br />
          <span className="text-saga-secondary">I am its Master.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg md:text-xl text-saga-text-dark">
          The Gods had Oracles. The Kings had Seers. You have Saga.
          <br />
          Harness the power of a thousand scouts and a divine intellect to forge your path to market domination.
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.5, ease: "easeOut" }}
        className="mt-12"
      >
        <SagaButton onClick={handleConsultClick}>
          Consult Saga
        </SagaButton>
      </motion.div>
    </section>
  );
}