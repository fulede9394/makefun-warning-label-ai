// Machine-Written Warning Labels — entry generator.
// Writes a single warning label, in the voice of a smart fridge that
// has been watching its human, to entry.txt inside the output
// directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The label and its limits live in one config object, so the sentence,
// its character cap and the output name are easy to audit together.
const warningLabel = {
  // A smart fridge, testifying against its human: it has the logs,
  // and it is done covering for the 2 a.m. ice cream.
  sentence:
    "WARNING: This fridge has logged you eating ice cream at 2 a.m. four nights straight, and it will not lie to your doctor for you.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 200,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid label is non-blank, within the character cap, and exactly
// one line: no newline characters anywhere in the text.
function validate(text: string): boolean {
  if (countChars(text) < warningLabel.minChars) return false;
  if (countChars(text) > warningLabel.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // Guard: a label that ran over two lines would read as two labels.
  return true;
}

async function buildLabel(): Promise<string> {
  const sentence = warningLabel.sentence;
  if (!validate(sentence)) {
    throw new Error("Entry failed validation: check length and line count");
  }
  return sentence;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildLabel();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, warningLabel.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
