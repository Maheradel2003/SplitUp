
import React from 'react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 120,
    },
  },
};


const SplitUpLogo = ({className}: {className?: string}) => (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <motion.path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: "easeInOut" }}
        />
        <motion.path d="M2 7L12 12L22 7" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
             initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: "easeInOut", delay: 0.2 }}
        />
        <motion.path d="M12 22V12" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
             initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: "easeInOut", delay: 0.4 }}
        />
    </svg>
)

const SplashScreen: React.FC = () => {
  return (
    <motion.div 
      key="splash"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-dark"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="text-center text-brand-text"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="inline-block">
             <SplitUpLogo />
        </motion.div>
        <motion.h1 
            variants={itemVariants}
            className="text-5xl font-extrabold mt-4"
        >
            SplitUp
        </motion.h1>
        <motion.p 
            variants={itemVariants}
            className="mt-4 text-lg text-brand-muted"
        >
            Split bills. Stay friends.
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default SplashScreen;
