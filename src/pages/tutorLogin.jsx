import PropTypes from 'prop-types'
import TutorAccessCard from '../components/tutor/TutorAccessCard';
import TutorAccessLayout from '../components/tutor/TutorAccessLayout';

/** /tutorlogin and /tutorsignup: the card's tabs switch between logging in and signing up. */
function TutorLogin({ initialTab = 'login' }) {
    return (
        <TutorAccessLayout>
            <TutorAccessCard initialTab={initialTab} />
        </TutorAccessLayout>
    )
}

TutorLogin.propTypes = { initialTab: PropTypes.oneOf(["login", "signup"]) }

export default TutorLogin
