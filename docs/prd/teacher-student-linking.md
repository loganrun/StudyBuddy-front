# PRD: Consent-based teacher–student linking

> Tracked in https://github.com/loganrun/StudyBuddy-back/issues/1. This file is a local copy; the issue is the source of truth.

## Problem Statement

Teachers and tutors have no safe, consent-based way to connect with their students on StudyBuddy.

Today a tutor adds a student by typing the student's email. The student is never asked. From that moment the tutor can see the student's notebook names, recent note and homework titles, and activity dates. Several problems follow:

- **Students don't consent.** Any tutor account, including one created a minute ago by a stranger, can attach itself to any student whose email it knows.
- **Parents aren't involved.** Many students are under 13 (grade runs K–12), yet both student signup and tutor connections happen without a parent. That leaves the platform out of line with COPPA.
- **The add-student response reveals accounts.** "No student account uses that email" tells anyone whether an email is registered.
- **Every tutor sees everything.** A math tutor sees the titles of a student's history notebooks and history homework.
- **Organizations aren't modelled.** A school or tutoring company can't add its teachers, give students to teachers, or remove access when a teacher leaves.
- **Students with several teachers** can't see or control who is connected to them.
- **There's no way to delete a child's data** on request, and no way to send email at all.

## Solution

Teachers and students are connected only through a **link** that the student accepts and, where required, a parent approves. Each link has its own status, subjects, history and origin (independent or organization).

- **Independent tutors** invite students by email. The student accepts. For under-13 students, the parent either approves the link (unverified tutors) or gets a notice about it (verified tutors).
- **Organizations** (schools, tutoring companies) are created by the platform after they sign an agreement that includes a consent promise. Organization admins add teachers, upload class lists and give students to teachers. The teacher then sends the invite, and the student accepts. Organization consent covers parental consent for organization use.
- **Under-13 students** sign up with a parent's email. The account is limited until the parent approves through a link in an email. After that, parents get a notice for each new teacher, with a way to remove the teacher.
- **Links are limited to subjects.** A teacher sees only notebooks in the subjects on the link. A link with no subjects means all subjects.
- **Consent can lapse.** If an under-13 account loses its consent (for example the school's links end), the account locks. Its data is deleted after 60 days unless a parent approves first. Parents can also request deletion at any time.
- **Email** is sent through Resend for invites, approvals, notices, codes and warnings.

## User Stories

### Student accounts and age

1. As a student signing up, I want to enter my birth month and year, so that the platform applies the right rules for my age.
2. As a student, I want the age question to be neutral (no hint of a "right" answer), so that I answer honestly.
3. As an existing student with no birth date on file, I want to be asked for my birth month and year once at my next login, so that my account follows the new rules.
4. As a student under 13 signing up, I want to enter a parent's email, so that my parent can approve my account.
5. As a student under 13 whose parent hasn't approved yet, I want to see a clear "waiting for your parent" screen, so that I know why I can't use the app yet.
6. As a student under 13 waiting for approval, I want to resend the approval email or change the parent's email, so that a typo doesn't leave me stuck.
7. As a student who turns 13, I want any lock caused only by my age to lift automatically, so that I don't need a parent for things I can now agree to myself.

### Parents

8. As a parent, I want an email asking me to approve my child's account, explaining what is collected and who can see it, so that I can make an informed decision.
9. As a parent, I want to approve or decline with one click from the email, without creating an account, so that it takes no effort.
10. As a parent, I want an email whenever a new teacher connects to my child, naming the teacher, their organization (if any) and the subjects they can see, so that I always know who has access.
11. As a parent, I want a link in every notice to remove that teacher, so that I can end access I don't agree with.
12. As a parent, I want to approve or decline a connection with an unverified independent tutor before it becomes active, so that strangers can't connect to my under-13 child without me.
13. As a parent, I want to request deletion of all my child's data through a signed link, so that I can exercise my rights under COPPA.
14. As a parent with two children, I want separate emails for each child, so that it's clear which child each request is about.
15. As a parent, I want links in emails to expire and work only once, so that a forwarded old email can't be misused.

### Independent tutors

16. As a tutor signing up, I want to confirm my email address, so that I can start sending invites.
17. As a tutor, I want to invite a student by email and choose the subjects I'll cover (or all subjects), so that the student knows what I'll see.
18. As a tutor, I want the invite response to always say "Invite sent", so that the app doesn't reveal whether a student has an account.
19. As a tutor, I want to see each student's link status (invited, waiting for parent, active, declined, expired, revoked), so that I know where things stand.
20. As a tutor, I want to resend an invite, which cancels the old link in it, so that a lost email doesn't block the connection.
21. As a tutor, I want to ask to add a subject to an existing link, so that I don't need a new invite when I start teaching the student something else.
22. As a tutor, I want to remove a subject from a link at once, so that I can reduce my own access without asking.
23. As a tutor, I want to remove a student, so that the link ends when we stop working together.
24. As a tutor, I want to see only notebooks in the subjects on my link, so that I'm not shown information I don't need.
25. As a tutor, I want my groups to contain only students with active links, so that ended links don't leave stale group members.
26. As a tutor, I want to invite only students with active links to live sessions, so that sessions follow the same rules as everything else.
27. As a tutor whose invite was declined, I want to know I can't re-invite that student for 30 days, so that I understand the limit.
28. As a tutor, I want clear messages when I reach my invite limits, so that I know when I can send more.

### Students and teacher links

29. As a student, I want to receive invites by email and see them in the app, so that I notice them wherever I am.
30. As a student, I want each invite to show the teacher, their organization (if any) and exactly what they'll be able to see, so that I know what I'm agreeing to.
31. As a student, I want to accept or decline an invite, so that I decide who connects to me.
32. As a student whose invite went to a different email than my account's, I want to confirm that I'm linking it to my account, so that I can use one account with all my teachers.
33. As a student accepting an organization invite sent to a different email, I want to enter a code sent to that address, so that the school can be sure the right student accepted.
34. As a student, I want a "My teachers" page listing each teacher, their subjects and their organization, so that I know who can see my activity.
35. As a student, I want to remove any teacher, so that I can end access I no longer want.
36. As a student, I want to approve or decline a teacher's request to add a subject, so that access only grows with my agreement.
37. As a student, I want to be notified when a teacher is no longer connected through an organization, so that I understand why they disappeared.
38. As a student, I want a "Report this invite" link in invite emails, so that I can flag an invite I didn't expect.
39. As a student who was already connected to tutors before this change, I want to receive fresh invites from them, so that I can confirm each connection.

### Locked accounts and deletion

40. As an under-13 student whose consent lapsed, I want to log in to a locked screen that asks for a parent's email, so that I can get the account approved again.
41. As an under-13 student with a locked account, I want my data kept for 60 days, so that a short gap doesn't wipe my notes.
42. As a parent of a locked account, I want warning emails before the data is deleted, so that I have time to approve.
43. As a student with a locked account, I want to be unable to add new data or accept invites, so that nothing new is collected without consent.
44. As a platform, I want locked accounts deleted after 60 days, with a deletion record that contains no personal data, so that we don't keep data without consent and can show that we deleted it.
45. As a tutor, I want session attendance counts to survive when a student is deleted, with the student shown as "deleted student", so that my session history still makes sense.

### Organizations

46. As the platform operator, I want to create organizations myself after they sign an agreement, and record which version of the consent agreement they signed, so that the organization's consent promise is backed by a contract.
47. As the platform operator, I want to name an organization's first admin, so that the organization can manage itself.
48. As an organization admin, I want to add and remove teachers and other admins, so that my staff list stays accurate.
49. As an organization admin, I want to upload a class list (name, email, birth month and year, teacher, subjects), so that I can set up many students at once.
50. As an organization admin, I want to add a single student and give them to a teacher, so that I can handle new students mid-term.
51. As an organization admin, I want to move a student from one teacher to another, so that the old teacher loses access and the new teacher can invite the student.
52. As an organization admin, I want to see each link's status for every student and teacher, so that I can follow up on students who haven't joined.
53. As an organization admin, I want to see totals per teacher (students, active links, sessions), so that I can see usage without seeing student activity.
54. As an organization admin, I want a teacher's organization links ended and their scheduled sessions with those students cancelled when the teacher leaves, so that access ends with employment.
55. As an organization teacher, I want students the organization gave me to appear as "assigned" so that I can send their invites, so that I don't have to type in emails.
56. As an organization teacher who is also an independent tutor, I want my own links kept when I leave the organization, so that my private students aren't affected.
57. As an under-13 student given to a teacher by an organization, I want to accept the invite without a parent step, so that school use isn't held up.
58. As an under-13 student whose account was created through an organization, I want the account to be mine, so that my notes stay with me if I change schools.

### Safety and abuse

59. As the platform, I want unverified tutors limited to 20 pending invites and 30 new invites per day, so that accounts can't be used to send spam.
60. As the platform, I want verified tutors and organization teachers to have higher limits, so that whole class lists can be invited.
61. As the platform, I want any one email address limited to 3 invites per week from all tutors combined, so that no student is flooded.
62. As the platform, I want a tutor's invites frozen for review after 3 reports, so that abusive accounts are stopped quickly.
63. As the platform, I want invites to use random single-use tokens, stored only as hashes and expiring after 14 days, so that a leaked database doesn't expose working links.
64. As the platform, I want every link status change done as a conditional update and recorded in the link's history (who, when, previous and new status), so that two clicks at once can't skip a step and we can show what happened.
65. As the platform, I want every consent and revocation logged with the time and the method used, so that we can show compliance.
66. As the platform, I want students' uploaded recordings stored under each student and access to them checked, so that one student's files can't be read by others and can all be deleted together.

## Implementation Decisions

### Domain vocabulary
- **Link:** the relationship between one tutor and one student. There is exactly one link per pair at a time, whatever the number of subjects.
- **Consent basis:** why an account may hold data: `parent` (a parent approved), `organization` (an organization's consent promise covers it) or not needed (13 and over).
- **Locked:** an under-13 account with no valid consent basis. It can be read but not changed, and is deleted after 60 days.
- **Verified tutor:** an independent tutor the platform has checked. All tutors start unverified.

### New and changed data
- **User (student):** add `birthMonth`, `birthYear`, a computed under-13 flag (worked out from the date, never stored), `parentEmail`, a parent consent subdocument (status `pending | granted | revoked`, granted time, method, token hash, log), `consentBasis`, lock state (locked time, warnings sent), and an email-confirmed flag.
- **Tutor:** remove the `students` array. Groups stay but are treated as a filter over active links. Add `verified` (default false), an email-confirmed flag, and an invites-frozen flag with the count of reports.
- **TutorStudentLink (new collection):** `tutor`, `student` (empty until accepted), `inviteEmail`, `organization` (empty for independent links), `subjects` (empty means all), `pendingSubjects`, `status`, `assignedBy`, `initiatedBy` (always "teacher" for now), token hash, `expiresAt`, birth month and year carried from a class list, `history` of `{ from, to, by, at }`, and timestamps. Unique index on tutor + student while the status is `invited`, `awaiting_parent` or `active`. Indexes on tutor + createdAt and inviteEmail + createdAt for invite limits.
- **Organization (new):** name, and a consent promise `{ by, at, agreementVersion }`.
- **Membership (new):** organization, tutor, role `admin | teacher`, status.
- **Deletion log (new):** hashed ID, date, reason. No personal data.
- **Subjects:** a fixed list shared by notebooks and links. Existing free-text notebook subjects are mapped to it once.
- **Notebook files:** recordings move to a path under each student, so they can be deleted together.

### Link states
```
assigned ──(teacher sends)──► invited ──(student accepts)──► awaiting_parent ──(parent approves)──► active
   │                            │  │                              │
   │                            │  └─(student accepts, no parent approval needed)──────────────────► active
   │                            └─(declines / expires)─► declined / expired
   └─(org unassigns)─► revoked          parent declines / 14 days pass ─► declined / expired
active ──(student, parent, tutor or org removes / membership ends / account deleted)──► revoked
```
- `awaiting_parent` applies only when the student is under 13, the consent basis is `parent`, and the tutor is independent and unverified. In every other under-13 case, the link becomes `active` and the parent gets a notice.
- Locked accounts can't accept invites. The invite waits and eventually expires.
- Every change is a conditional update on the expected current status, and is added to `history`.

### Invites
- When the invite's email matches the signed-in account, accepting takes one click. When it doesn't, the student confirms. For organization invites, the student also enters a one-time code sent to the invited email.
- Tokens are random and single-use, stored only as hashes, and expire after 14 days. Resending issues a new token and cancels the old one.
- After a decline, the same tutor can't invite the same student for 30 days. The platform operator can lift this.
- Invite responses never say whether an account exists. This replaces the current "No student account uses that email" behaviour.
- Tutors must confirm their email before they can invite anyone.
- Limits: unverified tutors 20 pending and 30 per day; verified and organization teachers about 200 per day; 3 per week for each invited email across all tutors. Counted from links in the database.
- Every invite email has a "Report this invite" link. 3 reports freeze the tutor's invites.

### Subjects on links
- A teacher's student view shows only notebooks whose subject is on the link. An empty list shows everything.
- Adding a subject is a request (`pendingSubjects`) that the student approves, and the parent gets a notice. Removing a subject takes effect at once.
- Organization admins set subjects when giving a student to a teacher, and the invite carries them over.

### Organizations
- Organizations are created by the platform operator through an internal script or route, not by users.
- Admins are tutor accounts with an admin membership. There is no separate admin login.
- Admins see link statuses and totals, never student activity.
- When a membership ends, all links with that organization are revoked and that teacher's scheduled sessions with those students are cancelled. Links the teacher made independently stay.
- Moving a student revokes the old link and creates an `assigned` link for the new teacher.
- Accounts created from organization invites belong to the student. Organizations own only the links.

### Consent, locking and deletion
- Under-13 signup sets the consent basis to `parent` once the parent approves. Accounts created from organization invites use `organization` as their consent basis.
- An under-13 account becomes locked when it has no valid consent basis: the parent hasn't approved, the parent revoked consent, or its last organization link ended and no parent has approved.
- Turning 13 unlocks the account automatically.
- Deletion of everything a student owns is one operation: the student, notebooks, conversations, lectures and their stored files, workbooks with their notes and sources, and links. Session records keep a "deleted student" entry in place of the student. A deletion log entry is written. Parent deletion requests use the same operation.

### Email
- A mailer module offers `sendEmail({ to, template, data })`. It logs to the console in development and sends through Resend in production.
- Templates are kept in code: tutor email confirmation, invite, organization verification code, parent signup approval, parent link approval, parent notice, subject request, removal notice, lock warnings, deletion confirmation.
- The sending domain must have SPF, DKIM and DMARC set up.

### Scheduled sweep
- A daily `runDailySweep(now)` run by node-cron inside the server (production is a single EC2 instance under pm2). It's safe to run more than once a day: it sends lock warnings not yet sent (around day 30, 53 and 59) and deletes accounts past day 60.
- Invite expiry is checked when an invite is read, not by the sweep. Organization revocations happen when the membership changes.

### API shape (by area)
- Tutor: send invite, resend, list links, remove link, request subject, remove subject.
- Student: list invites, accept (with confirmation or code when needed), decline, list teachers, remove teacher, approve or decline a subject request, provide birth date, provide parent email.
- Parent (signed links, no login): approve or decline the account, approve or decline a link, remove a teacher, request deletion.
- Organization admin: manage members, upload a class list, add a student, give or move a student, see link statuses and totals.
- Internal: create an organization and its first admin, verify a tutor, lift a re-invite block, review reports.
- Public: report an invite.

### Rollout
1. Foundations: mailer, tutor email confirmation, birth month and year, fixed subject list and mapping.
2. Links for independent tutors: the link model, invite flows, subject scoping, limits and reports, removing the roster array and sending fresh invites to existing roster students (there are no production users to keep connected). Until phase 3 ships, under-13 students can't accept invites ("Ask a parent — coming soon").
3. Parental consent: parent email and consent, the account lock, `awaiting_parent`, parent notices.
4. Deletion and the sweep: the deletion operation, parent deletion requests, the daily sweep and warning emails, moving stored files under each student and checking access to uploads.
5. Organizations: organizations, memberships, class lists, giving and moving students, admin totals, revocation when a teacher leaves.

## Testing Decisions

- **Test only external behaviour:** HTTP requests and responses, the emails the mailer receives, and what a later request sees. Don't test model internals or private helpers.
- **Main seam: HTTP.** App creation is split from `listen()` (a new `createApp()`) so tests can load the real routes without a server. Tests use supertest against an in-memory MongoDB (`mongodb-memory-server`).
- **Mailer seam:** a version of the mailer for tests that captures messages. Tests read the signed links and codes out of captured emails and use them over HTTP, which tests every token flow from start to finish.
- **Clock seam:** `runDailySweep(now)` takes the current date, so tests jump to days 30, 53, 59 and 60 without waiting. Age checks also take a date.
- **Storage seam:** file deletion goes through a small storage interface (delete by prefix), with a fake in tests.
- **Runner:** Vitest, which works with this ESM project without extra setup.
- **To cover:** every link state change and every disallowed one; invites with matching and different emails, including the organization code; expiry and resend cancelling the old token; the 30-day re-invite block; invite limits and identical responses when limited; reports freezing a tutor; subject scoping of the student view; subject requests and removals; parent approval at signup; the parent step for unverified tutors only; notices otherwise; locking when consent lapses; unlocking at 13; sweep warnings and deletion at day 60; the full deletion (including sessions keeping a deleted-student entry); organization class lists, moving students, and revocation when a teacher leaves; admins seeing totals but no student activity.
- **Prior art:** none. The repo has no tests yet, so this feature adds the test setup, and these tests become the pattern for the rest of the codebase.

## Out of Scope

- Students starting connections (teacher codes, search, marketplace). Links are started by teachers only, recorded as `initiatedBy: 'teacher'`.
- Parent accounts or a parent dashboard (email links only for now).
- Student accounts without an email (usernames, class codes, printed login cards).
- Self-serve organization creation.
- Organization admins seeing student activity.
- Tutor verification process (ID or background checks). Only the `verified` flag and the operator action to set it are in scope.
- Finer permissions than subjects (for example per-notebook sharing).
- Any frontend work beyond what's needed to describe the API. The student, tutor, parent and admin screens are tracked in the frontend repo.

## Further Notes

- The consent wording (what parents approve at signup, and that it covers later teacher connections with a notice) and the organization consent promise should be reviewed by a lawyer before launch.
- The current add-student route lets any tutor attach any student and reveals which emails have accounts. Phase 2 removes both.
- Current recording uploads appear to have no access check and are stored with public-looking names. Phase 4 confirms and fixes this.
- Lecture and conversation records refer to students by a string ID rather than a reference. Deletion has to match on that string.
