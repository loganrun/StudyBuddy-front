import { useState } from 'react'
import { useNavigate, Link, NavLink } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { loginSuccess, loginError } from '../reducers/tutorauthReducer';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, GraduationCap, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios'

const tutorAuth = import.meta.env.VITE_TUTOR_AUTH_URL;

function TutorLogin() {
    const nav = useNavigate()
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    })
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false);

    const onChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
        // Clear error when user types
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            })
        }
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        setErrors({})

        if (!formData.email || !formData.password) {
            setErrors({ general: 'Please fill in all fields' })
            return
        }

        setIsLoading(true)

        try {
            const response = await axios.post(tutorAuth, formData);
            const tutor = response.data;
            dispatch(loginSuccess(tutor));
            nav('/tutordashboard')

        } catch (error) {
            setIsLoading(false)
            if (error.response) {
                setErrors({ general: error.response.data?.message || 'Login failed. Please check your credentials.' })
            } else {
                setErrors({ general: 'Network error. Please check your connection.' })
            }
            dispatch(loginError(error.message));
        }
    }

    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Left Side - Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 sm:p-12 lg:p-12 relative">
                <Link to="/" className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
                    <ArrowLeft className="w-5 h-5" /> Back to Home
                </Link>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-md w-full mx-auto"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-indigo-500/10 p-3 rounded-xl">
                            <GraduationCap className="w-8 h-8 text-indigo-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Study Buddy <span className="text-indigo-400">Tutors</span></h1>
                    </div>

                    <nav aria-label="Tutor account" className="grid grid-cols-2 gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1 mb-8">
                        <NavLink to="/tutorlogin" replace className="flex h-10 items-center justify-center rounded-lg bg-indigo-600 text-white text-sm font-semibold">
                            Log in
                        </NavLink>
                        <NavLink to="/tutorsignup" replace className="flex h-10 items-center justify-center rounded-lg text-slate-400 hover:text-white text-sm font-semibold transition-colors">
                            Sign up
                        </NavLink>
                    </nav>

                    <h2 className="text-3xl font-bold text-white mb-2">Welcome Back, Tutor! 🎓</h2>
                    <p className="text-slate-400 mb-8">Ready to inspire the next generation of learners?</p>

                    <form onSubmit={onSubmit} className="space-y-6">
                        {errors.general && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
                                ⚠️ {errors.general}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={onChange}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                                    placeholder="tutor@studybuddy.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={onChange}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-10 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            <div className="flex justify-end mt-2">
                                <a href="#" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">Forgot password?</a>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>Login to Dashboard <LogIn className="w-5 h-5" /></>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-800 text-center">
                        <p className="text-slate-500 text-sm">
                            Not a tutor? <Link to="/login" className="text-slate-400 hover:text-white font-medium transition-colors">Student Login</Link>
                        </p>
                    </div>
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

export default TutorLogin