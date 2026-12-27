import { describe, expect, it } from 'vitest';
import { toKilograms, toMeters } from './format';

describe('conversões da PokéAPI', () => {
  it('converte decímetros para metros', () => expect(toMeters(7)).toBe('0.7 m'));
  it('converte hectogramas para quilogramas', () => expect(toKilograms(69)).toBe('6.9 kg'));
});
