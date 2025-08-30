# AI-Powered Company Insights

## Overview
The AI Insights feature provides intelligent analysis of company data retrieved from Companies House API using OpenAI's GPT-4o-mini model.

## Features

### Key Capabilities
- **Smart Analysis**: AI analyzes company data and provides key insights
- **Risk Assessment**: Identifies potential risk factors based on company status and details
- **Compliance Suggestions**: Recommends compliance monitoring actions
- **Group Structure Detection**: Suggests group view when subsidiaries are detected
- **Guardrails**: Analysis is strictly based only on provided Companies House data

### Usage
1. Search for a company in the search interface
2. Select a company from search results
3. Click "Analyze Company" in the AI Insights section
4. View intelligent analysis including:
   - Key insights about the company
   - Risk factors to consider
   - Actionable suggestions
   - Compliance recommendations

### Example Analysis
For active companies, the AI provides:
- Company status and type analysis
- Incorporation history insights
- Compliance monitoring suggestions
- Risk factor identification

For dissolved companies:
- Dissolution status warnings
- Historical context analysis
- Due diligence recommendations

## Implementation Details

### API Endpoint
- **POST** `/api/search/analyze`
- Accepts company data from Companies House
- Returns structured AI analysis

### Components
- `AIInsights` - Main component for displaying AI analysis
- Integrated into search results interface
- Loading states and error handling included

### Guardrails
- Analysis based ONLY on Companies House data
- No external knowledge or assumptions
- Clear disclaimers about data limitations
- Factual analysis without speculation

### Security
- Requires authenticated user session
- Rate limiting considerations
- Error handling for API failures
- Proper data validation

## Configuration
Requires environment variables:
- `OPENAI_API_KEY` - OpenAI API key
- `OPENAI_MODEL` - Model to use (default: gpt-4o-mini)

## Future Enhancements
- Integration with detailed company profiles
- Historical trend analysis
- Bulk company analysis
- Custom risk scoring
- Export analysis results