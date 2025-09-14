import React from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Collapse,
  Divider
} from '@mui/material';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { AnalysisData } from '../pages/History';

interface AnalysisDisplayProps {
  analysis: AnalysisData;
}

// Helper to capitalize the first letter
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Convert sentiment to a Material UI color
const getSentimentColor = (
  sentiment: 'positive' | 'neutral' | 'negative'
): 'success' | 'warning' | 'error' => {
  switch (sentiment) {
    case 'positive':
      return 'success';
    case 'neutral':
      return 'warning';
    default:
      return 'error';
  }
};

// Convert recommendation to a Material UI color
const getRecommendationColor = (
  recommendation: 'buy' | 'do not buy' | 'consider'
): 'success' | 'error' | 'warning' => {
  switch (recommendation) {
    case 'buy':
      return 'success';
    case 'do not buy':
      return 'error';
    default:
      return 'warning';
  }
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis }) => {
  const [showPros, setShowPros] = React.useState(false);
  const [showCons, setShowCons] = React.useState(false);

  const sentimentColor = getSentimentColor(analysis.overallSentiment);
  const recommendationColor = getRecommendationColor(analysis.recommendation);

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        // Subtle shadow for a polished look
        boxShadow: (theme) =>
          theme.palette.mode === 'dark'
            ? '0 2px 5px rgba(0,0,0,0.4)'
            : '0 2px 5px rgba(0,0,0,0.1)',
        backgroundColor: (theme) => theme.palette.background.paper,
      }}
    >
      {/* Product Name */}
      <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
        {analysis.product}
      </Typography>

      {/* Brief Summary */}
      <Typography variant="body1" sx={{ mb: 2 }}>
        {analysis.analysisSummary}
      </Typography>

      {/* Sentiment & Recommendation Chips */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <Chip
          label={`Overall Sentiment: ${capitalize(analysis.overallSentiment)}`}
          color={sentimentColor}
          variant="outlined"
          sx={{ fontWeight: 500 }}
        />
        <Chip
          label={`Recommendation: ${capitalize(analysis.recommendation)}`}
          color={recommendationColor}
          variant="outlined"
          sx={{ fontWeight: 500 }}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Pros Toggle */}
      <Box sx={{ mb: 2 }}>
        <Box
          onClick={() => setShowPros((prev) => !prev)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <Typography variant="subtitle1" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Pros
          </Typography>
          <IconButton size="small" edge="end">
            {showPros ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
        <Collapse in={showPros}>
          <Box component="ul" sx={{ pl: 3, mt: 1, mb: 0 }}>
            {analysis.pros.length > 0 ? (
              analysis.pros.map((item, idx) => (
                <Typography
                  component="li"
                  variant="body2"
                  key={idx}
                  sx={{ mb: 0.5 }}
                >
                  {item}
                </Typography>
              ))
            ) : (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No pros listed.
              </Typography>
            )}
          </Box>
        </Collapse>
      </Box>

      {/* Cons Toggle */}
      <Box>
        <Box
          onClick={() => setShowCons((prev) => !prev)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <Typography variant="subtitle1" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Cons
          </Typography>
          <IconButton size="small" edge="end">
            {showCons ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
        <Collapse in={showCons}>
          <Box component="ul" sx={{ pl: 3, mt: 1, mb: 0 }}>
            {analysis.cons.length > 0 ? (
              analysis.cons.map((item, idx) => (
                <Typography
                  component="li"
                  variant="body2"
                  key={idx}
                  sx={{ mb: 0.5 }}
                >
                  {item}
                </Typography>
              ))
            ) : (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No cons listed.
              </Typography>
            )}
          </Box>
        </Collapse>
      </Box>
    </Box>
  );
};

export default AnalysisDisplay;
