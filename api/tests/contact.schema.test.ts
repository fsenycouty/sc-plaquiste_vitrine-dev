/**
 * Tests du schéma Zod du formulaire de contact : validation du numéro de téléphone.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { contactSchema } from '../src/schemas/contact.schema.js';

const baseRequest = {
  fullName: 'Jean Dupont',
  email: 'jean.dupont@example.com',
  service: 'Isolation',
  message: 'Bonjour, je souhaite isoler les combles de ma maison.',
};

/** Valide une demande avec le numéro donné. */
function parsePhone(phone: string) {
  return contactSchema.safeParse({ ...baseRequest, phone });
}

describe('Numéro de téléphone', () => {
  const valid: [string, string][] = [
    ['06 12 34 56 78', '06 12 34 56 78'],
    ['0612345678', '06 12 34 56 78'],
    ['06.12.34.56.78', '06 12 34 56 78'],
    ['06-12-34-56-78', '06 12 34 56 78'],
    ['  07 98 76 54 32  ', '07 98 76 54 32'],
    ['05 59 12 34 56', '05 59 12 34 56'],
    ['+33 6 12 34 56 78', '06 12 34 56 78'],
    ['+33612345678', '06 12 34 56 78'],
    ['+33 (0)6 12 34 56 78', '06 12 34 56 78'],
    ['0033 6 12 34 56 78', '06 12 34 56 78'],
  ];

  for (const [input, expected] of valid) {
    it(`accepte « ${input} » et le présente « ${expected} »`, () => {
      const result = parsePhone(input);
      assert.ok(result.success, JSON.stringify(!result.success && result.error.issues));
      assert.equal(result.data.phone, expected);
    });
  }

  const invalid = [
    '',
    'abc',
    '12345',
    '06 12 34 56 7',
    '06 12 34 56 789',
    '00 12 34 56 78',
    '612345678',
    '33612345678',
    '+33 0',
    '+44 7911 123456',
    '+1 202 555 0123',
    '06 12 34 56 7a',
  ];

  for (const input of invalid) {
    it(`refuse « ${input} »`, () => {
      const result = parsePhone(input);
      assert.equal(result.success, false);
    });
  }

  it('donne un message clair en français', () => {
    const result = parsePhone('12345');
    assert.equal(result.success, false);
    assert.match(result.error!.issues[0].message, /numéro français/);
  });
});
