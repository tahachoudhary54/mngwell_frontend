import test from "node:test";
import assert from "node:assert/strict";
import {
  extractFieldsFromText,
  separateCareOfFromAddress,
} from "../lib/documentOcr.js";

test("C/O relationship person is separate from holder name and postal address", () => {
  const fields = extractFieldsFromText(
    [
      "Government of India",
      "SAYED MOHD UZER MOHD YUSUF",
      "C/O: Sayed Mohd Yousuf, 302/4 Sultanabad, Hyderabad",
      "DOB: 01/02/1990",
      "500001",
    ].join("\n"),
    "Aadhaar Card"
  );

  assert.equal(fields.fullName, "SAYED MOHD UZER MOHD YUSUF");
  assert.equal(fields.careOf, "Sayed Mohd Yousuf");
  assert.doesNotMatch(fields.address, /C\/O/i);
  assert.match(fields.address, /302\/4 Sultanabad/);
});

test("documents without C/O retain their normal holder and address extraction", () => {
  const fields = extractFieldsFromText(
    ["Name: Aarav Sharma", "DOB: 12/04/2002", "Address: 42 MG Road, Bengaluru", "560001"].join("\n"),
    "Aadhaar Card"
  );

  assert.equal(fields.fullName, "Aarav Sharma");
  assert.equal(fields.careOf, "");
  assert.match(fields.address, /42 MG Road, Bengaluru/);
  assert.doesNotMatch(fields.address, /C\/O/i);
});

test("C/O variants split legacy addresses without treating ordinary address text as a person", () => {
  for (const prefix of ["CO: Sayed Mohd Yousuf", "Care Of: Sayed Mohd Yousuf", "C.O. Sayed Mohd Yousuf"]) {
    const split = separateCareOfFromAddress(`${prefix}, 302/4 Sultanabad, Hyderabad`);
    assert.equal(split.careOf, "Sayed Mohd Yousuf", prefix);
    assert.equal(split.address, "302/4 Sultanabad, Hyderabad", prefix);
  }

  const oldRecord = separateCareOfFromAddress(
    "C/O: Sayed Mohd Yousuf\n302/4 Sultanabad, Hyderabad"
  );
  assert.equal(oldRecord.careOf, "Sayed Mohd Yousuf");
  assert.equal(oldRecord.address, "302/4 Sultanabad, Hyderabad");

  const editedRecord = separateCareOfFromAddress(
    "C/O: Sayed Mohd Yousuf\n302/4 Sultanabad, Hyderabad",
    "Manually corrected contact"
  );
  assert.equal(editedRecord.careOf, "Manually corrected contact");
  assert.equal(editedRecord.address, "302/4 Sultanabad, Hyderabad");

  const regularAddress = separateCareOfFromAddress("Company Road, Bengaluru");
  assert.equal(regularAddress.careOf, "");
  assert.equal(regularAddress.address, "Company Road, Bengaluru");
});
