import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Download } from 'lucide-react';
import { useSubjects } from '../../hooks/useSubjects';
import { useSubmit } from '../../hooks/useSubmit';
import { BIRTH_DATE_PROBLEMS } from '../../utils/birthDate';
import Modal, { ErrorText, labelClass, secondaryButton, solidButton } from './Modal';

const TEMPLATE = `data:text/csv;charset=utf-8,${encodeURIComponent('name,email,birth month,birth year,teacher,subjects\r\n')}`;

// How each row went, in the order to show them: what needs fixing comes first.
const RESULTS = {
  error: ['Not added', 'bg-[var(--danger-soft)] text-[var(--danger)]'],
  already_assigned: ['Already on the list', 'bg-[var(--chip)] text-[var(--ink)]'],
  assigned: ['Added', 'bg-[var(--ok-soft)] text-[var(--ok-ink)]'],
};
const ORDER = Object.keys(RESULTS);

const summary = ({ assigned, alreadyAssigned, failed }) =>
  [
    `${assigned} ${assigned === 1 ? 'student' : 'students'} added`,
    alreadyAssigned && `${alreadyAssigned} already on the list`,
    failed && `${failed} not added`,
  ].filter(Boolean).join(', ');

/**
 * Upload a class list as a CSV file and see how each row went. Calls
 * `onUpload(contents)`, which resolves to the server's report.
 */
const ClassListDialog = ({ onUpload, onClose }) => {
  const { subjects } = useSubjects();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [report, setReport] = useState(null); // { assigned, alreadyAssigned, failed, rows }

  const { busy, error, setError, run } = useSubmit(async () => {
    setReport(null);
    let contents;
    try {
      contents = await file.arrayBuffer();
    } catch { // e.g. saved again since it was chosen
      throw new Error('This file can’t be opened any more. Choose it again.');
    } finally {
      // An edited file has to be chosen again, so don't keep the old one.
      if (inputRef.current) inputRef.current.value = '';
      setFile(null);
    }
    setReport(await onUpload(contents));
  });

  const rows = report && [...report.rows].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

  return (
    <Modal title="Upload a class list" labelId="class-list-title" onClose={onClose} wide>
      <form className="flex flex-col gap-4" onSubmit={run}>
        <div className="flex flex-col gap-3 text-[15px] text-[var(--muted)]">
          <p className="m-0">Use a CSV file with one student in each row. The students go on their teachers’ lists. We don’t email them until the teacher sends the invite.</p>
          <details className="rounded-xl bg-[var(--surface-2)] p-3.5">
            <summary className="cursor-pointer font-semibold text-[var(--ink)]">What goes in the file</summary>
            <ul className="m-0 mt-2 list-disc pl-5">
              <li><strong>name</strong> and <strong>email</strong> of the student</li>
              <li><strong>birth month</strong>, like 9 or September, and <strong>birth year</strong></li>
              <li><strong>teacher</strong>: the email of a teacher who has joined</li>
              <li><strong>subjects</strong> the teacher will see, with semicolons between them, or All{subjects.length > 0 && <>. Choose from: {subjects.join(', ')}</>}</li>
            </ul>
          </details>
          <a href={TEMPLATE} download="class-list.csv" className="inline-flex items-center gap-1.5 self-start font-semibold text-[var(--accent-ink)]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download an empty class list
          </a>
        </div>
        <div>
          <label className={labelClass} htmlFor="class-list-file">CSV file</label>
          <input
            id="class-list-file"
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="block w-full text-[15px] file:mr-3 file:h-11 file:rounded-xl file:border file:border-solid file:border-[var(--line)] file:bg-[var(--surface)] file:px-4 file:font-semibold file:text-[var(--ink)]"
            onChange={(e) => { setFile(e.target.files[0] || null); setError(''); }}
          />
        </div>
        <ErrorText>{error}</ErrorText>

        {report && (
          <section aria-label="Upload results" className="flex flex-col gap-3">
            <div role="status" className="flex flex-col gap-1 text-[15px]">
              <p className="m-0 font-bold">{summary(report)}</p>
              {report.failed > 0 && <p className="m-0 text-[var(--muted)]">Fix those rows in your file, then upload the whole file again. Nobody is added twice.</p>}
              {report.alreadyAssigned > 0 && <p className="m-0 text-[var(--muted)]">Students already on the list stay as they were, even if their row has changed.</p>}
            </div>
            <div className="max-h-[320px] overflow-auto rounded-xl border border-[var(--line)]" tabIndex={0} role="region" aria-label="Results for each row">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-[var(--surface-2)] text-[13px] text-[var(--muted)] [&>th]:px-3 [&>th]:py-2 [&>th]:font-semibold">
                    <th scope="col">Row</th>
                    <th scope="col" className="w-[45%]">Student</th>
                    <th scope="col">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const [text, colors] = RESULTS[r.status];
                    return (
                      <tr key={r.row} className="align-top [&>td]:border-t [&>td]:border-[var(--line)] [&>td]:px-3 [&>td]:py-2">
                        <td>{r.row}</td>
                        <td className="[overflow-wrap:anywhere]">
                          <span className="block font-semibold">{r.name || 'No name'}</span>
                          <span className="text-[13px] text-[var(--muted)]">{r.email || 'No email'}</span>
                        </td>
                        <td>
                          <span className={`inline-flex h-[26px] items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold ${colors}`}>{text}</span>
                          {r.errors.map((e) => <p key={e.field} className="m-0 mt-1 text-[13px]">{BIRTH_DATE_PROBLEMS[e.field] || e.msg}</p>)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>{report ? 'Done' : 'Cancel'}</button>
          <button type="submit" className={solidButton} disabled={busy || !file}>{busy ? 'Uploading…' : 'Upload'}</button>
        </div>
      </form>
    </Modal>
  );
};

ClassListDialog.propTypes = {
  onUpload: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ClassListDialog;
