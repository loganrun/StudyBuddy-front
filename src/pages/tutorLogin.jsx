import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import TutorAccessCard from '../components/tutor/TutorAccessCard';

/** /tutorlogin and /tutorsignup: the card's tabs switch between logging in and signing up. */
function TutorLogin({ initialTab = 'login' }) {
    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Left Side - Form */}
            <div className="w-full lg:w-1/2 flex flex-col px-4 pt-20 pb-8 sm:px-12 sm:pb-12 lg:p-12 relative">
                <Link to="/" className="absolute top-6 left-4 sm:top-8 sm:left-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
                    <ArrowLeft className="w-5 h-5" /> Back to Home
                </Link>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-[460px] w-full m-auto"
                >
                    <TutorAccessCard initialTab={initialTab} />
                </motion.div>
            </div>

            {/* Right Side - Illustration */}
            <div className="hidden lg:block w-1/2 bg-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40"></div>

                <div className="h-full flex flex-col items-center justify-center p-12 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <h3 className="text-3xl font-bold text-white mb-4">Empower Students Worldwide</h3>
                        <p className="text-slate-400 text-lg max-w-md mx-auto">
                            Join our community of expert tutors and help students achieve their academic goals with the power of AI.
                        </p>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}

TutorLogin.propTypes = { initialTab: PropTypes.oneOf(["login", "signup"]) }

export default TutorLogin