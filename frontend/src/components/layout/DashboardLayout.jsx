import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Ambient Background Glows */}
      <div className="ambient-bg" />

      <Sidebar />

      {/* Main content area — offset by sidebar width (256px) */}
      <div
        className="flex-1 flex flex-col transition-all duration-300"
        style={{ marginLeft: 256 }}
        id="main-content"
      >
        <Header />

        <main className="flex-1" style={{ padding: 'var(--spacing-margin)' }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ maxWidth: 1440, margin: '0 auto' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
