import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('Verifying your email...');
  const hasRequestedRef = useRef(false);

  useEffect(() => {
    if (hasRequestedRef.current) return;
    hasRequestedRef.current = true;

    const verify = async () => {
      try {
        const { data } = await api.get(`/auth/verify/${token}`);
        setStatus('success');
        setMessage(data.message || 'Email verified successfully. You can now log in.');
      } catch (error) {
        setStatus('error');
        setMessage(
          error.response?.data?.message || 'Verification failed or link has expired.'
        );
      }
    };

    if (token) {
      verify();
    } else {
      setStatus('error');
      setMessage('Verification token is missing.');
    }
  }, [token]);

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <h1 className="card-title">Email Verification</h1>

        {status === 'loading' && (
          <div className="loading-box">{message}</div>
        )}

        {status === 'success' && (
          <>
            <div className="alert alert-success" style={{ marginTop: '16px' }}>
              {message}
            </div>
            <Link to="/login" className="btn btn-primary btn-full">
              Go to Login
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="alert alert-error" style={{ marginTop: '16px' }}>
              {message}
            </div>
            <Link to="/register" className="btn btn-outline btn-full">
              Back to Register
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
