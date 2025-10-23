import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import './CheckOutPage.css';

const CheckOutPage: React.FC = () => {
  return (
    <Container maxWidth="lg" className="checkout-container">
      <Box className="checkout-content">
        <Typography variant="h4" component="h1" className="checkout-title">
          Check Out Page
        </Typography>
        <Typography variant="body1" className="checkout-subtitle">
          Trang check-out sẽ được phát triển trong tương lai
        </Typography>
      </Box>
    </Container>
  );
};

export default CheckOutPage;
