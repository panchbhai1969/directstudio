#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function readEnvFile(filePath) {
  try {
    const envContent = fs.readFileSync(filePath, 'utf8');
    const envVars = [];
    
    // Parse .env file line by line
    const lines = envContent.split('\n');
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        continue;
      }
      
      // Extract variable name (everything before the first =)
      const equalIndex = trimmedLine.indexOf('=');
      if (equalIndex > 0) {
        const varName = trimmedLine.substring(0, equalIndex).trim();
        envVars.push(varName);
      }
    }
    
    return envVars;
  } catch (error) {
    console.error(`Error reading .env file: ${error.message}`);
    return [];
  }
}

function generateAmplifyYml(envVars) {
  const envCommands = envVars.map(varName => 
    `        - echo "${varName}=$${varName}" >> .env`
  ).join('\n');

  const amplifyContent = `version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
${envCommands}
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*`;

  return amplifyContent;
}

function writeAmplifyYml(content) {
  const amplifyPath = path.join(process.cwd(), 'amplify.yml');
  
  try {
    fs.writeFileSync(amplifyPath, content, 'utf8');
    console.log('Successfully created/updated amplify.yml');
    return true;
  } catch (error) {
    console.error(`Error writing amplify.yml: ${error.message}`);
    return false;
  }
}

function main() {
  const envPath = path.join(process.cwd(), '.env');
  
  // Check if .env exists
  if (!fs.existsSync(envPath)) {
    console.error('.env file not found in the current directory');
    process.exit(1);
  }
  
  console.log('Reading .env file...');
  const envVars = readEnvFile(envPath);
  
  if (envVars.length === 0) {
    console.log('No environment variables found in .env file');
    return;
  }
  
  console.log(`Found ${envVars.length} environment variables:`);
  envVars.forEach(varName => console.log(`  - ${varName}`));
  
  console.log('\nGenerating amplify.yml...');
  const amplifyContent = generateAmplifyYml(envVars);
  
  console.log('\nWriting amplify.yml...');
  const success = writeAmplifyYml(amplifyContent);
  
  if (success) {
    console.log('\n✅ amplify.yml has been generated successfully!');
    console.log('\n⚠️  Remember to add all these environment variables in AWS Amplify Console:');
    console.log('   App Settings → Environment variables');
    envVars.forEach(varName => console.log(`   - ${varName}`));
  } else {
    console.log('\n❌ Failed to generate amplify.yml');
    process.exit(1);
  }
}

// Run the script
main();