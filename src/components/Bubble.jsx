import PropTypes from 'prop-types';
import ReactMarkdown from 'react-markdown';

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
  // eslint-disable-next-line react/prop-types -- props come from ReactMarkdown
  code: ({ className, children, ...props }) => (
    <code className={`${className || ''} rounded bg-[var(--chip)] px-1 font-mono text-[0.9em]`} {...props}>
      {children}
    </code>
  ),
};

/** One chat message: { type: 'question' | 'response', text } with markdown. */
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

Bubble.propTypes = {
  message: PropTypes.shape({ type: PropTypes.string, text: PropTypes.string }).isRequired,
};

export default Bubble;
