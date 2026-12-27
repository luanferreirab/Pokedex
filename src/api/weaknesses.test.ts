import { describe, expect, it } from 'vitest';
import { combineWeaknesses } from './weaknesses';
import type { TypeResponse } from './types';

const resource = (name: string) => ({ name, url: '' });
const type = (double: string[], half: string[] = [], none: string[] = []): TypeResponse => ({ damage_relations: { double_damage_from: double.map(resource), half_damage_from: half.map(resource), no_damage_from: none.map(resource) } });
describe('fraquezas combinadas', () => {
  it('multiplica fatores de dano dos dois tipos', () => expect(combineWeaknesses([type(['fire', 'water']), type(['fire', 'grass'])])).toEqual(['fire', 'water', 'grass']));
  it('remove dano neutro, resistido e imune', () => expect(combineWeaknesses([type(['fire', 'ground'], ['water'], ['normal']), type([], ['fire'])])).toEqual(['ground']));
});
