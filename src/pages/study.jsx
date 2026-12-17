import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, FileText, LogOut, Moon, Send, Sparkles, Sun, Upload, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { addMessage, updateLastMessage, clearMessages } from '../reducers/conversationReducer';
import { logoutSuccess, logoutError } from '../reducers/authReducer';
import HomeworkUploader from '../components/HomeworkUploader';
import SaveChatDialog from '../components/SaveChatDialog';
import FocusTimer from '../components/FocusTimer';
import { getSubjectIcon } from '../utils/subjectIcons';
import { useNotebookStreak } from '../hooks/useDashboardStreak';
import { THEMES, iconButton, subjectColor, useDarkMode } from '../theme/appTheme';

const openUrl = import.meta.env.VITE_OPENAI_URL;
const addHomeworkUrl = import.meta.env.VITE_ADDHOMEWORK_URL;

const formatDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);

// Plain-text preview of a markdown answer.
const previewOf = (markdown = '', max = 120) => {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`~]/g, '')
    .replace(/[#>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > max ? `${plain.slice(0, max).trimEnd()}…` : plain;
};

// Markdown styles for chat bubbles. Colors inherit from the bubble.
const markdownComponents = {
  h1: (props) => <h3 className="mb-2 mt-1 text-xl font-bold" {...props} />,
  h2: (props) => <h3 className="mb-2 mt-1 text-lg font-bold" {...props} />,
  h3: (props) => <h4 className="mb-2 mt-1 text-base font-bold" {...props} />,
  p: (props) => <p className="mb-2 last:mb-0" {...props} />,
  a: (props) => <a className="font-medium text-[var(--accent-ink)] underline" target="_blank" rel="noreferrer" {...props} />,
  ul: (props) => <ul className="mb-2 list-disc pl-6 last:mb-0" {...props} />,
  ol: (props) => <ol className="mb-2 list-decimal pl-6 last:mb-0" {...props} />,
  li: (props) => <li className="mb-1" {...props} />,
  blockquote: (props) => <blockquote className="my-2 border-l-4 border-[var(--line)] pl-3 text-[var(--muted)]" {...props} />,
  pre: (props) => <pre className="my-2 overflow-x-auto rounded-xl bg-[#0F172A] p-3 text-sm text-[#E2E8F0]" {...props} />,
  code: ({ className, children, ...props }) => (
    <code className={`${className || ''} rounded bg-[var(--chip)] px-1 font-mono text-[0.9em]`} {...props}>
      {children}
    </code>
  ),
};

const Bubble = ({ message }) => {
  const mine = message.type === 'question';
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={
          mine
            ? 'max-w-[85%] rounded-[18px_6px_18px_18px] bg-[var(--accent)] px-4 py-3 text-base leading-relaxed text-white sm:max-w-[75%] [&_code]:bg-white/20'
            : 'max-w-[92%] rounded-[6px_18px_18px_18px] border border-[var(--line)] bg-[var(--bot-bg)] px-4 py-3.5 text-base leading-relaxed text-[var(--ink)] sm:max-w-[88%]'
        }
      >
        <span className="sr-only">{mine ? 'You said:' : 'Tyson said:'}</span>
        {message.text ? (
          <ReactMarkdown components={markdownComponents}>{message.text}</ReactMarkdown>
        ) : (
          <span className="text-[var(--muted)]">Tyson is thinking…</span>
        )}
      </div>
    </div>
  );
};

const Study = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const state = location.state || {};
  const {
    subject, name, _id, notes = [], homework = [], userId,
    currentStreak, longestStreak, lastActivityDate,
  } = state;

  const messages = useSelector((s) => s.conversation.messages);
  const conversationId = useSelector((s) => s.conversation.conversationId);
  const origin = useSelector((s) => s.conversation.origin);
  const user = useSelector((s) => s.auth.user.payload.user);

  const [darkMode, setDarkMode] = useDarkMode();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'logout' | 'navigate'
  const [viewing, setViewing] = useState(null); // { kind: 'note' | 'homework', item }
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newHomework, setNewHomework] = useState([]);

  const chatRef = useRef(null);
  const inputRef = useRef(null);
  const greetingInitialized = useRef(false);

  useNotebookStreak({
    notebookId: _id,
    current: currentStreak || 0,
    longest: longestStreak || 0,
    lastStudyDate: lastActivityDate || null,
  });

  const SubjectIcon = getSubjectIcon(subject);
  const savedNotes = useMemo(() => notes.slice().reverse(), [notes]);
  const resources = useMemo(() => [...newHomework, ...homework.slice().reverse()], [homework, newHomework]);

  const scrollToBottom = () => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  };

  useEffect(() => {
    const id = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(id);
  }, [messages]);

  // Fresh chat with a greeting when the page opens.
  useEffect(() => {
    if (greetingInitialized.current || !_id) return;
    greetingInitialized.current = true;
    dispatch(clearMessages());
    setTimeout(() => {
      dispatch(addMessage({
        type: 'response',
        text: [
          `Hi ${user?.firstName || 'there'}! I'm Tyson, your study buddy.`,
          `We're working on ${subject || 'something new'} today. What would you like to start with?`,
        ].join('\n\n'),
      }));
    }, 500);
    // No cleanup: the guard above means this runs once, and clearing the
    // timer here would drop the greeting under React StrictMode.
  }, [dispatch, _id, subject, user?.firstName]);

  // A homework answer arrives in the chat: close the uploader.
  useEffect(() => {
    if (origin === 'homework') setShowUploader(false);
  }, [origin]);

  // Escape closes the open dialog or drawer.
  useEffect(() => {
    if (!viewing && !drawerOpen && !showUploader) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (viewing) setViewing(null);
      else if (showUploader) setShowUploader(false);
      else setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [viewing, drawerOpen, showUploader]);

  if (!location.state || !_id) {
    // Opened without a notebook (for example after a page refresh).
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || isLoading) return;
    setIsLoading(true);
    setInput('');
    dispatch(addMessage({ type: 'question', text: prompt }));
    dispatch(addMessage({ type: 'response', text: '' }));

    const isHomework = origin === 'homework';
    const base = isHomework ? `${addHomeworkUrl}/` : openUrl;
    const query = `prompt=${encodeURIComponent(prompt)}&userId=${encodeURIComponent(user.id)}&conversationId=${encodeURIComponent(conversationId)}`;

    try {
      const eventSource = new EventSource(`${base}?${query}`);
      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.content) {
          dispatch(updateLastMessage({
            text: data.content,
            conversationId: data.conversationId,
            ...(isHomework ? { origin: 'homework' } : {}),
          }));
          setTimeout(scrollToBottom, 50);
        }
        if (data.done) {
          eventSource.close();
          setIsLoading(false);
          // Counts as study activity for the notebook's streak.
          window.dispatchEvent(new CustomEvent('studyActivityDetected'));
          setTimeout(() => inputRef.current?.focus(), 100);
        }
      };
      eventSource.onerror = (error) => {
        console.error('EventSource failed:', error);
        eventSource.close();
        setIsLoading(false);
      };
    } catch (error) {
      console.error('Error sending message:', error);
      setIsLoading(false);
    }
  };

  const executeLogout = () => {
    try {
      dispatch(clearMessages());
      dispatch(logoutSuccess());
      navigate('/');
    } catch (error) {
      dispatch(logoutError({ error }));
    }
  };

  // Offer to save the chat before leaving, if there is more than the greeting.
  const leave = (action) => {
    if (messages.length > 1) {
      setPendingAction(action);
      setShowSaveDialog(true);
      return;
    }
    if (action === 'logout') executeLogout();
    else {
      dispatch(clearMessages());
      navigate('/dashboard');
    }
  };

  const handleSaveDialogConfirm = () => {
    dispatch(clearMessages());
    if (pendingAction === 'logout') executeLogout();
    else if (pendingAction === 'navigate') navigate('/dashboard');
    setShowSaveDialog(false);
    setPendingAction(null);
  };

  const handleSaveDialogClose = () => {
    setShowSaveDialog(false);
    setPendingAction(null);
  };

  const openItem = (kind, item) => {
    setDrawerOpen(false);
    setViewing({ kind, item });
  };

  const rowClass =
    'flex w-full items-start gap-3 rounded-2xl border border-transparent bg-transparent p-3 text-left text-[var(--ink)] ' +
    'transition-colors hover:border-[var(--line)] hover:bg-[var(--hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]';

  const sidebar = (
    <>
      <section aria-labelledby="notes-heading">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 id="notes-heading" className="m-0 text-base font-bold">Saved notes</h2>
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[var(--chip)] px-2 text-[13px] font-bold text-[var(--muted)]">
            {savedNotes.length}
          </span>
        </div>
        {savedNotes.length === 0 ? (
          <p className="m-0 px-1 text-sm text-[var(--muted)]">
            No saved notes yet. When you leave, you can save this chat as a note.
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {savedNotes.map((note, i) => (
              <li key={note._id || i}>
                <button type="button" className={rowClass} onClick={() => openItem('note', note)}>
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                    <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[15px] font-semibold leading-snug">{capitalize(note.title || 'Untitled note')}</span>
                    <span className="text-[13px] text-[var(--muted)]">{formatDate(note.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="resources-heading">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 id="resources-heading" className="m-0 text-base font-bold">Resources</h2>
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[var(--chip)] px-2 text-[13px] font-bold text-[var(--muted)]">
            {resources.length}
          </span>
        </div>
        {resources.length === 0 ? (
          <p className="m-0 px-1 text-sm text-[var(--muted)]">
            Homework you send to Homework Helper shows up here.
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {resources.map((hw, i) => (
              <li key={hw._id || i}>
                <button type="button" className={rowClass} onClick={() => openItem('homework', hw)}>
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-[var(--flame-soft)] text-[var(--flame-ink)]">
                    <Upload className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[15px] font-semibold leading-snug">Homework help: {hw.subject || 'Homework'}</span>
                    {hw.processedWork && (
                      <span className="line-clamp-2 text-[13px] text-[var(--muted)]">{previewOf(hw.processedWork)}</span>
                    )}
                    <span className="text-[13px] text-[var(--muted)]">{formatDate(hw.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );

  const dialogTitle = viewing
    ? viewing.kind === 'note'
      ? capitalize(viewing.item.title || 'Untitled note')
      : `Homework help: ${viewing.item.subject || 'Homework'}`
    : '';

  return (
    <div
      style={THEMES[darkMode ? 'dark' : 'light']}
      className="flex h-[100dvh] min-h-[560px] flex-col bg-[var(--bg)] font-['Inter',system-ui,sans-serif] text-[var(--ink)]"
    >
      {/* Top bar */}
      <header className="flex-none border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" className={iconButton} onClick={() => leave('navigate')} aria-label="Back to dashboard">
              <ChevronLeft className="h-[22px] w-[22px]" aria-hidden="true" />
            </button>
            <span
              className="hidden h-11 w-11 flex-none place-items-center rounded-xl sm:grid"
              style={{ background: subjectColor(subject) }}
            >
              <SubjectIcon className="h-6 w-6 text-white" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="m-0 truncate text-lg font-bold leading-tight">{name || subject || 'Notebook'}</h1>
              {subject && <p className="m-0 hidden text-sm text-[var(--muted)] sm:block">{subject} notebook</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <FocusTimer grade={user?.grade} />
            <button
              type="button"
              className={`${iconButton} lg:hidden`}
              onClick={() => setDrawerOpen(true)}
              aria-label="Notes and resources"
              aria-expanded={drawerOpen}
            >
              <FileText className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={iconButton}
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>
            <button type="button" className={iconButton} onClick={() => leave('logout')} aria-label="Log out">
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-4 lg:px-5 lg:pb-5 lg:pt-4">
        {/* Sidebar (desktop) */}
        <aside
          aria-label="Notes and resources"
          className="hidden w-80 flex-none flex-col gap-6 overflow-y-auto rounded-[20px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-4 lg:flex"
        >
          {sidebar}
        </aside>

        {/* Chat */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--surface)] lg:rounded-[20px] lg:border lg:border-[var(--line)]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--accent)] text-white">
                <Sparkles className="h-[22px] w-[22px]" aria-hidden="true" />
              </span>
              <div>
                <p className="m-0 text-[17px] font-bold leading-tight">Tyson</p>
                <p className="m-0 text-[13px] text-[var(--muted)]">Your study buddy</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowUploader(true)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-[15px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--hover)]"
            >
              <Upload className="h-[18px] w-[18px]" aria-hidden="true" />
              Homework Helper
            </button>
          </div>

          <div ref={chatRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-5">
            <div className="mx-auto flex max-w-[760px] flex-col gap-[18px]">
              {messages.map((message, index) => (
                <Bubble key={index} message={message} />
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--line)] px-4 pb-4 pt-3.5 sm:px-5">
            <form onSubmit={handleSubmit} className="mx-auto flex max-w-[760px] items-center gap-2.5">
              <label htmlFor="ask-tyson" className="sr-only">Message Tyson</label>
              <input
                id="ask-tyson"
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Tyson a question"
                autoComplete="off"
                disabled={isLoading}
                className="h-[52px] min-w-0 flex-1 rounded-[14px] border border-[var(--line)] bg-[var(--input-bg)] px-4 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send"
                className="grid h-[52px] w-[52px] flex-none place-items-center rounded-[14px] bg-[var(--accent)] text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </main>
      </div>

      {/* Sidebar (phone and tablet): full-screen panel */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Notes and resources"
          className="fixed inset-0 z-40 flex flex-col gap-6 overflow-y-auto bg-[var(--surface)] p-4 lg:hidden"
        >
          <div className="flex items-center justify-between">
            <p className="m-0 text-lg font-bold">Notes and resources</p>
            <button type="button" className={iconButton} onClick={() => setDrawerOpen(false)} aria-label="Close">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          {sidebar}
        </div>
      )}

      {/* Homework Helper */}
      {showUploader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] p-0 sm:p-5">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hw-title"
            className="flex h-full max-h-full w-full max-w-6xl flex-col overflow-hidden bg-white text-gray-900 shadow-2xl sm:max-h-[90vh] sm:rounded-[20px]"
          >
            <div className="flex flex-none items-center justify-between border-b border-gray-200 px-5 py-4">
              <h2 id="hw-title" className="m-0 text-xl font-bold">Homework Helper</h2>
              <button
                type="button"
                onClick={() => setShowUploader(false)}
                aria-label="Close Homework Helper"
                className="grid h-11 w-11 place-items-center rounded-xl text-gray-600 transition-colors hover:bg-gray-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <HomeworkUploader
                id={_id}
                userId={userId}
                onSaved={(hw) => setNewHomework((list) => [hw, ...list])}
              />
            </div>
          </div>
        </div>
      )}

      {/* Saved note or homework answer */}
      {viewing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--overlay)] p-0 sm:p-5" onMouseDown={(e) => e.target === e.currentTarget && setViewing(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="view-title"
            className="flex h-full max-h-full w-full max-w-3xl flex-col overflow-hidden border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl sm:h-auto sm:max-h-[85vh] sm:rounded-[20px]"
          >
            <div className="flex flex-none items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
              <div className="min-w-0">
                <h2 id="view-title" className="m-0 truncate text-[19px] font-bold">{dialogTitle}</h2>
                <p className="m-0 mt-0.5 text-sm text-[var(--muted)]">{formatDate(viewing.item.createdAt)}</p>
              </div>
              <button type="button" className={iconButton} onClick={() => setViewing(null)} aria-label="Close" autoFocus>
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-[var(--bg)] p-5">
              <div className="mx-auto flex max-w-[720px] flex-col gap-3.5">
                {viewing.kind === 'note' ? (
                  (viewing.item.content || []).map((message, i) => <Bubble key={i} message={message} />)
                ) : (
                  <Bubble message={{ type: 'response', text: viewing.item.processedWork || 'No answer was saved for this homework.' }} />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <SaveChatDialog
        isOpen={showSaveDialog}
        onClose={handleSaveDialogClose}
        onConfirm={handleSaveDialogConfirm}
        messages={messages}
        notebookId={_id}
      />
    </div>
  );
};

export default Study;
