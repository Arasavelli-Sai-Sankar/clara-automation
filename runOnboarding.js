const fs = require("fs");
const path = require("path");

const applyOnboarding = require("./scripts/extractOnboarding");
const generateAgent = require("./scripts/generateAgent");

const ONBOARDING_FOLDER = "./data/onboarding";
const OUTPUT_FOLDER = "./outputs/accounts";

/**
 * Process a single onboarding transcript
 */
function processOnboarding(filePath) {
  try {
    const transcript = fs.readFileSync(filePath, "utf-8");

    const accountName = path.basename(filePath, ".txt");

    console.log(`\nProcessing ONBOARDING for: ${accountName}`);

    const accountId = accountName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_");

    const v1Path = path.join(
      OUTPUT_FOLDER,
      accountId,
      "v1",
      "memo.json"
    );

    // Ensure v1 exists
    if (!fs.existsSync(v1Path)) {
      console.log(`❌ v1 not found for ${accountName}. Skipping...`);
      return;
    }

    const oldMemo = JSON.parse(fs.readFileSync(v1Path));

    const { updated, changes } = applyOnboarding(
      oldMemo,
      transcript
    );

    const v2Folder = path.join(
      OUTPUT_FOLDER,
      accountId,
      "v2"
    );

    // Idempotency check
    if (fs.existsSync(v2Folder)) {
      console.log(`v2 already exists for ${accountName}. Skipping...`);
      return;
    }

    fs.mkdirSync(v2Folder, { recursive: true });

    fs.writeFileSync(
      path.join(v2Folder, "memo.json"),
      JSON.stringify(updated, null, 2)
    );

    fs.writeFileSync(
      path.join(v2Folder, "agent.json"),
      JSON.stringify(generateAgent(updated), null, 2)
    );

    fs.writeFileSync(
      path.join(OUTPUT_FOLDER, accountId, "changelog.md"),
      changes.length > 0
        ? changes.join("\n")
        : "No changes detected during onboarding update."
    );

    console.log(`✅ v2 created successfully for ${accountName}`);
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
  }
}

/**
 * Batch process all onboarding transcripts
 */
function runOnboardingBatch() {
  if (!fs.existsSync(ONBOARDING_FOLDER)) {
    console.error("Onboarding folder not found.");
    return;
  }

  const files = fs.readdirSync(ONBOARDING_FOLDER);

  if (files.length === 0) {
    console.log("No onboarding files found.");
    return;
  }

  files.forEach((file) => {
    if (file.endsWith(".txt")) {
      processOnboarding(path.join(ONBOARDING_FOLDER, file));
    }
  });
}

runOnboardingBatch();