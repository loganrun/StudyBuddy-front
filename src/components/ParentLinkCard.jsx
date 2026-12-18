import PropTypes from 'prop-types';
import PublicPage from './PublicPage';
import { secondaryButton } from './tutor/Modal';

const ERROR_TITLES = {
  invalid: 'This link isn’t valid',
  used: 'This link was already used',
  expired: 'This link has expired',
  deleted: 'This account was deleted',
  ended: 'This request was taken back',
  removed: 'This teacher isn’t connected any more',
  locked: 'The account needs your approval first',
};

/**
 * Page for a link in an email to a parent: no login, the token is the proof.
 * Shows `error` ({ code, message }) instead of `children` if there is one. An
 * error without a code isn't about the link, so `onRetry` is offered.
 */
const ParentLinkCard = ({ title, error, onRetry, children }) => (
  <PublicPage>
    <main className="flex w-full max-w-[560px] flex-col gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-[15px] sm:p-8">
      <h1 className="m-0 text-2xl font-extrabold leading-tight">{error ? ERROR_TITLES[error.code] || 'Something went wrong' : title}</h1>
      {error ? (
        <>
          <p role="alert" className="m-0 text-[var(--muted)]">{error.message}</p>
          {!error.code && <button type="button" className={`${secondaryButton} self-start`} onClick={onRetry}>Try again</button>}
        </>
      ) : children}
    </main>
  </PublicPage>
);

ParentLinkCard.propTypes = {
  title: PropTypes.string.isRequired,
  error: PropTypes.shape({ code: PropTypes.string, message: PropTypes.string.isRequired }),
  onRetry: PropTypes.func,
  children: PropTypes.node,
};

export default ParentLinkCard;
