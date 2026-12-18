import { useState } from "react";
import PropTypes from "prop-types";
import Modal from "./modal/Modal";
import { useSelector } from "react-redux"
import AudioRecorder from "./AudioRecorder";
import { useNavigate } from 'react-router-dom'
import { apiClient, errorMessage } from '../api/client';

export function AudioManager() {
    const [showModal, setShowModal] = useState(false);

    return (
        <div className='flex flex-col justify-center items-center rounded-lg bg-white shadow-xl shadow-black/5 ring-1 ring-slate-700/10'>
            <div className='flex flex-row space-x-2 py-2 w-full px-2'>
                {navigator.mediaDevices && (
                    <>
                        <button
                            type='button'
                            onClick={() => setShowModal(true)}
                            className='flex items-center justify-center rounded-lg p-2 bg-blue text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-200'
                        >
                            <div className='w-7 h-7'><MicrophoneIcon /></div>
                            <div className='ml-2 break-text text-center text-md w-30'>Record</div>
                        </button>
                        <RecordModal show={showModal} onClose={() => setShowModal(false)} />
                    </>
                )}
            </div>
        </div>
    );
}

/** Records a lecture and uploads it to the student's account. */
function RecordModal({ show, onClose }) {
    const [audioBlob, setAudioBlob] = useState();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const subject = useSelector((state) => state.lectures.subject)
    const token = useSelector((state) => state.auth.user?.token)
    const nav = useNavigate()

    const onSubmit = async () => {
        setSaving(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('file', audioBlob);
            if (subject) formData.append('subject', subject);
            await apiClient(token).post('/audio/upload', formData);
            nav('/dashboard')
        } catch (err) {
            // The recording is still here, so it can be saved again.
            const failed = 'Couldn’t save your recording. Please try again.';
            setError(err.response?.status >= 500 ? failed : errorMessage(err, failed));
            setSaving(false);
        }
    };

    const close = () => {
        if (saving) return; // the recording would be lost if saving failed
        onClose();
        setAudioBlob(undefined);
        setError('');
    };

    return (
        <Modal
            show={show}
            title={"Recording"}
            content={
                <>
                    {"This is a demo.  Recordings are limited to 5 minutes to control server costs."}
                    <AudioRecorder onRecordingComplete={setAudioBlob} />
                    {saving && <p role='status' className='mt-3'>Saving your recording. This can take a minute…</p>}
                    {error && <p role='alert' className='mt-3 text-red-600'>{error}</p>}
                </>
            }
            onClose={close}
            submitText={saving ? "Saving…" : "Save"}
            submitEnabled={audioBlob !== undefined && !saving}
            onSubmit={onSubmit}
        />
    );
}

RecordModal.propTypes = {
    show: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};

function MicrophoneIcon() {
    return (
        <svg
            xmlns='http://www.w3.org/2000/svg'
            fill='none'
            viewBox='0 0 24 24'
            strokeWidth={1.5}
            stroke='currentColor'
        >
            <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z'
            />
        </svg>
    );
}
