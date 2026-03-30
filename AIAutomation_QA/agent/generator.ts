import fs from "fs";

export function saveTest(testKey: string, code: string) {
  fs.writeFileSync(`tests/${testKey}.spec.ts`, code);
}