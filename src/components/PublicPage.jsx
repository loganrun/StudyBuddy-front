import PropTypes from 'prop-types';
import { Brain } from 'lucide-react';
import { THEMES, useDarkMode } from '../theme/appTheme';

/** Centered page with the logo, for screens outside the main app. */
const PublicPage = ({ children }) => {
  const [darkMode] = useDarkMode();
  return (
    <div
      style={THEMES[darkMode ? 'dark' : 'light']}
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--bg)] p-4 font-['Inter',system-ui,sans-serif] text-[var(--ink)]"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)]">
          <Brain className="h-6 w-6 text-white" aria-hidden="true" />
        </span>
        <span className="text-xl font-extrabold tracking-tight">Study Buddy</span>
      </div>
      {children}
    </div>
  );
};

PublicPage.propTypes = { children: PropTypes.node.isRequired };

export default PublicPage;
