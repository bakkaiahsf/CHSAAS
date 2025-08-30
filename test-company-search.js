#!/usr/bin/env node

/**
 * Comprehensive Company Search Implementation Test
 * Tests all API endpoints and functionality
 */

const BASE_URL = 'http://localhost:3000';

// Mock session for testing (in production, authentication would be required)
const TEST_QUERIES = [
  'Tesco',
  'British Airways',
  'Vodafone',
  '00445790', // Tesco PLC company number
];

async function testEndpoint(endpoint, method = 'GET', body = null, description = '') {
  try {
    console.log(`\n🧪 Testing: ${description || endpoint}`);
    
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        // In production, this would include proper authentication headers
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ SUCCESS (${response.status})`);
      if (endpoint.includes('/search?q=')) {
        console.log(`   📊 Found ${data.results?.length || 0} companies`);
        if (data.results?.length > 0) {
          console.log(`   🏢 First result: ${data.results[0].title} (#${data.results[0].company_number})`);
        }
      } else if (endpoint.includes('/analyze')) {
        console.log(`   🧠 AI Analysis complete`);
        console.log(`   📈 Insights: ${data.insights?.length || 0}`);
        console.log(`   ⚠️  Risk factors: ${data.riskFactors?.length || 0}`);
      }
      return { success: true, data };
    } else {
      console.log(`❌ FAILED (${response.status}): ${data.error}`);
      return { success: false, error: data.error, status: response.status };
    }
  } catch (error) {
    console.log(`💥 ERROR: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function runComprehensiveTest() {
  console.log('🚀 Starting Company Search Implementation Test');
  console.log('=' .repeat(60));

  const results = {
    passed: 0,
    failed: 0,
    details: []
  };

  // Test 1: Basic Search Functionality
  console.log('\n📋 TEST SUITE 1: Basic Search Functionality');
  console.log('-'.repeat(50));

  for (const query of TEST_QUERIES) {
    const result = await testEndpoint(
      `/api/search?q=${encodeURIComponent(query)}`,
      'GET',
      null,
      `Search for "${query}"`
    );
    
    if (result.success) {
      results.passed++;
      results.details.push(`✅ Search "${query}": Found ${result.data.results?.length || 0} companies`);
    } else {
      results.failed++;
      results.details.push(`❌ Search "${query}": ${result.error}`);
    }
  }

  // Test 2: AI Analysis Functionality
  console.log('\n📋 TEST SUITE 2: AI Analysis Functionality');
  console.log('-'.repeat(50));

  const mockCompanyData = {
    company_number: "00445790",
    title: "TESCO PLC",
    company_status: "active",
    company_type: "public-limited-company",
    date_of_creation: "1947-11-27",
    address: {
      address_line_1: "TESCO HOUSE SHIRE PARK",
      locality: "WELWYN GARDEN CITY",
      postal_code: "AL7 1GA"
    }
  };

  const aiResult = await testEndpoint(
    '/api/search/analyze',
    'POST',
    { companyData: mockCompanyData },
    'AI Analysis for Tesco PLC'
  );

  if (aiResult.success) {
    results.passed++;
    results.details.push(`✅ AI Analysis: Generated insights successfully`);
  } else {
    results.failed++;
    results.details.push(`❌ AI Analysis: ${aiResult.error}`);
  }

  // Test 3: Search History (requires authentication - would fail in current setup)
  console.log('\n📋 TEST SUITE 3: Search History Functionality');
  console.log('-'.repeat(50));

  const historyResult = await testEndpoint(
    '/api/search/history',
    'GET',
    null,
    'Retrieve search history'
  );

  if (historyResult.status === 401) {
    console.log('✅ Authentication properly enforced (401 expected without session)');
    results.passed++;
    results.details.push(`✅ Search History: Authentication enforced correctly`);
  } else if (historyResult.success) {
    results.passed++;
    results.details.push(`✅ Search History: Retrieved ${historyResult.data.history?.length || 0} records`);
  } else {
    results.failed++;
    results.details.push(`❌ Search History: ${historyResult.error}`);
  }

  // Test 4: Edge Cases and Error Handling
  console.log('\n📋 TEST SUITE 4: Error Handling');
  console.log('-'.repeat(50));

  const errorTests = [
    {
      endpoint: '/api/search',
      description: 'Search without query parameter',
      expectedStatus: 400
    },
    {
      endpoint: '/api/search?q=',
      description: 'Search with empty query',
      expectedStatus: 400
    },
    {
      endpoint: '/api/search/analyze',
      method: 'POST',
      body: {},
      description: 'AI Analysis without company data',
      expectedStatus: 400
    }
  ];

  for (const test of errorTests) {
    const result = await testEndpoint(
      test.endpoint,
      test.method || 'GET',
      test.body || null,
      test.description
    );

    if (!result.success && result.status === test.expectedStatus) {
      results.passed++;
      results.details.push(`✅ Error Handling: ${test.description} - correctly returned ${test.expectedStatus}`);
    } else {
      results.failed++;
      results.details.push(`❌ Error Handling: ${test.description} - expected ${test.expectedStatus}, got ${result.status || 'success'}`);
    }
  }

  // Final Results
  console.log('\n📊 TEST RESULTS SUMMARY');
  console.log('=' .repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);

  console.log('\n📋 DETAILED RESULTS:');
  results.details.forEach(detail => console.log(`   ${detail}`));

  console.log('\n🎯 IMPLEMENTATION STATUS:');
  if (results.failed === 0) {
    console.log('✅ All tests passed! Company Search implementation is fully functional.');
  } else if (results.passed > results.failed) {
    console.log('⚠️  Most functionality working. Some issues need attention.');
  } else {
    console.log('❌ Significant issues detected. Implementation needs fixes.');
  }

  console.log('\n💡 NOTES:');
  console.log('   • Authentication tests expect 401 status without valid session');
  console.log('   • Companies House API requires valid API key in environment');
  console.log('   • OpenAI integration requires valid API key for AI analysis');
  console.log('   • Database must be properly migrated for full functionality');
  
  return results;
}

// Export for use in other scripts or run directly
if (require.main === module) {
  runComprehensiveTest().catch(console.error);
}

module.exports = { runComprehensiveTest, testEndpoint };