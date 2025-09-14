// src/pages/Analyse.tsx
import * as React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  CircularProgress,
  Container,
  CssBaseline,
  TextField,
  Typography,
  Divider,
  Chip,
  List,
  ListItem,
  Paper,
  AccordionSummaryProps,
} from '@mui/material';
import MuiAccordion, {
  AccordionProps as MuiAccordionProps,
} from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import AppTheme from '../theme/AppTheme';
import ColorModeSelect from '../theme/ColorModeSelect';
import ProfileDropdown from '../components/ProfileDropdown';
import { auth, db } from '../firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Link } from 'react-router-dom';

/* ----------------- Styled Components ----------------- */

// Main page container with a radial gradient background
const AnalysisContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100%',
  padding: theme.spacing(3),
  position: 'relative',
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    // Light mode background
    backgroundImage:
      'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 95%), hsl(0, 0%, 98%))',
    backgroundRepeat: 'no-repeat',
    // Dark mode background
    ...theme.applyStyles('dark', {
      backgroundImage:
        'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
    }),
  },
}));

/* ----------------- Custom Accordion Styling ----------------- */
interface AccordionProps extends MuiAccordionProps {
  children: NonNullable<React.ReactNode>;
}

const StyledAccordion = styled((props: AccordionProps) => (
  <MuiAccordion disableGutters elevation={0} square={false} {...props} />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark'
      ? 'rgba(255, 255, 255, 0.04)'
      : 'rgba(0, 0, 0, 0.04)',
  borderRadius: theme.shape.borderRadius,
  marginBottom: theme.spacing(2),
  '&:before': {
    display: 'none',
  },
  '& .MuiAccordionSummary-root': {
    minHeight: 'auto',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: theme.palette.action.hover,
    '&.Mui-expanded': {
      minHeight: 'auto',
    },
    '& .MuiAccordionSummary-content.Mui-expanded': {
      margin: theme.spacing(1, 0),
    },
  },
  '& .MuiAccordionDetails-root': {
    backgroundColor: theme.palette.background.paper,
    borderRadius: theme.shape.borderRadius,
    padding: theme.spacing(2),
  },
}));

const StyledAccordionSummary = styled((props: AccordionSummaryProps) => (
  <MuiAccordionSummary expandIcon={<ExpandMoreIcon />} {...props} />
))(({ theme }) => ({
  padding: theme.spacing(0, 2),
  '& .MuiAccordionSummary-expandIconWrapper': {
    color: theme.palette.text.secondary,
  },
}));

const StyledAccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
}));

/* ----------------- Types & Interfaces ----------------- */
interface AnalysisData {
  product: string;
  analysisSummary: string;
  overallSentiment: 'positive' | 'neutral' | 'negative';
  pros: string[];
  cons: string[];
  recommendation: 'buy' | 'do not buy' | 'consider';
}

const responseSchema = {
  type: 'OBJECT',
  properties: {
    product: { type: 'STRING' },
    analysisSummary: { type: 'STRING' },
    overallSentiment: {
      type: 'STRING',
      enum: ['positive', 'neutral', 'negative'],
    },
    pros: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    cons: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    recommendation: {
      type: 'STRING',
      enum: ['buy', 'do not buy', 'consider'],
    },
  },
  required: [
    'product',
    'analysisSummary',
    'overallSentiment',
    'recommendation',
    'pros',
    'cons',
  ],
};

/* ----------------- AnalysisResults Component ----------------- */
const AnalysisResults: React.FC<{ analysis: AnalysisData }> = ({ analysis }) => {
  const sentimentColor =
    analysis.overallSentiment === 'positive'
      ? 'success'
      : analysis.overallSentiment === 'neutral'
      ? 'warning'
      : 'error';

  const recommendationColor =
    analysis.recommendation === 'buy'
      ? 'success'
      : analysis.recommendation === 'do not buy'
      ? 'error'
      : 'warning';

  return (
    <Box
      sx={{
        mt: 3,
        p: 3,
        borderRadius: 2,
        // Subtle elevation for separation from background
        boxShadow: (theme) =>
          theme.palette.mode === 'dark' ? '0 2px 5px rgba(0,0,0,0.4)' : '0 2px 5px rgba(0,0,0,0.1)',
        backgroundColor: (theme) => theme.palette.background.paper,
      }}
    >
      {/* Product Title & Summary */}
      <Typography variant="h6" sx={{ mb: 1 }}>
        {analysis.product}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {analysis.analysisSummary}
      </Typography>

      {/* Sentiment & Recommendation */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Chip
          label={`Sentiment: ${analysis.overallSentiment}`}
          color={sentimentColor}
          variant="outlined"
        />
        <Chip
          label={`Recommendation: ${analysis.recommendation}`}
          color={recommendationColor}
          variant="outlined"
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Pros */}
      <StyledAccordion>
        <StyledAccordionSummary>
          <Typography variant="subtitle1">Pros</Typography>
        </StyledAccordionSummary>
        <StyledAccordionDetails>
          {analysis.pros.length > 0 ? (
            <List sx={{ mb: 0 }}>
              {analysis.pros.map((item, idx) => (
                <ListItem
                  key={idx}
                  sx={{
                    py: 0.5,
                    px: 0,
                    borderBottom:
                      idx !== analysis.pros.length - 1
                        ? (theme) => `1px solid ${theme.palette.divider}`
                        : 'none',
                  }}
                >
                  <Typography variant="body2">{item}</Typography>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No pros found.
            </Typography>
          )}
        </StyledAccordionDetails>
      </StyledAccordion>

      {/* Cons */}
      <StyledAccordion>
        <StyledAccordionSummary>
          <Typography variant="subtitle1">Cons</Typography>
        </StyledAccordionSummary>
        <StyledAccordionDetails>
          {analysis.cons.length > 0 ? (
            <List sx={{ mb: 0 }}>
              {analysis.cons.map((item, idx) => (
                <ListItem
                  key={idx}
                  sx={{
                    py: 0.5,
                    px: 0,
                    borderBottom:
                      idx !== analysis.cons.length - 1
                        ? (theme) => `1px solid ${theme.palette.divider}`
                        : 'none',
                  }}
                >
                  <Typography variant="body2">{item}</Typography>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No cons found.
            </Typography>
          )}
        </StyledAccordionDetails>
      </StyledAccordion>
    </Box>
  );
};

/* ----------------- Main Page Component ----------------- */
const AnalysePage: React.FC = () => {
  const [inputText, setInputText] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState('');
  const [analysisData, setAnalysisData] = React.useState<AnalysisData | null>(
    null
  );

  const handleAnalyse = async () => {
    if (!inputText) return;
    setResult('');
    setAnalysisData(null);
    setLoading(true);
    try {
      const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
      if (!apiKey) throw new Error('API key is missing');

      // STEP 1: Fetch context data using a search tool
      const searchPayload = {
        contents: [
          {
            parts: [
              {
                text: `Fetch product details, reviews, pros and cons for ${inputText}.`,
              },
            ],
          },
        ],
        tools: [{ google_search: {} }],
      };

      const searchResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(searchPayload),
        }
      );

      if (!searchResponse.ok) {
        throw new Error(`Search API Error: ${searchResponse.statusText}`);
      }

      const searchData = await searchResponse.json();
      const searchCandidate = searchData.candidates && searchData.candidates[0];
      const searchText = searchCandidate?.content?.parts?.[0]?.text || '';

      // STEP 2: Generate structured analysis using the gathered context
      const secondPrompt = `Based on the following information: "${searchText}", provide a structured analysis for ${inputText} in the following JSON format:
{
  "product": "<product name>",
  "analysisSummary": "<brief summary of reviews>",
  "overallSentiment": "<positive|neutral|negative>",
  "pros": ["list", "of", "pros"],
  "cons": ["list", "of", "cons"],
  "recommendation": "<buy|do not buy|consider>"
}
Important: Do not generate speculative pros or cons. Only include pros and cons if they are explicitly provided in the context data. Otherwise, set "pros" and "cons" to empty arrays.`;

      const secondPayload = {
        contents: [
          {
            parts: [{ text: secondPrompt }],
          },
        ],
        generationConfig: {
          response_mime_type: 'application/json',
          response_schema: responseSchema,
        },
      };

      const secondResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(secondPayload),
        }
      );

      if (!secondResponse.ok) {
        throw new Error(`Analysis API Error: ${secondResponse.statusText}`);
      }

      const secondData = await secondResponse.json();
      const candidate = secondData.candidates && secondData.candidates[0];
      const structuredResultText = candidate?.content?.parts?.[0]?.text || '';

      // Try parsing the structured result as JSON
      try {
        const parsed = JSON.parse(structuredResultText);
        setAnalysisData(parsed);

        // Store the search in Firestore
        const uid = auth.currentUser ? auth.currentUser.uid : 'unknown';
        const email = auth.currentUser ? auth.currentUser.email : 'unknown';
        await addDoc(collection(db, 'searches'), {
          uid,
          email,
          query: inputText,
          analysis: parsed,
          timestamp: serverTimestamp(),
        });
      } catch (e) {
        // If JSON parsing fails, display the raw text
        setResult(structuredResultText);
      }
    } catch (error: any) {
      console.error('Error generating AI content:', error);
      setResult('Error generating analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppTheme>
      <CssBaseline enableColorScheme />

      {/* Top Navigation Bar */}
      <AppBar position="static" color="inherit" elevation={0}>
        <Toolbar>
        <Toolbar>
  <Typography variant="h6" sx={{ flexGrow: 1 }}>
    
  </Typography>

  {/* About button */}
  <Button component={Link} to="/about" color="inherit" sx={{ mr: 2 }}>
    About
  </Button>

  <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
    <ProfileDropdown />
    <ColorModeSelect
      sx={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 2000 }}
    />
  </Box>
</Toolbar>

          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            AI Product Analysis
          </Typography>
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
            <ProfileDropdown />
            <ColorModeSelect sx={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 2000 }}/>
          </Box>
        </Toolbar>
      </AppBar>

      <AnalysisContainer
        direction="column"
        justifyContent="flex-start"
        alignItems="center"
      >
        <Container sx={{ position: 'relative', zIndex: 10, mb: 2 }}>
          <Typography
            component="h1"
            variant="h4"
            align="center"
            sx={{ fontSize: 'clamp(2rem, 10vw, 2.15rem)', mb: 3 }}
          >
            Get Insights on Any Product
          </Typography>

          {/* Search Input Section */}
          <Paper sx={{ p: 3, mb: 2 }} elevation={3}>
            <Box
              component="form"
              autoComplete="off"
              sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Enter a product name..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              {loading ? (
                <Button
                  type="button"
                  fullWidth
                  variant="contained"
                  sx={(theme) => ({
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    pointerEvents: 'none',
                    opacity: 1,
                  })}
                >
                  Analyzing...
                </Button>
              ) : (
                <Button
                  type="button"
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={handleAnalyse}
                >
                  Analyze
                </Button>
              )}
            </Box>

            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <CircularProgress />
              </Box>
            )}
          </Paper>

          {/* Display Analysis or Raw Result */}
          {analysisData ? (
            <AnalysisResults analysis={analysisData} />
          ) : result ? (
            <Box
              sx={{
                mt: 3,
                p: 3,
                borderRadius: 2,
                boxShadow: (theme) =>
                  theme.palette.mode === 'dark'
                    ? '0 2px 5px rgba(0,0,0,0.4)'
                    : '0 2px 5px rgba(0,0,0,0.1)',
                backgroundColor: (theme) => theme.palette.background.paper,
              }}
            >
              <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 1 }}>
                Analysis Response:
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {result}
              </Typography>
            </Box>
          ) : null}
        </Container>
      </AnalysisContainer>
    </AppTheme>
  );
};

export default AnalysePage;
