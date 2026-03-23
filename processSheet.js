import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";

const URL = "https://www.fao.org/4/AC854T/AC854T03.htm";

const keys = [
  "isoleucine","leucine","lysine","methionine","cystine",
  "sulfur_amino_acids_total","phenylalanine","tyrosine",
  "aromatic_amino_acids_total","threonine","tryptophan",
  "valine","arginine","histidine","alanine","aspartic_acid",
  "glutamic_acid","glycine","proline","serine",
  "essential_amino_acids_total","total_amino_acids"
];

function cleanNumber(val) {
  if (!val) return null;
  return parseFloat(val.replace(",", "."));
}

async function scrapeFAO() {
  const { data } = await axios.get(URL);
  const $ = cheerio.load(data);

  const rows = [];

  // ✅ Extract ALL table rows as arrays of cells
  $("tr").each((_, tr) => {
    const cells = [];

    $(tr).find("td").each((_, td) => {
      const text = $(td).text().trim();
      if (text) cells.push(text);
    });

    if (cells.length) rows.push(cells);
  });

  const results = [];

  let currentFood = null;
  let aminoValues = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    // 🟢 Detect food name
    if (row.length === 1 && row[0].match(/[A-Za-z].*\(.*\)/)) {
      currentFood = row[0].toLowerCase();
      continue;
    }

    // 🔥 Detect B row (first cell is "B")
    if (row[0] === "B" && currentFood) {
      aminoValues = row
        .slice(1)
        .map(cleanNumber)
        .filter(v => v !== null);

      if (aminoValues.length >= keys.length) {
        const amino_acids = {};

        keys.forEach((key, i) => {
          amino_acids[key] = Number((aminoValues[i] / 100).toFixed(2));
        });

        results.push({
          name: currentFood,
          basis: "per_100g_protein",
          amino_acids_g: amino_acids
        });
      }
    }
  }

  fs.writeFileSync("fao_fixed.json", JSON.stringify(results, null, 2));

  console.log("✅ Extracted:", results.length);
}

scrapeFAO();