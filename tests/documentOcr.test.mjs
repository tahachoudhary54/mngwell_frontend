import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  DOCUMENT_TYPES,
  DOC_TYPE_FIELDS,
  calculateAgeFromDob,
  runDocumentOcr,
} from '../src/lib/documentOcr.js';

function textFile(name, text) {
  return {
    name,
    type: 'text/plain',
    slice: () => ({ text: async () => text }),
  };
}

describe('OCR config and age helper', () => {
  test('lists all supported document types with field definitions', () => {
    assert.deepEqual(DOCUMENT_TYPES, [
      'Aadhaar Card',
      'Passport',
      'Driving Licence',
      'Insurance',
      'Warranty',
      'Vehicle Record',
      'Other',
    ]);
    for (const type of DOCUMENT_TYPES) {
      assert.ok(Array.isArray(DOC_TYPE_FIELDS[type]), `missing fields for ${type}`);
    }
  });

  test('calculateAgeFromDob returns age for valid dates and null otherwise', () => {
    const tenYearsAgo = new Date();
    tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);
    const iso = tenYearsAgo.toISOString().slice(0, 10);
    assert.ok(calculateAgeFromDob(iso) >= 9 && calculateAgeFromDob(iso) <= 10);
    assert.equal(calculateAgeFromDob('not-a-date'), null);
    assert.equal(calculateAgeFromDob('2999-01-01'), null);
    assert.equal(calculateAgeFromDob(''), null);
  });
});

describe('runDocumentOcr text extraction', () => {
  test('detects Aadhaar and extracts name, DOB, address and number', async () => {
    const raw = [
      'Government of India',
      'Name: Asha Rao',
      'DOB: 01/02/1990',
      'Address: 12 MG Road, Bengaluru 560001',
      '1234 5678 9012',
    ].join('\n');
    const result = await runDocumentOcr(textFile('aadhaar-scan.txt', raw));
    assert.equal(result.docType, 'Aadhaar Card');
    assert.equal(result.title, 'aadhaar scan');
    assert.equal(result.fields.fullName, 'Asha Rao');
    assert.equal(result.fields.dateOfBirth, '1990-02-01');
    assert.equal(result.fields.documentNumber, '1234 5678 9012');
    assert.match(result.fields.address, /MG Road/);
    assert.ok(typeof result.fields.age === 'number' || result.fields.age === null);
  });

  test('detects Passport, extracts number and expiry date', async () => {
    const raw = [
      'Republic of India',
      'Name: Aarav Sharma',
      'Passport No: Z4819204',
      'Date of Expiry: 12/05/2034',
    ].join('\n');
    const result = await runDocumentOcr(textFile('passport-scan.txt', raw));
    assert.equal(result.docType, 'Passport');
    assert.equal(result.fields.fullName, 'Aarav Sharma');
    assert.equal(result.fields.documentNumber, 'Z4819204');
    assert.equal(result.fields.expiryDate, '2034-05-12');
  });

  test('detects Driving Licence and extracts vehicle number', async () => {
    const raw = [
      'Driving Licence',
      'Name: Aarav Sharma',
      'Licence No: KA0120180049210',
      'Valid Till: 12/05/2034',
      'Vehicle: KA-01-MJ-4410',
    ].join('\n');
    const result = await runDocumentOcr(textFile('driving-licence.txt', raw));
    assert.equal(result.docType, 'Driving Licence');
    assert.equal(result.fields.documentNumber, 'KA0120180049210');
    assert.equal(result.fields.expiryDate, '2034-05-12');
    assert.equal(result.fields.vehicleNumber, 'KA-01-MJ-4410');
  });

  test('returns an empty doc type and fields for unrelated text', async () => {
    const result = await runDocumentOcr(textFile('random-notes.txt', 'Call the plumber tomorrow.'));
    assert.equal(result.docType, '');
    assert.equal(result.fields.fullName, '');
    assert.equal(result.fields.expiryDate, '');
    assert.equal(result.fields.documentNumber, '');
  });
});
