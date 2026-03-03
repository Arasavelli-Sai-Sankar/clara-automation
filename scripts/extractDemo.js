const createBaseMemo = require("./schema");

function extractDemo(transcript, accountName) {

  const accountId = accountName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "_");

  const memo = createBaseMemo(accountId, accountName);

  const text = transcript.toLowerCase();

  /* ------------------------
     BUSINESS HOURS EXTRACTION
  -------------------------*/

  const dayMatch = text.match(
    /(monday.*friday|mon.*fri|monday to friday|mon-fri)/i
  );

  if (dayMatch) {
    memo.business_hours.days = dayMatch[0];
  } else {
    memo.questions_or_unknowns.push("Business days not clearly specified");
  }

  const timeMatch = text.match(
    /(\d{1,2}\s?(?:am|pm))\s?(to|-)\s?(\d{1,2}\s?(?:am|pm))/i
  );

  if (timeMatch) {
    memo.business_hours.start = timeMatch[1];
    memo.business_hours.end = timeMatch[3];
  } else {
    memo.questions_or_unknowns.push("Business hours timing not clearly specified");
  }

  /* ------------------------
     EMERGENCY KEYWORDS
  -------------------------*/

  const emergencyKeywords = [
    "sprinkler",
    "fire",
    "alarm",
    "leak",
    "emergency"
  ];

  emergencyKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      memo.emergency_definition.push(keyword);
    }
  });

  if (memo.emergency_definition.length === 0) {
    memo.questions_or_unknowns.push("Emergency types not clearly mentioned");
  }

  /* ------------------------
     TRANSFER DETECTION
  -------------------------*/

  if (text.includes("transfer")) {
    memo.call_transfer_rules.method = "Live call transfer mentioned";
  } else {
    memo.questions_or_unknowns.push("Transfer process not described");
  }

  /* ------------------------
     SERVICES SUPPORTED
  -------------------------*/

  const serviceKeywords = [
    "electrical",
    "hvac",
    "maintenance",
    "inspection",
    "extinguisher"
  ];

  serviceKeywords.forEach(service => {
    if (text.includes(service)) {
      memo.services_supported.push(service);
    }
  });

  if (memo.services_supported.length === 0) {
    memo.questions_or_unknowns.push("Services supported not clearly specified");
  }

  return memo;
}

module.exports = extractDemo;