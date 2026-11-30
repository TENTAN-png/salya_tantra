import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4"
    >
      <div className="w-16 h-16 rounded-full bg-[#FF9933]/15 flex items-center justify-center mb-4">
        <Compass className="w-8 h-8 text-[#FF9933]" />
      </div>
      <h1 className="text-4xl font-bold text-[#0D4F4F] mb-2">404</h1>
      <p className="text-lg font-medium text-[#5D4037] mb-2">Page Not Found in the SUSHRUTA Library</p>
      <p className="text-sm text-slate-600 max-w-md mb-6">
        The requested manuscript or module could not be located. Return to the Knowledge Hub to continue exploring Shalya Tantra.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D4F4F] text-white font-medium text-sm hover:bg-[#0D4F4F]/90 transition"
      >
        <Home className="w-4 h-4" />
        Return Home
      </Link>
    </motion.div>
  );
}
