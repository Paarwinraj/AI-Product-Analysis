import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  CssBaseline,
  Paper,
  Button,
} from '@mui/material';
import { Link } from 'react-router-dom';
import AppTheme from '../theme/AppTheme';
import ColorModeSelect from '../theme/ColorModeSelect';
import ProfileDropdown from '../components/ProfileDropdown';

const AboutPage: React.FC = () => {
  return (
    <AppTheme>
      <CssBaseline enableColorScheme />
      
      {/* Main AppBar */}
      <AppBar position="static" color="inherit" elevation={0}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            About
          </Typography>

          {/* Centered Home button */}
          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
            <Button
              component={Link}
              to="/"
              color="inherit"
              sx={{
                mt: 1,  // Moves the button slightly down
              }}
            >
              Home
            </Button>
          </Box>

          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
            <ProfileDropdown />
            <ColorModeSelect sx={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 2000 }} />
          </Box>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom>
            About This App
          </Typography>
          
          {/* Introduction about the app */}
          <Typography variant="body1" paragraph>
            This app uses advanced AI technology to provide detailed product insights. 
            We gather real-world reviews, highlight pros and cons, and summarize them into easy-to-understand sentiment analysis and recommendations.
          </Typography>
          
          <Typography variant="body1" paragraph>
            Built with React, Firebase, and Google’s Gemini API, the app helps users make informed purchasing decisions by analyzing a wide range of reviews.
          </Typography>

          {/* How the app works section */}
          <Typography variant="h6" sx={{ mt: 3 }}>
            How It Works:
          </Typography>
          <Typography variant="body1" paragraph>
            We leverage Google’s Gemini AI and real-time web search to understand public sentiment, product strengths, weaknesses, and more. The app analyzes these inputs to give you:
          </Typography>

          {/* Key points on how the app works */}
          <ul>
            <li><strong>Product Sentiment Analysis:</strong> Analyzes the overall sentiment of product reviews to determine whether the general sentiment is positive, neutral, or negative.</li>
            <li><strong>Pros & Cons Identification:</strong> Extracts key benefits and drawbacks mentioned by real users to give a balanced view of the product.</li>
            <li><strong>Recommendation:</strong> Based on the analysis, a recommendation is provided to help you decide whether to buy, consider, or avoid the product.</li>
          </ul>

          <Typography variant="body1" paragraph>
            Our goal is to simplify decision-making by offering clear, concise insights from a wide range of online data sources.
          </Typography>

          {/* Developer Information */}
          <Typography variant="body2" color="text.secondary">
            Version 1.0 — Developed by Paarwin Raj P
          </Typography>
        </Paper>
      </Container>
    </AppTheme>
  );
};

export default AboutPage;
