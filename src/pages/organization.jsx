import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Moon, Sun, UserPlus } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import { ConfirmDialog, InviteMemberDialog } from '../components/tutor/MemberDialogs';
import { ErrorText, secondaryButton, solidButton } from '../components/tutor/Modal';
import { useOnReturn } from '../hooks/useOnReturn';
import { THEMES, iconButton, useDarkMode } from '../theme/appTheme';
import { shortDate } from '../utils/dates';

const pillClass = 'inline-flex h-[26px] items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold';

// What the confirmation says for each change to a member.
const confirmText = (action, { name, isMe, invited, organization }) => {
  if (action === 'remove' && invited) {
    return { title: `Cancel the invite to ${name}?`, body: 'They won’t be able to join with it. You can invite them again later.', confirmLabel: 'Cancel invite', danger: true };
  }
  if (action === 'remove') {
    return {
      title: isMe ? `Leave ${organization}?` : `Remove ${name}?`,
      body: `${isMe ? 'You' : 'They'} will lose access right away to the students ${organization} gave ${isMe ? 'you' : 'them'}. Under-13s who joined through ${organization} and have no other teacher there will be locked until a parent approves their account. ${isMe ? 'Your' : 'Their'} own students aren’t affected.`,
      confirmLabel: isMe ? 'Yes, leave' : 'Yes, remove',
      danger: true,
    };
  }
  if (action === 'admin') {
    return { title: `Make ${name} an admin?`, body: 'Admins can add and remove members, including you, and manage the organization’s students.', confirmLabel: 'Make admin' };
  }
  return {
    title: isMe ? 'Stop being an admin?' : `Make ${name} a teacher?`,
    body: isMe ? 'You’ll stay a teacher, but you won’t be able to open this page. Another admin would have to make you an admin again.' : 'They won’t be able to manage the organization, but they can still teach its students.',
    confirmLabel: isMe ? 'Yes, stop being an admin' : 'Make teacher',
  };
};

/**
 * An organization's members, for its admins. The server decides who is an
 * admin on every request; anyone else is sent back to the dashboard.
 */
const Organization = () => {
  const { organizationId } = useParams();
  const navigate = useNavigate();
  const token = useSelector((state) => state.tutorauth.tutor?.token);
  const myId = useSelector((state) => state.tutorauth.tutor?.payload?.tutor?.id);
  const api = useMemo(() => apiClient(token), [token]);
  const base = `/organizations/${organizationId}`;
  const [darkMode, setDarkMode] = useDarkMode();
  const [organization, setOrganization] = useState(null); // { id, name, members }
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [inviting, setInviting] = useState(false);
  const [changing, setChanging] = useState(null); // { member, action: 'admin' | 'teacher' | 'remove' }

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(base);
      setOrganization(data);
      setError('');
    } catch (err) {
      if (err.response?.data?.code === 'admin_required') navigate('/tutordashboard', { replace: true });
      else setError(errorMessage(err, 'Couldn’t load the organization.'));
    }
  }, [api, base, navigate]);

  useEffect(() => { load(); }, [load]);
  useOnReturn(load);

  // Sends a change and loads the list again, also after a refusal: someone
  // else may have changed it meanwhile.
  const send = async (request, fallback) => {
    setNotice('');
    try {
      await request();
    } catch (err) {
      if (err.response) await load();
      throw new Error(errorMessage(err, fallback));
    }
    await load();
  };

  const invite = async (form) => {
    await send(() => api.post(`${base}/members`, form), 'Couldn’t send the invite.');
    setInviting(false);
    setNotice('Invite sent');
  };

  const nameOf = (m) => m.tutor?.name || m.email;
  const isMe = (m) => !!m.tutor && m.tutor.id === myId;

  const change = async () => {
    const { member, action } = changing;
    const path = `${base}/members/${member.id}`;
    await send(() => (action === 'remove' ? api.delete(path) : api.patch(path, { role: action })), 'Couldn’t save the change.');
    setChanging(null);
    const name = nameOf(member);
    if (action !== 'remove') setNotice(`${name} is now ${action === 'admin' ? 'an admin' : 'a teacher'}.`);
    else setNotice(member.status === 'invited' ? `Cancelled the invite to ${name}.` : `Removed ${name}.`);
  };

  const ask = (member, action) => setChanging({ member, action });
  const rowButton = 'h-10 px-2 text-sm font-semibold';

  return (
    <div style={THEMES[darkMode ? 'dark' : 'light']} className="min-h-screen bg-[var(--bg)] font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1000px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/tutordashboard" className={iconButton} aria-label="Back to dashboard">
            <ChevronLeft className="h-[22px] w-[22px]" aria-hidden="true" />
          </Link>
          <button type="button" className={iconButton} onClick={() => setDarkMode((d) => !d)} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
            {darkMode ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1000px] flex-col gap-5 px-4 pb-14 pt-9 sm:px-6">
        {error && (
          <>
            <ErrorText>{error}</ErrorText>
            <button type="button" className={`${secondaryButton} self-start`} onClick={load}>Try again</button>
          </>
        )}
        {!organization && !error && <p className="m-0 text-[var(--muted)]">Loading…</p>}
        {organization && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h1 className="m-0 break-words text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]">{organization.name}</h1>
                <p className="m-0 mt-2 text-[17px] text-[var(--muted)]">Teachers and admins of your organization.</p>
              </div>
              <button type="button" className={solidButton} onClick={() => setInviting(true)}>
                <UserPlus className="h-[18px] w-[18px]" aria-hidden="true" /> Add a teacher or admin
              </button>
            </div>
            {notice && <p role="status" className="m-0 rounded-xl bg-[var(--accent-soft)] px-4 py-2.5 text-[15px] text-[var(--accent-ink)]">{notice}</p>}
            <ul className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
              {organization.members.map((m) => {
                const name = nameOf(m);
                const other = m.role === 'admin' ? 'teacher' : 'admin';
                return (
                  <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-4 py-3 last:border-b-0">
                    <div className="min-w-0 flex-[1_1_240px]">
                      <p className="m-0 break-words text-[15px] font-bold">{name}{isMe(m) ? ' (you)' : ''}</p>
                      <p className="m-0 break-words text-[13px] text-[var(--muted)]">
                        {[m.tutor && m.email, m.status === 'invited' && `Waiting for an answer since ${shortDate(m.since)}`].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {m.status === 'invited' && <span className={`${pillClass} bg-[var(--accent-soft)] text-[var(--accent-ink)]`}>Invited</span>}
                      <span className={`${pillClass} bg-[var(--chip)]`}>{m.role === 'admin' ? 'Admin' : 'Teacher'}</span>
                      <button type="button" className={`${rowButton} text-[var(--accent-ink)]`} onClick={() => ask(m, other)} aria-label={`Make ${name} ${other === 'admin' ? 'an admin' : 'a teacher'}`}>
                        Make {other}
                      </button>
                      <button type="button" className={`${rowButton} text-[var(--danger)]`} onClick={() => ask(m, 'remove')} aria-label={m.status === 'invited' ? `Cancel the invite to ${name}` : `Remove ${name}`}>
                        {m.status === 'invited' ? 'Cancel invite' : 'Remove'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </main>

      {inviting && <InviteMemberDialog onSubmit={invite} onClose={() => setInviting(false)} />}
      {changing && (
        <ConfirmDialog
          {...confirmText(changing.action, {
            name: nameOf(changing.member),
            isMe: isMe(changing.member),
            invited: changing.member.status === 'invited',
            organization: organization.name,
          })}
          onConfirm={change}
          onClose={() => setChanging(null)}
        />
      )}
    </div>
  );
};

export default Organization;
