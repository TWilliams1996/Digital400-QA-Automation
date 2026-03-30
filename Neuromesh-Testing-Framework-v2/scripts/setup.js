const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setup() {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🚀 Neuromesh Testing Framework Setup                      ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
  `);

  console.log('\n📝 Let\'s configure your testing environment...\n');

  // Check if .env already exists
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('✅ Keeping existing .env file');
      rl.close();
      return;
    }
  }

  // Collect configuration
  console.log('\n🔧 Azure OpenAI Configuration:');
  const azureApiKey = await question('  API Key: ');
  const azureEndpoint = await question('  Endpoint (e.g., https://your-resource.openai.azure.com/): ');
  const azureDeployment = await question('  Deployment Name (default: gpt-4o-mini): ') || 'gpt-4o-mini';

  console.log('\n🌐 API Endpoints:');
  const baseUrl = await question('  Base URL (default: https://api.yourdomain.com): ') || 'https://api.yourdomain.com';
  const identityUrl = await question('  Identity URL (default: https://identity.yourdomain.com): ') || 'https://identity.yourdomain.com';
  const loggerUrl = await question('  Logger URL (default: https://logger.yourdomain.com): ') || 'https://logger.yourdomain.com';

  console.log('\n👤 Test Credentials:');
  const testUsername = await question('  Test Username: ');
  const testPassword = await question('  Test Password: ');

  console.log('\n⚙️  Additional Configuration:');
  const orgToken = await question('  Organization Token (optional): ') || 'org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC';
  const dashboardPort = await question('  Dashboard Port (default: 3000): ') || '3000';

  // Create .env file
  const envContent = `# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=${azureApiKey}
AZURE_OPENAI_ENDPOINT=${azureEndpoint}
AZURE_OPENAI_API_VERSION=2024-10-01-preview
AZURE_OPENAI_DEPLOYMENT_NAME=${azureDeployment}

# API Endpoints
BASE_URL=${baseUrl}
IDENTITY_BASE_URL=${identityUrl}
API_LOGGER=${loggerUrl}

# Test Configuration
TEST_TIMEOUT=30000
PARALLEL_WORKERS=4
RETRIES=2

# Test Credentials
TEST_USERNAME=${testUsername}
TEST_PASSWORD=${testPassword}

# Dashboard Configuration
DASHBOARD_PORT=${dashboardPort}
ENABLE_DASHBOARD=true

# Organization Token
ORGANIZATION_TOKEN=${orgToken}
`;

  fs.writeFileSync(envPath, envContent);

  console.log('\n✅ Configuration saved to .env');

  // Create necessary directories
  const directories = [
    'test-results',
    'logs',
    'playwright-report',
    'src/schemas',
    'src/types',
    'src/utils'
  ];

  console.log('\n📁 Creating directory structure...');
  directories.forEach(dir => {
    const dirPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`  ✓ Created ${dir}`);
    }
  });

  console.log('\n🎉 Setup complete!\n');
  console.log('Next steps:');
  console.log('  1. Run "npm install" to install dependencies');
  console.log('  2. Run "npx playwright install" to install browsers');
  console.log('  3. Run "npm test" to run your tests');
  console.log('  4. Run "npm run dashboard" to start the dashboard');
  console.log('');

  rl.close();
}

setup().catch(console.error);
