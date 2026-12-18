import PropTypes from "prop-types";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

function ProtectedRoute({ userType }) {
  const user = useSelector(state => state.auth.user);
  const tutor = useSelector(state => state.tutorauth.tutor?.payload?.tutor);

  const { pathname, search } = useLocation();
  // Students come back here after logging in (the login page is for students).
  const state = userType === 'student' ? { from: `${pathname}${search}` } : null;

  const isAuthenticated = userType === 'student' ? user : tutor;

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" state={state} />;
}

ProtectedRoute.propTypes = { userType: PropTypes.oneOf(['student', 'teacher']).isRequired };

export default ProtectedRoute;


// import { Navigate,Outlet } from "react-router-dom"
// import { useSelector } from "react-redux"

// function ProtectedRoutes() {
//   const student = useSelector(state => state.auth.user)
//   const tutor = useSelector(state => state.tutorauth.tutor.payload.tutor);

    
//   return student ? <Outlet/> : <Navigate to ='/login' />
// }

// export default ProtectedRoutes