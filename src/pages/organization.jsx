import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, FileUp, Moon, Sun, UserPlus } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../api/client';
import AddStudentDialog from '../components/tutor/AddStudentDialog';
import ClassListDialog from '../components/tutor/ClassListDialog';
import { ConfirmDialog, InviteMemberDialog } from '../components/tutor/MemberDialogs';
import { ErrorText, secondaryButton, solidButton } from '../components/tutor/Modal';
import MoveStudentDialog from '../components/tutor/MoveStudentDialog';
import OrganizationStudents from '../components/tutor/OrganizationStudents';
import { useArrivalNotice } from '../hooks/useArrivalNotice';
import { useOnReturn } from '../hooks/useOnReturn';
import { THEMES, iconButton, useDarkMode } from '../theme/appTheme';
import { shortDate } from '../utils/dates';

const pillClass = 'inline-flex h-[26px] items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold';

const plural = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;

// What the confirmation says for each change to a member.
const confirmText = (action, { name, isMe, invited, organization, students }) => {
  if (action === 'remove' && invited) {
    return { title: `Cancel the invite to ${name}?`, body: 'They won’t be able to join with it. You can invite them again later.', confirmLabel: 'Cancel invite', danger: true };
  }
  if (action === 'remove') {
    const theirs = students ? `the ${plural(students, 'student')}` : 'any students';
    const moveFirst = students ? ', and can’t accept an invite from another teacher until then. To avoid that, go back and move the students first' : '';
    return {
      title: isMe ? `Leave ${organization}?` : `Remove ${name}?`,
      body: `${isMe ? 'You' : name} will lose access right away to ${theirs} ${organization} gave ${isMe ? 'you' : 'them'}. Under-13s who joined through ${organization} and have no other teacher there will be locked until a parent approves their account${moveFirst}. ${isMe ? 'Your own students aren’t' : `Students ${name} invited without ${organization} aren’t`} affected.`,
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

const removeStudentText = ({ name, status, teacher }, organization) => ({
  title: `Remove ${name} from ${teacher.name}?`,
  body: status === 'active'
    ? `${teacher.name} loses access to this student right away, and the student is told by email. If the student is under 13, joined through ${organization} and has no other teacher there, their account will be locked until a parent approves it.`
    : 'They’ll leave this teacher’s list, and any invite already sent stops working. To correct a student’s details, remove them and add them again.',
  confirmLabel: 'Yes, remove',
  danger: true,
});

/**
 * An organization's members, and the students it gave to its teachers, for its
 * admins. The server decides who is an admin on every request; anyone else is
 * sent back to the dashboard.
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
  const arrivalNotice = useArrivalNotice(); // "You joined …" from /join
  const [notice, setNotice] = useState(arrivalNotice);
  const [inviting, setInviting] = useState(false);
  const [adding, setAdding] = useState(''); // 'student' or 'list' while adding students
  const [overview, setOverview] = useState(null); // { students, teachers }: link statuses, and totals for each teacher
  const [moving, setMoving] = useState(null); // the student being moved
  const [removing, setRemoving] = useState(null); // the student being removed
  const [changing, setChanging] = useState(null); // { member, action: 'admin' | 'teacher' | 'remove' }
  const [resending, setResending] = useState(''); // the ID of the invite being sent again
  const [resendError, setResendError] = useState('');

  const load = useCallback(async () => {
    try {
      const [own, students] = await Promise.all([api.get(base), api.get(`${base}/students`)]);
      setOrganization(own.data);
      setOverview(students.data);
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
      const fields = fieldErrors(err);
      const message = Object.keys(fields).length ? 'Some details need fixing.' : errorMessage(err, fallback);
      throw Object.assign(new Error(message), { fields });
    }
    await load();
  };

  const invite = async (form) => {
    await send(() => api.post(`${base}/members`, form), 'Couldn’t send the invite.');
    setInviting(false);
    setNotice('Invite sent');
  };

  const addStudent = async (student) => {
    await send(() => api.post(`${base}/students`, student), 'Couldn’t add the student.');
    setAdding('');
    const teacher = organization.members.find((m) => m.email === student.teacher);
    setNotice(`Added ${student.name.trim()}. ${nameOf(teacher)} can now send the invite.`);
  };

  const moveStudent = async (to) => {
    await send(() => api.post(`${base}/students/${moving.id}/move`, to), 'Couldn’t move the student.');
    setMoving(null);
    const teacher = organization.members.find((m) => m.email === to.teacher);
    setNotice(`Moved ${moving.name}. ${nameOf(teacher)} can now send the invite.`);
  };

  const removeStudent = async () => {
    await send(() => api.delete(`${base}/students/${removing.id}`), 'Couldn’t remove the student.');
    setRemoving(null);
    setNotice(`Removed ${removing.name} from ${removing.teacher.name}.`);
  };

  const uploadClassList = async (contents) => {
    let report;
    await send(async () => {
      // Set here because on Windows browsers may give a CSV file another type.
      const { data } = await api.post(`${base}/class-list`, contents, { headers: { 'Content-Type': 'text/csv' } });
      report = data;
    }, 'Couldn’t upload the class list.');
    return report;
  };

  const nameOf = (m) => m.tutor?.name || m.email;
  const teaching = organization?.members.filter((m) => m.status === 'active' && m.tutor) || [];
  const totalsOf = (m) => m.tutor && overview.teachers.find((t) => t.teacher.id === m.tutor.id);
  // The same teacher again only makes sense after their link has ended.
  const moveTargets = (s) => teaching.filter((m) => s.status === 'revoked' || m.tutor.id !== s.teacher.id);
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

  // Sends an open invite again, with a new link; the old one stops working.
  const resend = async (member) => {
    setResending(member.id);
    setResendError('');
    try {
      await send(() => api.post(`${base}/members/${member.id}/resend`), 'Couldn’t send the invite again.');
      setNotice(`Sent the invite to ${member.email} again.`);
    } catch (err) {
      setResendError(err.message);
    } finally {
      setResending('');
    }
  };

  const ask = (member, action) => {
    setResendError('');
    setChanging({ member, action });
  };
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
            <ErrorText>{resendError}</ErrorText>
            <ul className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
              {organization.members.map((m) => {
                const name = nameOf(m);
                const totals = totalsOf(m);
                const other = m.role === 'admin' ? 'teacher' : 'admin';
                return (
                  <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-4 py-3 last:border-b-0">
                    <div className="min-w-0 flex-[1_1_240px]">
                      <p className="m-0 break-words text-[15px] font-bold">{name}{isMe(m) ? ' (you)' : ''}</p>
                      <p className="m-0 break-words text-[13px] text-[var(--muted)]">
                        {[
                          m.tutor && (m.tutor.email || m.email),
                          m.status === 'invited' && `Sent ${shortDate(m.sentAt || m.since)}`,
                          m.status === 'active' && `Joined ${shortDate(m.since)}`,
                          m.status === 'declined' && `Declined ${shortDate(m.since)}`,
                        ].filter(Boolean).join(' · ')}
                      </p>
                      {/* Joined with an account whose email isn't the invited one. */}
                      {m.tutor?.email && m.tutor.email !== m.email && (
                        <p className="m-0 break-words text-[13px] text-[var(--muted)]">Invited as {m.email}</p>
                      )}
                      {totals && (
                        <p className="m-0 mt-0.5 text-[13px]">
                          {plural(totals.students, 'student')} · {totals.activeLinks} connected · {plural(totals.sessions, 'session')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {m.status === 'invited' && !m.linkExpired && <span className={`${pillClass} bg-[var(--accent-soft)] text-[var(--accent-ink)]`}>Invited</span>}
                      {m.status === 'invited' && m.linkExpired && <span className={`${pillClass} bg-[var(--flame-soft)] text-[var(--flame-ink)]`}>Link expired</span>}
                      {m.status === 'declined' && <span className={`${pillClass} bg-[var(--chip)] text-[var(--muted)]`}>Declined</span>}
                      <span className={`${pillClass} bg-[var(--chip)]`}>{m.role === 'admin' ? 'Admin' : 'Teacher'}</span>
                      {m.status !== 'declined' && (
                        <>
                          {m.status === 'invited' && (
                            <button
                              type="button"
                              className={`${rowButton} text-[var(--accent-ink)] disabled:opacity-50`}
                              onClick={() => resend(m)}
                              disabled={!!resending}
                              aria-label={`Send the invite to ${name} again`}
                            >
                              {resending === m.id ? 'Sending…' : 'Resend'}
                            </button>
                          )}
                          <button type="button" className={`${rowButton} text-[var(--accent-ink)]`} onClick={() => ask(m, other)} aria-label={`Make ${name} ${other === 'admin' ? 'an admin' : 'a teacher'}`}>
                            Make {other}
                          </button>
                          <button type="button" className={`${rowButton} text-[var(--danger)]`} onClick={() => ask(m, 'remove')} aria-label={m.status === 'invited' ? `Cancel the invite to ${name}` : `Remove ${name}`}>
                            {m.status === 'invited' ? 'Cancel invite' : 'Remove'}
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <section aria-labelledby="students-heading" className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0 flex-[1_1_320px]">
                <h2 id="students-heading" className="m-0 text-[22px] font-extrabold">Students</h2>
                <p className="m-0 mt-1 text-[15px] text-[var(--muted)]">Give students to your teachers. Each teacher then sends their students an invite.</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" className={secondaryButton} onClick={() => setAdding('student')}>
                  <UserPlus className="h-[18px] w-[18px]" aria-hidden="true" /> Add a student
                </button>
                <button type="button" className={secondaryButton} onClick={() => setAdding('list')}>
                  <FileUp className="h-[18px] w-[18px]" aria-hidden="true" /> Upload a class list
                </button>
              </div>
              <div className="w-full">
                <OrganizationStudents students={overview.students} onMove={setMoving} onRemove={setRemoving} />
              </div>
            </section>
          </>
        )}
      </main>

      {inviting && <InviteMemberDialog onSubmit={invite} onClose={() => setInviting(false)} />}
      {adding === 'student' && (
        <AddStudentDialog teachers={teaching} onSubmit={addStudent} onClose={() => setAdding('')} />
      )}
      {adding === 'list' && <ClassListDialog onUpload={uploadClassList} onClose={() => setAdding('')} />}
      {moving && <MoveStudentDialog student={moving} teachers={moveTargets(moving)} onSubmit={moveStudent} onClose={() => setMoving(null)} />}
      {removing && <ConfirmDialog {...removeStudentText(removing, organization.name)} onConfirm={removeStudent} onClose={() => setRemoving(null)} />}
      {changing && (
        <ConfirmDialog
          {...confirmText(changing.action, {
            name: nameOf(changing.member),
            isMe: isMe(changing.member),
            invited: changing.member.status === 'invited',
            organization: organization.name,
            students: totalsOf(changing.member)?.students,
          })}
          onConfirm={change}
          onClose={() => setChanging(null)}
        />
      )}
    </div>
  );
};

export default Organization;
