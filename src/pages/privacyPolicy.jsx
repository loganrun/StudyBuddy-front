import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Brain } from 'lucide-react';

const CONTACT = {
  email: 'privacy@studybuddy-example.com',
  phone: '(555) 123-4567',
  address: 'Study Buddy, 123 Learning Lane, Suite 400, Los Angeles, CA 90045',
};

const RETENTION = [
  {
    category: 'Session Audio & Video Recordings',
    purpose: 'Private lesson review by the parent, child, and assigned tutor.',
    timeframe: <><strong>90 days</strong> after the lesson date (or earlier upon parent request).</>,
    method: 'Automated permanent purge from cloud storage and database.',
  },
  {
    category: 'Whiteboard / Lesson Artifacts',
    purpose: 'Reviewing lesson work and tracking tutoring progress.',
    timeframe: <><strong>180 days</strong> after the lesson date, or <strong>30 days</strong> after account closure.</>,
    method: 'Automated permanent deletion.',
  },
  {
    category: 'Child Sub-Profile (First Name/Nickname, Grade)',
    purpose: 'Operating the student’s tutoring account and matching with tutors.',
    timeframe: <>Duration of active parent account; deleted within <strong>30 days</strong> of account closure or consent revocation.</>,
    method: 'Permanent database erasure.',
  },
  {
    category: 'Pending / Unconsented Registration Data',
    purpose: 'Obtaining Verifiable Parental Consent prior to activation.',
    timeframe: <><strong>14 days</strong> if parental consent is not completed.</>,
    method: 'Automated permanent deletion.',
  },
  {
    category: 'Technical & Security Logs (IP / Session Tokens)',
    purpose: 'Maintaining platform security, uptime, and fraud/abuse prevention.',
    timeframe: <><strong>30 to 90 days</strong> (rolling window).</>,
    method: 'Automated log rotation and purge.',
  },
  {
    category: 'Parental Consent & Compliance Records',
    purpose: 'Demonstrating regulatory compliance with COPPA requirements.',
    timeframe: 'Retained as required by law for audit/compliance verification (minimum 3 years after consent ends).',
    method: 'Encrypted archival storage; restricted internal access.',
  },
];

const SECTIONS = [
  { id: 'information-we-collect', title: '1. Information We Collect' },
  { id: 'age-restrictions', title: '2. Age Restrictions & AI Chat Access' },
  { id: 'how-we-use', title: '3. How We Use Information' },
  { id: 'no-sale', title: '4. No Sale of Personal Information & Limited Service Providers' },
  { id: 'retention', title: '5. Written Data Retention & Deletion Policy' },
  { id: 'parental-rights', title: '6. Parental Rights: Access, Review, Refusal & Deletion' },
  { id: 'security', title: '7. Information Security Program' },
  { id: 'california', title: '8. Additional Rights for California Residents (CCPA/CPRA)' },
  { id: 'changes', title: '9. Changes to This Privacy Policy' },
  { id: 'contact', title: '10. Contact Us' },
];

const Section = ({ id, children }) => {
  const { title } = SECTIONS.find((s) => s.id === id);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8 border-t border-slate-800 pt-10">
      <h2 id={`${id}-title`} className="mb-5 text-2xl font-bold text-white text-balance">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
};
Section.propTypes = { id: PropTypes.string.isRequired, children: PropTypes.node.isRequired };

const H3 = ({ children }) => <h3 className="pt-2 text-lg font-semibold text-white">{children}</h3>;
H3.propTypes = { children: PropTypes.node.isRequired };

const List = ({ ordered = false, children }) => {
  const Tag = ordered ? 'ol' : 'ul';
  return <Tag className={`space-y-2 pl-6 ${ordered ? 'list-decimal' : 'list-disc'} marker:text-slate-500`}>{children}</Tag>;
};
List.propTypes = { ordered: PropTypes.bool, children: PropTypes.node.isRequired };

const B = ({ children }) => <strong className="font-semibold text-white">{children}</strong>;
B.propTypes = { children: PropTypes.node.isRequired };

const MailLink = () => (
  <a href={`mailto:${CONTACT.email}`} className="font-medium text-cyan-300 underline-offset-2 hover:underline">{CONTACT.email}</a>
);

/** /privacy: the Privacy Policy & Children’s Online Privacy Notice. */
const PrivacyPolicy = () => {
  // Links from the bottom of other pages would otherwise open this mid-page.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 font-sans">
      <header className="container mx-auto flex items-center justify-between gap-4 px-6 py-6">
        <Link to="/" className="flex items-center gap-2 whitespace-nowrap text-white">
          <Brain className="h-8 w-8 text-indigo-400" aria-hidden="true" />
          <span className="text-2xl font-bold tracking-tight">Study Buddy</span>
        </Link>
        <Link to="/" className="flex items-center gap-2 whitespace-nowrap text-slate-400 transition-colors hover:text-white">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Back to Home
        </Link>
      </header>

      <main className="container mx-auto max-w-3xl px-6 pb-24 pt-8 leading-relaxed">
        <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl text-balance">
          Privacy Policy &amp; Children’s Online Privacy Notice
        </h1>

        <dl className="mt-6 grid gap-x-6 gap-y-2 rounded-2xl border border-slate-800 bg-slate-800/40 p-5 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold text-slate-400">Effective Date</dt><dd>December 20, 2026</dd>
          <dt className="font-semibold text-slate-400">Last Updated</dt><dd>December 20, 2026</dd>
          <dt className="font-semibold text-slate-400">Operator</dt><dd>Study Buddy</dd>
          <dt className="font-semibold text-slate-400">Contact Email</dt><dd><MailLink /></dd>
          <dt className="font-semibold text-slate-400">Mailing Address</dt><dd>{CONTACT.address}</dd>
          <dt className="font-semibold text-slate-400">Phone</dt><dd>{CONTACT.phone}</dd>
        </dl>

        <div className="mt-8 space-y-4">
          <p>
            At <B>Study Buddy</B>, we are committed to protecting the privacy and safety of students, parents, and educators. This Privacy
            Policy explains how we collect, use, store, protect, and delete personal information on our website and online tutoring
            platform, including our dedicated practices for children under 13 under the federal <B>Children’s Online Privacy Protection
            Act (COPPA)</B> and the FTC’s amended COPPA Rule.
          </p>
          <p>
            Because our platform serves students in grades 3 through 12, we treat all users identified as under 13 with full COPPA protections.
          </p>
        </div>

        <nav aria-label="Contents" className="mt-8 rounded-2xl border border-slate-800 p-5">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-400">Contents</p>
          <ol className="space-y-1.5 text-sm">
            {SECTIONS.map(({ id, title }) => (
              <li key={id}><a href={`#${id}`} className="text-cyan-300 underline-offset-2 hover:underline">{title}</a></li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-10">
          <Section id="information-we-collect">
            <H3>A. From Parents and Legal Guardians (Sole Account Holders)</H3>
            <p>To create an account, manage tutoring sessions, and verify consent, we collect:</p>
            <List>
              <li><B>Contact &amp; Account Information:</B> Parent’s full name, email address, password (stored securely hashed), and optional phone number for account notifications.</li>
              <li><B>Consent Records:</B> Timestamped logs of parental notices sent, consent granted (or revoked), and verification details.</li>
            </List>

            <H3>B. From Children Under Age 13 (Sub-Profiles)</H3>
            <p>
              We practice strict <B>data minimization</B> and do not require children under 13 to provide an email address, phone number,
              or full legal name to participate in tutoring. With <B>Verifiable Parental Consent (VPC)</B>, we collect:
            </p>
            <List>
              <li><B>Basic Profile Details:</B> A child’s first name (or nickname), grade level, and optional avatar.</li>
              <li><B>Live Classroom Video &amp; Audio:</B> During scheduled live tutoring sessions, our platform transmits real-time video and audio of the child’s voice and likeness. If the parent has consented to session recording, these sessions are recorded for private review.</li>
              <li><B>Whiteboard &amp; Lesson Artifacts:</B> Notes, drawings, or uploaded study materials created during a tutoring session.</li>
              <li><B>Technical / Persistent Identifiers:</B> Strictly necessary session tokens, IP addresses, and basic device/browser information used solely to maintain connection stability, security, and support for internal operations.</li>
            </List>
            <p><B>What We Do NOT Collect from Children Under 13:</B></p>
            <List>
              <li>We <B>do not</B> collect biometric identifiers (such as voiceprints or facial templates) or government-issued ID numbers from children.</li>
              <li>We <B>do not</B> use third-party advertising trackers, behavioral analytics pixels, or cross-site cookies inside child-facing screens.</li>
              <li>We <B>do not</B> collect precise geolocation data from children.</li>
            </List>
          </Section>

          <Section id="age-restrictions">
            <List>
              <li><B>No AI Chat for Children Under 13:</B> Our AI-powered tutoring and chat features are <B>strictly restricted to students aged 13 and older</B> (and parents/tutors). Children under 13 do <B>not</B> have access to AI chat interfaces, automated text-generation tools, or open-ended AI voice chat.</li>
              <li><B>Neutral Age Screening:</B> During registration or profile creation, we use a neutral age-screening process to determine a student’s age group. Users identified as under 13 are automatically placed in a COPPA-protected experience with AI chat features disabled at both the user-interface and server levels.</li>
              <li><B>No AI Model Training on Children’s Data:</B> Personal information, audio, video, and lesson materials from children under 13 are <B>never</B> used to train, fine-tune, or improve artificial intelligence models.</li>
            </List>
          </Section>

          <Section id="how-we-use">
            <p>We use the personal information we collect strictly to provide and support our educational services:</p>
            <List>
              <li><B>Live Tutoring Delivery:</B> Connecting students with their assigned tutors via real-time video, audio, and shared whiteboards.</li>
              <li><B>Private Session Review:</B> Storing session recordings solely so the authenticated parent, child, and assigned tutor can review past lessons.</li>
              <li><B>Account &amp; Safety Operations:</B> Authenticating users, preventing fraud or abuse, maintaining system security, troubleshooting technical issues, and communicating with parents.</li>
              <li><B>Legal Compliance:</B> Fulfilling our statutory obligations under COPPA and other applicable laws.</li>
            </List>
            <p>
              We <B>never</B> condition a child’s participation in live tutoring on providing more personal information than is reasonably
              necessary to participate in the session.
            </p>
          </Section>

          <Section id="no-sale">
            <p>
              <B>We do not sell, rent, or monetize personal information</B> collected from parents, students, or children under 13 to third
              parties. We do not disclose children’s personal information for targeted advertising, behavioral profiling, or commercial marketing.
            </p>
            <p>
              We share personal information <B>only</B> with vetted, <B>integral service providers</B> whose services are strictly necessary to
              operate our platform (for example, our WebRTC live-video infrastructure provider, encrypted cloud storage provider, and
              transactional email delivery service).
            </p>
            <List>
              <li><B>Written Security Assurances:</B> Prior to sharing any children’s personal information with a service provider, we take reasonable steps to confirm they can protect it and obtain <B>written assurances</B> (such as a Data Processing Agreement) requiring them to maintain the confidentiality, security, and integrity of the data and prohibiting them from using it for their own purposes or AI training.</li>
              <li><B>Separate Opt-In for Any Non-Integral Sharing:</B> If Study Buddy ever introduces an optional feature that involves disclosing a child’s personal information to an outside third party (such as featuring a tutoring clip in public outreach), we will seek <B>separate, unbundled verifiable parental consent</B> specific to that clip and purpose. Parents can decline any such request with no impact on their child’s tutoring access.</li>
            </List>
          </Section>

          <Section id="retention">
            <p className="text-sm text-slate-400">16 C.F.R. § 312.10</p>
            <p>
              In compliance with the amended COPPA Rule, Study Buddy <B>does not retain children’s personal information indefinitely</B>. We
              retain data only for the specific purposes and fixed timeframes outlined below, after which it is permanently deleted or
              securely anonymized:
            </p>

            {/* Wide screens: a table. Phones: one card per row. */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-800 md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/70 text-white">
                  <tr>
                    {['Data Category', 'Purpose & Business Need', 'Retention Timeframe', 'Deletion Method'].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {RETENTION.map((row) => (
                    <tr key={row.category} className="align-top">
                      <th scope="row" className="px-4 py-3 font-semibold text-white">{row.category}</th>
                      <td className="px-4 py-3">{row.purpose}</td>
                      <td className="px-4 py-3">{row.timeframe}</td>
                      <td className="px-4 py-3">{row.method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="space-y-3 md:hidden">
              {RETENTION.map((row) => (
                <li key={row.category} className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4 text-sm">
                  <p className="mb-3 font-semibold text-white">{row.category}</p>
                  <dl className="space-y-2">
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Purpose &amp; business need</dt><dd>{row.purpose}</dd></div>
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Retention timeframe</dt><dd>{row.timeframe}</dd></div>
                    <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Deletion method</dt><dd>{row.method}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="parental-rights">
            <p>Parents and legal guardians of children under 13 have the right to:</p>
            <List ordered>
              <li><B>Review Personal Information:</B> Request access to (or view directly in your parent dashboard) the personal information and session recordings we hold regarding your child.</li>
              <li><B>Delete Information or Recordings:</B> Delete individual session recordings at any time via your parent dashboard, or request permanent deletion of your child’s profile and all associated records.</li>
              <li><B>Refuse Further Collection or Recording:</B> Turn off session recording for future lessons or revoke parental consent altogether without penalty.</li>
            </List>
            <p><B>How to Exercise Your Rights:</B></p>
            <List>
              <li><B>Self-Service:</B> Log in to your Parent Dashboard at <B>https://app.studybuddy-example.com/parent-dashboard</B> to view recordings, delete files, disable future recording, or delete your account.</li>
              <li><B>Direct Request:</B> Email us at <MailLink /> with the subject line <em>“COPPA Parental Request”</em>. We will verify your identity as the parent on file and process access or deletion requests within <B>10 business days</B> (and generally much sooner).</li>
            </List>
          </Section>

          <Section id="security">
            <p>
              Study Buddy maintains a <B>written Information Security Program</B> designed to protect the confidentiality, security, and
              integrity of personal information collected from children and parents. Our safeguards include:
            </p>
            <List>
              <li><B>Encryption:</B> Data is encrypted in transit (TLS/HTTPS and encrypted WebRTC streams) and at rest in cloud storage.</li>
              <li><B>Access Controls:</B> Strict role-based authentication ensures that session recordings and student profiles can be accessed only by the authenticated parent, the student, and the assigned tutor.</li>
              <li><B>Ongoing Oversight:</B> We designate responsible personnel to oversee children’s data security, perform annual risk assessments, regularly test technical safeguards, and review our security program annually.</li>
            </List>
          </Section>

          <Section id="california">
            <p>
              Because Study Buddy operates in California, California residents also have rights under the California Consumer Privacy Act
              (as amended by the California Privacy Rights Act), including:
            </p>
            <List>
              <li>The right to know what personal information we collect, use, and disclose.</li>
              <li>The right to request deletion or correction of personal information.</li>
              <li>The right to <B>non-discrimination</B> for exercising privacy rights.</li>
              <li>Confirmation that we <B>do not sell or share</B> personal information (including for cross-context behavioral advertising) for users of any age, and we do not have actual knowledge of selling or sharing personal information of minors under 16.</li>
            </List>
          </Section>

          <Section id="changes">
            <p>
              We may update this Privacy Policy periodically to reflect changes in our technology, tutoring services, or applicable laws.
              When we make material changes affecting the collection, use, or disclosure of personal information from children under 13,
              we will post the updated policy on this page, update the “Last Updated” date above, and send a <B>direct notice email</B> to
              parents (and obtain renewed verifiable consent where required by law).
            </p>
          </Section>

          <Section id="contact">
            <p>
              If you have questions about this Privacy Policy, our data retention schedule, or your child’s privacy on Study Buddy, please
              contact us:
            </p>
            <List>
              <li><B>Email:</B> <MailLink /></li>
              <li><B>Phone:</B> {CONTACT.phone}</li>
              <li><B>Mail:</B> {CONTACT.address}</li>
            </List>
          </Section>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
