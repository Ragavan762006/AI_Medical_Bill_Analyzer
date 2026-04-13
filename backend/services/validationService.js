const fuzz = require("fuzzball");
const medicalPrices = require("../data/medicalPrices.json");

const validatePrices = (items) => {
  return items.map((item) => {
    let flag = false;
    let expectedRange = null;
    let message = "";

    // Search for the item category in mock data
    const categoryKey = item.category.toLowerCase().replace(/ /g, "_");
    const categoryData = medicalPrices[categoryKey] || medicalPrices.lab_tests; // Fallback to lab tests for search

    // Fuzzy matching to find the best match in the sub-category
    const options = Object.keys(categoryData);
    const match = fuzz.extract(item.name, options, { scrub: true, limit: 1 })[0];

    if (match && match[1] > 70) {
      const matchKey = match[0];
      const range = categoryData[matchKey];
      expectedRange = range;

      if (item.unit_price > range.max) {
        flag = true;
        message = `This price looks high. Standard range for '${matchKey}' in India is ₹${range.min} - ₹${range.max}.`;
      } else if (item.unit_price < range.min) {
        message = `This price is lower than average. Check if it's a subsidized service.`;
      }
    } else {
      message = "No standard price benchmark found for this item.";
    }

    return {
      ...item,
      flagged: flag,
      expectedRange,
      validationMessage: message,
    };
  });
};

const detectDuplicates = (items) => {
  const flaggedItems = [...items];
  for (let i = 0; i < flaggedItems.length; i++) {
    for (let j = i + 1; j < flaggedItems.length; j++) {
      const score = fuzz.token_set_ratio(flaggedItems[i].name, flaggedItems[j].name);
      if (score > 85 && flaggedItems[i].unit_price === flaggedItems[j].unit_price) {
        flaggedItems[i].isDuplicate = true;
        flaggedItems[j].isDuplicate = true;
        flaggedItems[i].duplicateWarning = "Potential duplicate charge detected.";
        flaggedItems[j].duplicateWarning = "Potential duplicate charge detected.";
      }
    }
  }
  return flaggedItems;
};

module.exports = { validatePrices, detectDuplicates };
