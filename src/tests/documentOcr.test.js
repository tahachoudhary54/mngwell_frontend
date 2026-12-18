import test from "node:test";
import assert from "node:assert/strict";
import {
  DOC_TYPE_FIELDS,
  extractFieldsFromText,
  extractMobileNumberFromText,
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

test("mobileNumber extraction supports aliases, +91/spaces/Hindi, ignores Aadhaar/PAN/IDs, and is included in DOC_TYPE_FIELDS", () => {
  for (const type of Object.keys(DOC_TYPE_FIELDS)) {
    assert.ok(DOC_TYPE_FIELDS[type].includes("mobileNumber"), `${type} missing mobileNumber`);
  }

  assert.equal(
    extractFieldsFromText("Name: Aarav Sharma\nMobile No: 9876543210", "Other").mobileNumber,
    "+91 9876543210"
  );
  assert.equal(
    extractFieldsFromText("Phone Number: +91 9876543210", "Other").mobileNumber,
    "+91 9876543210"
  );
  assert.equal(
    extractFieldsFromText("Contact No: 98765 43210", "Other").mobileNumber,
    "+91 9876543210"
  );
  assert.equal(
    extractFieldsFromText("मोबाइल नंबर: 9876543210", "Aadhaar Card").mobileNumber,
    "+91 9876543210"
  );
  assert.equal(
    extractMobileNumberFromText("मोबाईल नंबर: +91-98765-43210"),
    "+91 9876543210"
  );
  assert.equal(
    extractMobileNumberFromText("Telephone Number: 91 9876543210"),
    "+91 9876543210"
  );
  assert.equal(
    extractMobileNumberFromText("Phone / Mobile: 98765-43210"),
    "+91 9876543210"
  );
  assert.equal(
    extractMobileNumberFromText("Mob No. 9876543210"),
    "+91 9876543210"
  );

  // Case 5 & 7: Aadhaar / PAN / bare ID numbers must NOT become mobileNumber
  assert.equal(
    extractFieldsFromText("Government of India\nAadhaar No: 9876 5432 1098\nDOB: 01/01/1995", "Aadhaar Card").mobileNumber,
    ""
  );
  assert.equal(
    extractFieldsFromText("Income Tax Department\nABCDE1234F\nReference: 9876543210", "Other").mobileNumber,
    ""
  );
  assert.equal(
    extractFieldsFromText("Name: Priya Nair\nAddress: MG Road, Kochi", "Other").mobileNumber,
    ""
  );

  // Case 6: Multiple numeric identifiers + Mobile No extracts each distinctly
  const multi = extractFieldsFromText(
    [
      "Name: Rohan Verma",
      "Aadhaar No: 4321 8765 0987",
      "DOB: 14/08/1992",
      "Mobile No: 9876543210",
    ].join("\n"),
    "Aadhaar Card"
  );
  assert.equal(multi.documentNumber, "4321 8765 0987");
  assert.equal(multi.mobileNumber, "+91 9876543210");
});
