import { useState } from 'react';
import PropTypes from 'prop-types';
import { X, BookOpen, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { apiClient, errorMessage, fieldErrors } from '../api/client';
import { useSubjects } from '../hooks/useSubjects';
import { addNotebook, updateNotebook } from '../reducers/authReducer';

/** Creates a notebook and opens it, or edits the name and subject of `notebook`. */
const NotebookDialog = ({ notebook, onClose }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth.user);
  const { subjects, loading, error: subjectsError, retry } = useSubjects();
  const [formData, setFormData] = useState({ name: notebook?.name || '', subject: notebook?.subject || '' });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Notebooks made before the fixed list can have a subject that isn't on it.
  const listed = subjects.includes(formData.subject);
  const oldSubject = subjects.length > 0 && formData.subject && !listed ? formData.subject : '';

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '', submit: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!listed) newErrors.subject = 'Please choose a subject from the list';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    const api = apiClient(auth.token);
    try {
      if (notebook) {
        const { data } = await api.put(`/users/notebooks/${notebook._id}`, formData);
        dispatch(updateNotebook(data));
      } else {
        const { data } = await api.post('/users/notebooks', { ...formData, owner: auth.payload.user.id });
        dispatch(addNotebook(data));
        navigate('/study', {
          state: {
            subject: data.subject,
            name: data.name,
            url: '',
            transcript: '',
            date: new Date().toLocaleDateString(),
            _id: data._id,
            notes: [],
            summary: '',
            roomId: `room_${Date.now()}`
          }
        });
      }
      onClose();
    } catch (err) {
      const byField = fieldErrors(err);
      setErrors(
        byField.name || byField.subject
          ? byField
          : { submit: errorMessage(err, notebook ? 'Couldn’t save the notebook.' : 'Couldn’t create the notebook.') }
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600">
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-white" />
            <h2 className="text-2xl font-bold text-white">{notebook ? 'Edit Notebook' : 'Create New Notebook'}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="h-6 w-6 text-white" />
          </button>
        </div>
        
        {/* Modal Content */}
        <div className="p-6">
          <div className="mb-6">
            <p className="text-gray-600 text-lg">
              {notebook
                ? 'Change the name or subject of this notebook.'
                : 'Let’s create a new learning notebook! Fill in the details below to get started.'}
            </p>
          </div>

          <form id="notebook-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Name Input */}
            <div>
              <label htmlFor="name" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <User className="h-4 w-4" />
                Notebook Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter a name for your notebook (e.g., My Math Notes)"
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-gray-900 placeholder-gray-500 ${
                  errors.name 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-300 focus:border-blue-500 bg-white'
                }`}
              />
              {errors.name && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <span className="font-medium">⚠️</span>
                  {errors.name}
                </p>
              )}
            </div>

            {/* Subject Input */}
            <div>
              <label htmlFor="subject" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <BookOpen className="h-4 w-4" />
                Subject
              </label>
              <select
                id="subject"
                name="subject"
                value={listed ? formData.subject : ''}
                onChange={handleInputChange}
                disabled={!subjects.length}
                aria-invalid={!!errors.subject}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-gray-900 ${
                  errors.subject 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-300 focus:border-blue-500 bg-white'
                }`}
              >
                <option value="">{loading ? 'Loading subjects…' : 'Choose a subject'}</option>
                {subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
              </select>
              {oldSubject && (
                <p className="mt-2 text-sm text-gray-600">
                  “{oldSubject}” isn’t on the subject list. Choose the closest match.
                </p>
              )}
              {subjectsError && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                  {subjectsError}{' '}
                  <button type="button" onClick={retry} className="font-semibold underline">Try again</button>
                </p>
              )}
              {errors.subject && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <span className="font-medium">⚠️</span>
                  {errors.subject}
                </p>
              )}
            </div>

            {/* Submission Error */}
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-red-600 flex items-center gap-2">
                  <span className="font-medium">⚠️</span>
                  {errors.submit}
                </p>
              </div>
            )}
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="notebook-form"
            disabled={isSubmitting}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              isSubmitting
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:scale-105 shadow-lg'
            }`}
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                {notebook ? 'Saving...' : 'Creating...'}
              </div>
            ) : (
              notebook ? 'Save Changes' : 'Create Notebook'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

NotebookDialog.propTypes = {
  notebook: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string,
    subject: PropTypes.string,
  }), // leave out to create a new one
  onClose: PropTypes.func.isRequired,
};

export default NotebookDialog;
