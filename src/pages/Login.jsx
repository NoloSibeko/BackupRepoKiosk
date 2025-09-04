import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { handleLogin } from '../api/auth';
import SingularImage from '../images/SingularSocialSharingImage.png';

const Login = ({ toggleAuthMode }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    try {
      const response = await handleLogin({
        email: formData.email,
        password: formData.password,
      });

      if (response?.token) {
        localStorage.setItem('authToken', response.token);
        navigate('/dashboard');
      } else if (response?.message) {
        // Handle specific error messages from backend
        setError(response.message);
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      console.error('Login failed:', err);
      // Handle inactive user case specifically
      const errorMessage = err.response?.data?.message || err.message || 'Login failed';
      setError(errorMessage);
      
      // You could add specific handling for inactive users
      if (errorMessage.toLowerCase().includes('inactive')) {
        // Optionally add a contact support link
        setError(`${errorMessage} Please contact support.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const textFieldStyles = {
    mb: 2,
    backgroundColor: '#f5f5dc',
    '& .MuiOutlinedInput-root': {
      borderRadius: '24px',
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: '#8B4513',
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#000000',
    },
    '& input:-webkit-autofill': {
      boxShadow: '0 0 0px 1000px #f5f5dc inset',
      WebkitTextFillColor: '#000000',
    },
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5dc',
        padding: '16px',
      }}
    >
      <img
        src={SingularImage}
        alt="Singular Kiosk"
        style={{
          width: '100%',
          maxWidth: '200px',
          marginBottom: '16px',
          display: 'block',
          marginLeft: 'auto',
          marginRight: 'auto',
          borderRadius: '8px',
        }}
      />

      <Box
        sx={{
          width: '100%',
          maxWidth: 400,
          textAlign: 'center',
          backgroundColor: '#f5f5dc',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)',
        }}
      >
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
            {error.toLowerCase().includes('inactive') && (
              <Box sx={{ mt: 1 }}>
                <Link href="mailto:support@example.com" sx={{ color: '#8B4513' }}>
                  Contact Support
                </Link>
              </Box>
            )}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }} autoComplete="off">
          <TextField
            name="email"
            label="Email"
            variant="outlined"
            fullWidth
            value={formData.email}
            onChange={handleChange}
            required
            type="email"
            autoComplete="email"
            sx={textFieldStyles}
          />

          <TextField
            name="password"
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            value={formData.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
            sx={textFieldStyles}
          />

          <Button
            variant="contained"
            fullWidth
            type="submit"
            disabled={isLoading}
            sx={{
              height: '48px',
              borderRadius: '24px',
              backgroundColor: '#8B4513',
              '&:hover': {
                backgroundColor: '#6A2E0F',
              },
              mt: 1,
            }}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Login'}
          </Button>

          <Typography variant="body2" align="center" sx={{ mt: 2, color: '#000000' }}>
            Don't have an account?{' '}
            <Link
              component="button"
              type="button"
              onClick={toggleAuthMode}
              sx={{
                textDecoration: 'none',
                color: '#8B4513',
                cursor: 'pointer',
              }}
            >
              Register here
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;