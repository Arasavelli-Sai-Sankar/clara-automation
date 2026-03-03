const fs = require("fs");
const path = require("path");

const extractDemo = require("./scripts/extractDemo");
const generateAgent = require("./scripts/generateAgent");

const DEMO_FOLDER = "./data/demo";
const OUTPUT_FOLDER = "./outputs/accounts";

/**
 * Process a single demo transcript
 */
function processDemo(filePath) {
  try {
    const transcript = fs.readFileSync(filePath, "utf-8");

    const accountName = path.basename(filePath, ".txt");

    console.log(`\nProcessing DEMO for: ${accountName}`);

    const memo = extractDemo(transcript, accountName);
    const agent = generateAgent(memo);

    const accountFolder = path.join(
      OUTPUT_FOLDER,
      memo.account_id,
      "v1"
    );

    // Idempotency: Skip if v1 already exists
    if (fs.existsSync(accountFolder)) {
      console.log(`v1 already exists for ${accountName}. Skipping...`);
      return;
    }

    fs.mkdirSync(accountFolder, { recursive: true });

    fs.writeFileSync(
      path.join(accountFolder, "memo.json"),
      JSON.stringify(memo, null, 2)
    );

    fs.writeFileSync(
      path.join(accountFolder, "agent.json"),
      JSON.stringify(agent, null, 2)
    );

    console.log(`✅ v1 created successfully for ${accountName}`);
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
  }
}

/**
 * Batch process all demo transcripts
 */
function runDemoBatch() {
  if (!fs.existsSync(DEMO_FOLDER)) {
    console.error("Demo folder not found.");
    return;
  }

  const files = fs.readdirSync(DEMO_FOLDER);

  if (files.length === 0) {
    console.log("No demo files found.");
    return;
  }

  files.forEach((file) => {
    if (file.endsWith(".txt")) {
      processDemo(path.join(DEMO_FOLDER, file));
    }
  });
}

runDemoBatch();