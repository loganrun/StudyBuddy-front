import Main from './pages/main'
import SignupPage from './pages/signupPage'
import LoginPage from './pages/loginPage'
import LandingPage from './pages/landingPage'
import TutoringPage from './pages/tutoringPage'
import TutorLogin from './pages/tutorLogin'
import PrivacyPolicy from './pages/privacyPolicy'
import { Route, Routes } from 'react-router-dom'
import ProtectedRoutes from './components/protectedRoutes/ProtectedRoutes'
import AccountGate from './components/protectedRoutes/AccountGate'
import Dashboard from './pages/dashboard'
import Study from './pages/study'
import Teachers from './pages/teachers'
import TutorDashboard from './pages/tutorDashboard'
import Organization from './pages/organization'
import JoinSession from './pages/joinSession'
import VoiceAgent from './pages/voiceAgent'
import ConfirmEmail from './pages/confirmEmail'
import Invite from './pages/invite'
import Join from './pages/join'
import ReportInvite from './pages/reportInvite'
import ParentApproval from './pages/parentApproval'
import ParentWithdraw from './pages/parentWithdraw'
import ParentDelete from './pages/parentDelete'
import ParentTeacherApproval from './pages/parentTeacherApproval'
import ParentRemoveTeacher from './pages/parentRemoveTeacher'
import './App.css'

function App() {


  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        {/* <Route path="/login" element={<Login />} /> */}
        <Route path="/tutorlogin" element={<TutorLogin key="login" />} />
        <Route path="/tutorsignup" element={<TutorLogin key="signup" initialTab="signup" />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/confirm-email" element={<ConfirmEmail />} />
        <Route path="/join" element={<Join />} />
        <Route path="/report-invite" element={<ReportInvite />} />
        <Route path="/parent-approval" element={<ParentApproval />} />
        <Route path="/parent-withdraw" element={<ParentWithdraw />} />
        <Route path="/parent-delete" element={<ParentDelete />} />
        <Route path="/parent-teacher-approval" element={<ParentTeacherApproval />} />
        <Route path="/parent-remove-teacher" element={<ParentRemoveTeacher />} />
        {/* Public: the page itself asks the student to log in. */}
        <Route element={<AccountGate />}>
          <Route path="/invite" element={<Invite />} />
        </Route>
        <Route path="tutoring/:documentId/:roomId/:id/:userType" element={<TutoringPage />} />
        <Route path="/voiceagent" element={<VoiceAgent />} />

        <Route path="/" element={<ProtectedRoutes userType="student" />}>
          <Route element={<AccountGate />}>
            <Route path='dashboard' element={<Dashboard />} />
            <Route path='record' element={<Main />} />
            <Route path='study' element={<Study />} />
            <Route path='joinsession' element={<JoinSession />} />
            <Route path='teachers' element={<Teachers />} />
            <Route path="/voiceagent" element={<VoiceAgent />} />
          </Route>
        </Route>

        <Route path="/" element={<ProtectedRoutes userType="teacher" />}>
          {/* <Route path="dashboard" element={<TeacherDashboard />} /> */}

          <Route path="tutordashboard" element={<TutorDashboard />} />
          <Route path="organization/:organizationId" element={<Organization />} />
          <Route path="/voiceagent" element={<VoiceAgent />} />
        </Route>
      </Routes>
    </>
  )
}

export default App


