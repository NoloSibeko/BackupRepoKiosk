import React, { useState } from 'react';
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Alert, 
  Link, 
  CircularProgress 
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import SingularImage from '../images/SingularSocialSharingImage.png';

const Register = ({ toggleAuthMode }) => {
  // Initialize all fields as empty strings
  const [form, setForm] = useState({
    name: '',
    surname: '',
    email: '',
    contactNumber: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Validation
    if (!form.name || !form.surname || !form.email || !form.contactNumber || !form.password) {
      setError('All fields are required.');
      setIsLoading(false);
      return;
    }

    const emailPattern = /^[a-zA-Z]+@singular\.co\.za$/;
    if (!emailPattern.test(form.email)) {
      setError('Please enter a valid Singular email address');
      setIsLoading(false);
      return;
    }

    const passwordPattern = /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{9,}$/;
    if (!passwordPattern.test(form.password)) {
      setError('Please use a stronger password');
      setIsLoading(false);
      return;
    }

    const phonePattern = /^\d{10}$/;
    if (!phonePattern.test(form.contactNumber)) {
      setError('Contact number must be 10 digits.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await register({
        Name: form.name,
        Surname: form.surname,
        Email: form.email,
        ContactNumber: form.contactNumber,
        Password: form.password,
        AccountStatus: 'Active',
      });

      setSuccess(true);
      // Clear form before redirecting
      setForm({
        name: '',
        surname: '',
        email: '',
        contactNumber: '',
        password: '',
      });
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.toString());
    } finally {
      setIsLoading(false);
    }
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
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">Registration successful! Redirecting...</Alert>}

        <Box 
          component="form" 
          onSubmit={handleSubmit} 
          sx={{ mt: 2 }}
          autoComplete="off" // Disable browser autofill
        >
          <TextField
            name="name"
            label="Name"
            variant="outlined"
            fullWidth
            value={form.name}
            onChange={handleChange}
            required
            autoComplete="new-name" // Prevent autofill
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513',
                },
              },
              backgroundColor: '#f5f5dc',
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#000000',
              },
            }}
          />

          <TextField
            name="surname"
            label="Surname"
            variant="outlined"
            fullWidth
            value={form.surname}
            onChange={handleChange}
            required
            autoComplete="new-surname"
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513',
                },
              },
              backgroundColor: '#f5f5dc',
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#000000',
              },
            }}
          />

          <TextField
            name="email"
            label="Email"
            variant="outlined"
            fullWidth
            value={form.email}
            onChange={handleChange}
            required
            type="email"
            autoComplete="new-email"
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513',
                },
              },
              backgroundColor: '#f5f5dc',
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#000000',
              },
            }}
          />

          <TextField
            name="contactNumber"
            label="Contact Number"
            variant="outlined"
            fullWidth
            value={form.contactNumber}
            onChange={handleChange}
            required
            autoComplete="new-contact"
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513',
                },
              },
              backgroundColor: '#f5f5dc',
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#000000',
              },
            }}
          />

          <TextField
            name="password"
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            value={form.password}
            onChange={handleChange}
            required
            inputProps={{ minLength: 9 }}
            autoComplete="new-password"
            sx={{
              mb: 3,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#8B4513',
                },
              },
              backgroundColor: '#f5f5dc',
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#000000',
              },
            }}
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
            }}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Register'}
          </Button>

          <Typography variant="body2" align="center" sx={{ mt: 2, color: '#000000' }}>
            Already have an account?{' '}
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
              Login here
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Register;