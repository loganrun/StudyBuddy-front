import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../reducers/authReducer'
import { signupError } from '../reducers/signupReducer'
import { Eye, EyeOff, Mail, Lock, User, GraduationCap, ArrowLeft, Sparkles, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { apiClient, errorMessage, fieldErrors } from '../api/client';
import { BIRTH_MONTHS, birthYears } from '../utils/birthDate';

const YEARS = birthYears();

function SignupPage() {
    const nav = useNavigate()
    const { state: routeState } = useLocation() // { from }: where to go after signing up
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        grade: '',
        birthMonth: '',
        birthYear: '',
        email: '',
        parentEmail: '',
        password: ''
    })
    // Set once the server asks for a parent's email because of the birth date.
    const [parentNeeded, setParentNeeded] = useState(false)
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false);

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    }

    const validatePassword = (password) => {
        return password.length >= 6
    }

    const onChange = (e) => {
        const { name, value } = e.target
        const processedValue = name === 'email' || name === 'parentEmail' ? value.toLowerCase().trim() : value

        setFormData({
            ...formData,
            [name]: processedValue
        })
        // With another birth date, the server decides again.
        if (name === 'birthMonth' || name === 'birthYear') setParentNeeded(false)

        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            })
        }
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        setErrors({})

        const newErrors = {}

        if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
        if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
        if (!formData.grade) newErrors.grade = 'Grade is required'
        if (!formData.birthMonth) newErrors.birthMonth = 'Please choose your birth month'
        if (!formData.birthYear) newErrors.birthYear = 'Please choose your birth year'

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required'
        } else if (!validateEmail(formData.email)) {
            newErrors.email = 'Please enter a valid email address'
        }

        if (parentNeeded && !validateEmail(formData.parentEmail)) newErrors.parentEmail = 'Please enter a parent’s email'

        if (!formData.password) {
            newErrors.password = 'Password is required'
        } else if (!validatePassword(formData.password)) {
            newErrors.password = 'Password must be at least 6 characters long'
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        setIsLoading(true)

        try {
            const response = await apiClient().post('/users', { ...formData, parentEmail: parentNeeded ? formData.parentEmail : undefined });
            const { token, user } = response.data;

            // Log the new student in, in the same shape as the login response.
            dispatch(loginSuccess({ token, payload: { user } }));
            nav(routeState?.from || '/dashboard')

        } catch (error) {
            setIsLoading(false)
            const byField = fieldErrors(error)
            if (byField.parentEmail && !parentNeeded) {
                // The field wasn't there yet, so show it without an error.
                setParentNeeded(true)
                delete byField.parentEmail
                setErrors(byField)
                return
            }
            setErrors(Object.keys(byField).length > 0 ? byField : { general: errorMessage(error, 'Signup failed. Please try again.') })
            dispatch(signupError(error.message));
        }
    }

    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Left Side - Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 pt-20 sm:p-12 sm:pt-20 lg:p-12 lg:pt-20 relative">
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
                        <div className="bg-cyan-500/10 p-3 rounded-xl">
                            <Sparkles className="w-8 h-8 text-cyan-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Study Buddy</h1>
                    </div>

                    <h2 className="text-3xl font-bold text-white mb-2">Create Account 🚀</h2>
                    <p className="text-slate-400 mb-6">Join thousands of students learning smarter.</p>

                    <form onSubmit={onSubmit} className="space-y-4">
                        {errors.general && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
                                ⚠️ {errors.general}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">First Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={onChange}
                                        className={`w-full bg-slate-800 border ${errors.firstName ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
                                        placeholder="John"
                                    />
                                </div>
                                {errors.firstName && <p className="mt-1 text-xs text-red-400">{errors.firstName}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Last Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={onChange}
                                        className={`w-full bg-slate-800 border ${errors.lastName ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
                                        placeholder="Doe"
                                    />
                                </div>
                                {errors.lastName && <p className="mt-1 text-xs text-red-400">{errors.lastName}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Grade Level</label>
                            <div className="relative">
                                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <select
                                    name="grade"
                                    value={formData.grade}
                                    onChange={onChange}
                                    className={`w-full bg-slate-800 border ${errors.grade ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm appearance-none`}
                                >
                                    <option value="">Select your grade</option>
                                    <option value="K">Kindergarten</option>
                                    {[...Array(12)].map((_, i) => (
                                        <option key={i + 1} value={i + 1}>Grade {i + 1}</option>
                                    ))}
                                </select>
                            </div>
                            {errors.grade && <p className="mt-1 text-xs text-red-400">{errors.grade}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="birthMonth" className="block text-sm font-medium text-slate-300 mb-1.5">Birth Month</label>
                                <select
                                    id="birthMonth"
                                    name="birthMonth"
                                    value={formData.birthMonth}
                                    onChange={onChange}
                                    aria-invalid={!!errors.birthMonth}
                                    aria-describedby="birthMonth-error"
                                    className={`w-full bg-slate-800 border ${errors.birthMonth ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
                                >
                                    <option value="">Month</option>
                                    {BIRTH_MONTHS.map((m) => <option key={m.value} value={m.value}>{m.name}</option>)}
                                </select>
                                <p id="birthMonth-error" role="alert" className="mt-1 text-xs text-red-400">{errors.birthMonth}</p>
                            </div>
                            <div>
                                <label htmlFor="birthYear" className="block text-sm font-medium text-slate-300 mb-1.5">Birth Year</label>
                                <select
                                    id="birthYear"
                                    name="birthYear"
                                    value={formData.birthYear}
                                    onChange={onChange}
                                    aria-invalid={!!errors.birthYear}
                                    aria-describedby="birthYear-error"
                                    className={`w-full bg-slate-800 border ${errors.birthYear ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
                                >
                                    <option value="">Year</option>
                                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                                </select>
                                <p id="birthYear-error" role="alert" className="mt-1 text-xs text-red-400">{errors.birthYear}</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={onChange}
                                    className={`w-full bg-slate-800 border ${errors.email ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
                                    placeholder="you@example.com"
                                />
                            </div>
                            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
                        </div>

                        {parentNeeded && (
                            <div>
                                <label htmlFor="parentEmail" className="block text-sm font-medium text-slate-300 mb-1.5">Parent’s Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input
                                        id="parentEmail"
                                        type="email"
                                        name="parentEmail"
                                        autoComplete="off"
                                        autoFocus
                                        value={formData.parentEmail}
                                        onChange={onChange}
                                        aria-invalid={!!errors.parentEmail}
                                        aria-describedby="parentEmail-help parentEmail-error"
                                        className={`w-full bg-slate-800 border ${errors.parentEmail ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
                                        placeholder="parent@example.com"
                                    />
                                </div>
                                <p id="parentEmail-help" className="mt-1 text-xs text-slate-400">A parent or guardian needs to approve your account. We’ll email them to ask.</p>
                                <p id="parentEmail-error" role="alert" className="mt-1 text-xs text-red-400">{errors.parentEmail}</p>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={onChange}
                                    className={`w-full bg-slate-800 border ${errors.password ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm`}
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
                            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-600/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>Create Account <UserPlus className="w-5 h-5" /></>
                            )}
                        </button>
                    </form>

                    <p className="text-center mt-6 text-slate-400 text-sm">
                        Already have an account? <Link to="/login" state={routeState} className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors">Log in</Link>
                    </p>
                </motion.div>
            </div>

            {/* Right Side - Illustration */}
            <div className="hidden lg:block w-1/2 bg-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute inset-0 bg-gradient-to-bl from-cyan-600/20 to-blue-600/20"></div>

                <div className="h-full flex flex-col items-center justify-center p-12 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="mb-12 relative"
                    >
                        <div className="absolute -inset-8 bg-cyan-500/20 rounded-full blur-3xl animate-pulse"></div>
                        <img
                            src="https://img.freepik.com/free-vector/cute-robot-waving-hand-cartoon-vector-icon-illustration-science-technology-icon-isolated_138676-5186.jpg"
                            alt="AI Robot Waving"
                            className="w-80 h-80 object-contain relative z-10 drop-shadow-2xl rounded-full"
                        />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <h3 className="text-3xl font-bold text-white mb-4">Join the Future of Learning</h3>
                        <p className="text-slate-400 text-lg max-w-md mx-auto">
                            Sign up today and get your own AI study companion to help you ace your classes!
                        </p>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}

export default SignupPage