import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/tutorlogin', label: 'Log in' },
  { to: '/tutorsignup', label: 'Sign up' },
];

/** Switch at the top of the tutor login and signup cards. Each tab is its own page. */
const TutorAuthTabs = () => (
  <nav aria-label="Tutor account" className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--hover)] p-1">
    {TABS.map(({ to, label }) => (
      <NavLink
        key={to}
        to={to}
        replace
        className={({ isActive }) =>
          'flex h-10 items-center justify-center rounded-lg text-[15px] font-semibold no-underline transition-colors ' +
          (isActive
            ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--line)]'
            : 'text-[var(--muted)] hover:text-[var(--ink)]')
        }
      >
        {label}
      </NavLink>
    ))}
  </nav>
);

export default TutorAuthTabs;
