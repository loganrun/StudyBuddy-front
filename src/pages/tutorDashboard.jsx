import { useCallback, useEffect, useMemo, useState } from 'react';
import { Brain, Building2, CalendarPlus, ChevronRight, Flame, LogOut, Moon, Search, Sun, UserPlus, Video } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logoutSuccess } from '../reducers/tutorauthReducer';
import { apiClient, errorMessage } from '../api/client';
import { useArrivalNotice } from '../hooks/useArrivalNotice';
import { useOnReturn } from '../hooks/useOnReturn';
import { useOrganizations } from '../hooks/useOrganizations';
import { useRealtime } from '../hooks/useRealtime';
import { THEMES, iconButton, useDarkMode } from '../theme/appTheme';
import { daysAgo, describeDays, sessionTime } from '../utils/dates';
import ConfirmEmailBanner from '../components/tutor/ConfirmEmailBanner';
import InviteDialog from '../components/tutor/InviteDialog';
import InviteList from '../components/tutor/InviteList';
import InviteStudentDialog from '../components/tutor/InviteStudentDialog';
import LinkStatus from '../components/tutor/LinkStatus';
import OrganizationInvites from '../components/tutor/OrganizationInvites';
import StudentPanel from '../components/tutor/StudentPanel';
import { GroupDialog } from '../components/tutor/RosterDialogs';
import { ErrorText, secondaryButton, solidButton } from '../components/tutor/Modal';

const AVATAR_COLORS = ['#2563EB', '#7C3AED', '#0E7490', '#C2410C', '#BE185D', '#15803D', '#B45309', '#4338CA'];
const avatarColor = (id) => AVATAR_COLORS[[...String(id)].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
const greetingFor = (hour) => (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening');
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const TutorDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.tutorauth.tutor);
  const tutor = auth?.payload?.tutor;
  const token = auth?.token;
  const api = useMemo(() => apiClient(token), [token]);

  const [darkMode, setDarkMode] = useDarkMode();
  const { organizations, invites: organizationInvites, error: organizationsError, reload: reloadOrganizations } = useOrganizations();
  const [data, setData] = useState({ students: [], links: [], groups: [], sessions: [], invites: null });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const arrivalNotice = useArrivalNotice(); // "You joined …" from /join
  const [notice, setNotice] = useState(arrivalNotice);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all'); // 'all' or a group id
  const [selected, setSelected] = useState([]);
  const [panelId, setPanelId] = useState(null);
  const [invite, setInvite] = useState(null); // live session: { mode, studentIds, groupIds }
  const [invitingStudent, setInvitingStudent] = useState(false);
  const [grouping, setGrouping] = useState(null); // { studentIds }
  const [busySession, setBusySession] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data: overview } = await api.get('/tutorPortal/overview');
      setData(overview);
      // Only active students can be picked: drop any whose link has ended.
      const active = new Set(overview.students.map((s) => String(s.id)));
      const stillActive = (ids) => ids.filter((id) => active.has(id));
      setSelected(stillActive);
      setGrouping((g) => g && { studentIds: stillActive(g.studentIds) });
      if (overview.invites.frozen) setInvitingStudent(false);
      setLoadError('');
    } catch (err) {
      setLoadError(errorMessage(err, 'Couldn’t load your students.'));
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => { load(); }, [load]);
  useOnReturn(load); // students may have answered invites meanwhile

  // A student joined one of this tutor's sessions.
  useRealtime(token, {
    'session:joined': ({ sessionId, joined }) =>
      setData((d) => ({ ...d, sessions: d.sessions.map((s) => (String(s.id) === String(sessionId) ? { ...s, joined } : s)) })),
  });

  // Run a request; turn failures into an Error with a readable message.
  const call = async (fn, fallback) => {
    try {
      return await fn();
    } catch (err) {
      throw new Error(errorMessage(err, fallback));
    }
  };

  // For requests refused when this page is out of date, e.g. a student's link
  // ended or the tutor's invites were paused meanwhile: load everything again.
  const callAndRefresh = async (fn, fallback) => {
    try {
      return await fn();
    } catch (err) {
      if (err.response) await load();
      throw new Error(err.response?.data?.code === 'students_not_linked'
        ? 'Some of these students are no longer connected to you. Check who’s picked and try again.'
        : errorMessage(err, fallback));
    }
  };

  const { students, links, groups, sessions, invites: allowance } = data;
  const frozen = !!allowance?.frozen;
  const groupById = useMemo(() => new Map(groups.map((g) => [String(g.id), g])), [groups]);
  const activeGroup = tab === 'all' ? null : groupById.get(tab);

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const members = activeGroup ? new Set(activeGroup.students.map(String)) : null;
    return students
      .filter((s) => !members || members.has(String(s.id)))
      .filter((s) => !needle || `${s.firstName} ${s.lastName} ${s.email}`.toLowerCase().includes(needle))
      .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`));
  }, [students, query, activeGroup]);

  // Links that aren't active, or are paused because the student's account is
  // locked (those students aren't in the table). Ended ones stay on the server, so show only the
  // latest for each email (links come newest first). Students from an
  // organization are separate from the tutor's own.
  const openInvites = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const latest = new Map();
    links.forEach((l) => {
      const key = `${l.organization?.id || ''} ${l.email}`;
      if (!latest.has(key)) latest.set(key, l);
    });
    return [...latest.values()].filter((l) => (l.status !== 'active' || l.paused) && `${l.listedName || ''} ${l.email}`.toLowerCase().includes(needle));
  }, [links, query]);

  const allShownSelected = shown.length > 0 && shown.every((s) => selected.includes(String(s.id)));
  const toggleOne = (id) => setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]));
  const toggleAll = () => {
    const ids = shown.map((s) => String(s.id));
    setSelected((sel) => (allShownSelected ? sel.filter((id) => !ids.includes(id)) : [...new Set([...sel, ...ids])]));
  };

  const enterRoom = (session) =>
    // The tutoring page shows its host tools for userType 'tutor'.
    navigate(`/tutoring/${session.documentId}/${session.roomId}/${tutor.id}/tutor`, {
      state: { tutor, isHost: true, sessionId: session.id },
    });

  const createSession = async (form) => {
    const session = await callAndRefresh(() => api.post('/tutorPortal/sessions', form).then((r) => r.data), 'Couldn’t create the session.');
    setInvite(null);
    setSelected([]);
    if (session.status === 'live') return enterRoom(session);
    setData((d) => ({ ...d, sessions: [...d.sessions, session].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)) }));
    setNotice(`Scheduled “${session.title}” and invited ${plural(session.invited.length, 'student')}.`);
    return null;
  };

  const sessionAction = async (session, action) => {
    setBusySession(session.id);
    setNotice('');
    try {
      const updated = await call(() => api.patch(`/tutorPortal/sessions/${session.id}`, { action }).then((r) => r.data), 'Couldn’t update the session.');
      if (action === 'start') return enterRoom(updated);
      setData((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== session.id) }));
      setNotice(action === 'end' ? `Ended “${session.title}”.` : `Cancelled “${session.title}”. Invited students were told.`);
      if (action === 'end') load(); // attendance numbers change
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusySession(null);
    }
    return null;
  };

  const inviteStudent = async (form) => {
    setNotice(''); // an earlier “Invite sent” isn't about this one
    const { data: sent } = await callAndRefresh(() => api.post('/tutorPortal/invites', form), 'Couldn’t send the invite.');
    setInvitingStudent(false);
    setNotice(sent.msg); // the same whether or not the student has an account
    await load();
  };

  const sendLinkInvite = async (id, action) => {
    try {
      const { data: sent } = await call(() => api.post(`/tutorPortal/links/${id}/${action}`), 'Couldn’t send the invite.');
      return sent.msg;
    } finally {
      await load(); // new dates, or a status that changed meanwhile
    }
  };

  const saveGroup = async ({ groupId, name }) => {
    const ids = grouping.studentIds;
    if (name) {
      const group = await callAndRefresh(() => api.post('/tutorPortal/groups', { name, studentIds: ids }).then((r) => r.data), 'Couldn’t create the group.');
      setTab(String(group.id));
    } else {
      await callAndRefresh(() => api.patch(`/tutorPortal/groups/${groupId}`, { add: ids }), 'Couldn’t update the group.');
    }
    setGrouping(null);
    setSelected([]);
    await load();
  };

  const removeFromGroup = async () => {
    try {
      await call(() => api.patch(`/tutorPortal/groups/${activeGroup.id}`, { remove: selected }), 'Couldn’t update the group.');
      setSelected([]);
      await load();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const deleteGroup = async () => {
    try {
      await call(() => api.delete(`/tutorPortal/groups/${activeGroup.id}`), 'Couldn’t delete the group.');
      setNotice(`Deleted the group “${activeGroup.name}”. Its students are still on your list.`);
      setTab('all');
      await load();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const loadStudent = useCallback(
    (id) => api.get(`/tutorPortal/students/${id}`).then((r) => r.data).catch((err) => { throw new Error(errorMessage(err, 'Couldn’t load this student.')); }),
    [api],
  );

  const removeStudent = async (id) => {
    await call(() => api.delete(`/tutorPortal/students/${id}`), 'Couldn’t remove the student.');
    setPanelId(null);
    setSelected((sel) => sel.filter((x) => x !== String(id)));
    await load();
  };

  const onOrganizationAnswered = async (message) => {
    await Promise.all([reloadOrganizations(), load()]); // joining can raise the invite limits
    setNotice(message);
  };

  const logout = () => {
    dispatch(logoutSuccess());
    navigate('/');
  };

  const now = new Date();
  const firstName = tutor?.firstName || (data.tutor?.name || tutor?.name || '').split(' ')[0];
  const live = sessions.filter((s) => s.status === 'live');
  const today = sessions.filter((s) => s.status === 'scheduled' && daysAgo(s.startsAt) === 0);
  const summary = [
    `${plural(students.length, 'student')} in ${plural(groups.length, 'group')}.`,
    live.length ? `${plural(live.length, 'session')} live now.` : '',
    today.length ? `${plural(today.length, 'session')} later today.` : '',
  ].filter(Boolean).join(' ');
  const panelStudent = students.find((s) => String(s.id) === String(panelId));
  const tabClass = (on) =>
    `h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
      on ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--surface)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--hover)]'
    }`;

  return (
    <div style={THEMES[darkMode ? 'dark' : 'light']} className="min-h-screen bg-[var(--bg)] font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)]">
              <Brain className="h-6 w-6 text-white" aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">Study Buddy</span>
            <span className="inline-flex h-[26px] items-center rounded-full bg-[var(--accent-soft)] px-2.5 text-[13px] font-semibold text-[var(--accent-ink)]">Tutor</span>
          </div>
          <nav aria-label="Account" className="flex flex-wrap items-center gap-2">
            {organizations.filter((o) => o.role === 'admin').map((o) => (
              <Link key={o.id} to={`/organization/${o.id}`} className={`${secondaryButton} no-underline`}>
                <Building2 className="h-[18px] w-[18px]" aria-hidden="true" /> {o.name}
              </Link>
            ))}
            <button type="button" className={iconButton} onClick={() => setDarkMode((d) => !d)} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
              {darkMode ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>
            <button type="button" className={iconButton} onClick={logout} aria-label="Log out">
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1280px] flex-col gap-9 px-4 pb-14 pt-8 sm:px-6">
        <ConfirmEmailBanner />
        <OrganizationInvites invites={organizationInvites} onAnswered={onOrganizationAnswered} />

        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 mb-1.5 text-[15px] text-[var(--muted)]">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1 className="m-0 text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]">
              {greetingFor(now.getHours())}{firstName ? `, ${firstName}` : ''}
            </h1>
            {!loading && !loadError && <p className="m-0 mt-2 text-[17px] text-[var(--muted)]">{summary}</p>}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className={secondaryButton} onClick={() => setInvite({ mode: 'schedule' })} disabled={loading || !!loadError}>
              <CalendarPlus className="h-[18px] w-[18px]" aria-hidden="true" /> Schedule a session
            </button>
            <button type="button" className={solidButton} onClick={() => setInvite({ mode: 'now' })} disabled={loading || !!loadError}>
              <Video className="h-[18px] w-[18px]" aria-hidden="true" /> Start a session now
            </button>
          </div>
        </section>

        <ErrorText>{loadError}</ErrorText>
        {!loadError && <ErrorText>{organizationsError}</ErrorText>}
        {notice && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-xl bg-[var(--accent-soft)] px-4 py-2.5 text-[15px] text-[var(--accent-ink)]">
            <span>{notice}</span>
            <button type="button" className="h-9 px-2 font-semibold" onClick={() => setNotice('')}>Dismiss</button>
          </div>
        )}

        {/* Sessions */}
        <section aria-labelledby="sessions-heading" className="flex flex-col gap-3.5">
          <h2 id="sessions-heading" className="m-0 text-[22px] font-extrabold">Sessions</h2>
          {loading ? (
            <p className="m-0 text-[var(--muted)]">Loading…</p>
          ) : sessions.length === 0 ? (
            <p className="m-0 text-[var(--muted)]">No live or upcoming sessions. Start one now, or schedule one for later.</p>
          ) : (
            <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
              {sessions.map((s) => {
                const isLive = s.status === 'live';
                const who = [...s.invitedGroups, ...(s.invitedGroups.length ? [] : s.invited.map((i) => i.name))].filter(Boolean).join(', ');
                const busy = busySession === s.id;
                return (
                  <article key={s.id} className={`flex flex-col gap-3 rounded-[18px] border bg-[var(--surface)] p-[18px] ${isLive ? 'border-[var(--accent)]' : 'border-[var(--line)]'}`}>
                    <div className="flex items-center justify-between gap-2.5">
                      <span className={`inline-flex h-[26px] items-center rounded-full px-2.5 text-[13px] font-semibold ${isLive ? 'bg-[var(--ok-soft)] text-[var(--ok-ink)]' : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'}`}>
                        {isLive ? 'Live now' : sessionTime(s.startsAt)}
                      </span>
                      <span className="text-sm text-[var(--muted)]">
                        {isLive ? `${s.joined.length} of ${s.invited.length} joined` : `${plural(s.invited.length, 'student')} invited`}
                      </span>
                    </div>
                    <h3 className="m-0 text-[17px] font-bold leading-snug">{s.title}</h3>
                    <p className="m-0 text-sm text-[var(--muted)]">Invited: {who || plural(s.invited.length, 'student')}</p>
                    <div className="mt-auto flex gap-2">
                      {isLive ? (
                        <>
                          <button type="button" className={`${solidButton} h-10`} onClick={() => enterRoom(s)}>Join</button>
                          <button type="button" className={`${secondaryButton} h-10`} onClick={() => sessionAction(s, 'end')} disabled={busy}>End</button>
                        </>
                      ) : (
                        <>
                          <button type="button" className={`${solidButton} h-10`} onClick={() => sessionAction(s, 'start')} disabled={busy}>Start</button>
                          <button type="button" className={`${secondaryButton} h-10`} onClick={() => sessionAction(s, 'cancel')} disabled={busy}>Cancel</button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Students */}
        <section aria-labelledby="students-heading" className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="students-heading" className="m-0 text-[22px] font-extrabold">Students</h2>
            <div className="flex flex-wrap gap-2.5">
              <label htmlFor="stu-search" className="flex h-11 w-60 max-w-full items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 text-[var(--muted)]">
                <Search className="h-[18px] w-[18px] flex-none" aria-hidden="true" />
                <input id="stu-search" type="search" placeholder="Search students" aria-label="Search students" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:ring-0" />
              </label>
              {!frozen && (
                <button type="button" className={secondaryButton} onClick={() => setInvitingStudent(true)} disabled={loading || !allowance}>
                  <UserPlus className="h-[18px] w-[18px]" aria-hidden="true" /> Invite a student
                </button>
              )}
            </div>
          </div>

          {frozen && (
            <p className="m-0 rounded-xl bg-[var(--flame-soft)] px-4 py-3 text-[15px] text-[var(--flame-ink)]">
              <strong>You can’t invite students right now.</strong> Your invites are paused while we review reports about them. Your connected students aren’t affected.
            </p>
          )}

          <div role="group" aria-label="Filter by group" className="flex flex-wrap items-center gap-2">
            <button type="button" aria-pressed={tab === 'all'} className={tabClass(tab === 'all')} onClick={() => setTab('all')}>
              All students <span className="opacity-75">{students.length}</span>
            </button>
            {groups.map((g) => (
              <button key={g.id} type="button" aria-pressed={tab === String(g.id)} className={tabClass(tab === String(g.id))} onClick={() => setTab(String(g.id))}>
                {g.name} <span className="opacity-75">{g.students.length}</span>
              </button>
            ))}
            <button type="button" className="h-10 rounded-full border border-dashed border-[var(--line)] px-3.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]" onClick={() => setGrouping({ studentIds: [] })}>
              + New group
            </button>
            {activeGroup && (
              <button type="button" className="h-10 px-2 text-sm font-semibold text-[var(--danger)]" onClick={deleteGroup}>Delete this group</button>
            )}
          </div>

          {selected.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-[14px] bg-[var(--accent-soft)] py-2.5 pl-4 pr-3 text-[var(--accent-ink)]">
              <span className="mr-auto text-[15px] font-bold">{plural(selected.length, 'student')} selected</span>
              <button type="button" className={`${solidButton} h-10`} onClick={() => setInvite({ mode: 'now', studentIds: selected })}>Invite to a session</button>
              <button type="button" className={`${secondaryButton} h-10`} onClick={() => setGrouping({ studentIds: selected })}>Add to group</button>
              {activeGroup && <button type="button" className={`${secondaryButton} h-10`} onClick={removeFromGroup}>Remove from group</button>}
              <button type="button" className={`${secondaryButton} h-10`} onClick={() => setSelected([])}>Clear</button>
            </div>
          )}

          <div className="overflow-x-auto rounded-[18px] border border-[var(--line)] bg-[var(--surface)]">
            <table className="w-full min-w-[940px] border-separate border-spacing-0 text-[15px]">
              <thead>
                <tr className="text-left text-[13px] font-semibold text-[var(--muted)] [&>th]:border-b [&>th]:border-[var(--line)] [&>th]:bg-[var(--surface-2)] [&>th]:px-3.5 [&>th]:py-3 [&>th]:font-semibold">
                  <th scope="col" className="w-[6%]">
                    <input type="checkbox" aria-label="Select all shown students" checked={allShownSelected} onChange={toggleAll} disabled={!shown.length} className="h-5 w-5 rounded text-[var(--accent)] focus:ring-[var(--accent)]" />
                  </th>
                  <th scope="col" className="w-[27%]">Student</th>
                  <th scope="col" className="w-[9%]">Status</th>
                  <th scope="col" className="w-[7%]">Grade</th>
                  <th scope="col" className="w-[13%]">Group</th>
                  <th scope="col" className="w-[12%]">Last active</th>
                  <th scope="col" className="w-[10%]">Streak</th>
                  <th scope="col" className="w-[10%]">Sessions joined</th>
                  <th scope="col" className="w-[6%]"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>*]:border-b-0">
                {shown.map((s) => {
                  const id = String(s.id);
                  const on = selected.includes(id);
                  const name = `${s.firstName} ${s.lastName}`;
                  const idle = daysAgo(s.lastActive);
                  const low = s.sessionsInvited > 0 && s.sessionsJoined / s.sessionsInvited < 0.6;
                  return (
                    <tr key={id} className={`[&>*]:border-b [&>*]:border-[var(--line)] [&>*]:px-3.5 [&>*]:py-3 ${on ? 'bg-[var(--row-sel)]' : ''}`}>
                      <td>
                        <input type="checkbox" aria-label={`Select ${name}`} checked={on} onChange={() => toggleOne(id)} className="h-5 w-5 rounded text-[var(--accent)] focus:ring-[var(--accent)]" />
                      </td>
                      <th scope="row" className="text-left font-normal">
                        <button type="button" onClick={() => setPanelId(id)} className="flex items-center gap-3 rounded-lg text-left">
                          <span className="grid h-[38px] w-[38px] flex-none place-items-center rounded-full text-sm font-bold text-white" style={{ background: avatarColor(id) }}>
                            {`${s.firstName?.[0] || ''}${s.lastName?.[0] || ''}`.toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-bold text-[var(--ink)] hover:underline">{name}</span>
                            <span className="block text-[13px] text-[var(--muted)]">{s.email}</span>
                          </span>
                        </button>
                      </th>
                      {/* This table lists only students with an active link. */}
                      <td><LinkStatus status="active" /></td>
                      <td>{s.grade}</td>
                      <td>
                        {s.groups.length ? (
                          <span className="inline-flex h-[26px] items-center rounded-full bg-[var(--chip)] px-2.5 text-[13px] font-semibold">{s.groups.join(', ')}</span>
                        ) : (
                          <span className="text-[var(--muted)]">None</span>
                        )}
                      </td>
                      <td className={idle === null || idle > 7 ? 'text-[var(--flame-ink)]' : ''}>{describeDays(idle)}</td>
                      <td>
                        <span className="inline-flex items-center gap-1.5">
                          <Flame className="h-4 w-4 text-[var(--flame)]" aria-hidden="true" />
                          {s.currentStreak === 1 ? '1 day' : `${s.currentStreak} days`}
                        </span>
                      </td>
                      <td>
                        {s.sessionsInvited ? (
                          <span className={`inline-flex h-[26px] items-center rounded-full px-2.5 text-[13px] font-semibold ${low ? 'bg-[var(--flame-soft)] text-[var(--flame-ink)]' : 'bg-[var(--chip)]'}`}>
                            {s.sessionsJoined} of {s.sessionsInvited}
                          </span>
                        ) : (
                          <span className="text-[var(--muted)]">None yet</span>
                        )}
                      </td>
                      <td>
                        <button type="button" className="grid h-10 w-10 place-items-center rounded-xl text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)]" onClick={() => setPanelId(id)} aria-label={`Open ${name}`}>
                          <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!loading && shown.length === 0 && (
              <p className="m-0 px-4 py-6 text-[15px] text-[var(--muted)]">
                {students.length === 0
                  ? `No students yet.${frozen ? '' : ' Invite one, and they’re listed here once they accept.'}`
                  : activeGroup && !query
                    ? 'No one is in this group yet. Select students under All students, then Add to group.'
                    : 'No students match.'}
              </p>
            )}
          </div>

          {tab === 'all' && openInvites.length > 0 && <InviteList links={openInvites} canSend={!frozen} onSend={sendLinkInvite} />}
        </section>
      </main>

      {invite && (
        <InviteDialog
          students={students}
          groups={groups}
          initialMode={invite.mode}
          initialStudentIds={invite.studentIds || []}
          initialGroupIds={invite.groupIds || []}
          onSubmit={createSession}
          onClose={() => setInvite(null)}
        />
      )}
      {invitingStudent && <InviteStudentDialog allowance={allowance} onSubmit={inviteStudent} onClose={() => setInvitingStudent(false)} />}
      {grouping && <GroupDialog groups={groups} count={grouping.studentIds.length} onSubmit={saveGroup} onClose={() => setGrouping(null)} />}
      {panelStudent && (
        <StudentPanel
          student={panelStudent}
          load={loadStudent}
          onInvite={(id) => { setPanelId(null); setInvite({ mode: 'now', studentIds: [String(id)] }); }}
          onRemove={removeStudent}
          onClose={() => setPanelId(null)}
        />
      )}
    </div>
  );
};

export default TutorDashboard;
