import 'reflect-metadata';
import { validateEnvironment } from './environment.js';

describe('validateEnvironment', () => {
  it('uses defaults when nothing is set', () => {
    expect(validateEnvironment({})).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
    });
  });

  it('converts PORT to a number', () => {
    expect(validateEnvironment({ PORT: '8080' }).PORT).toBe(8080);
  });

  it.each(['abc', '', '0', '65536', '80.5'])(
    'names PORT when its value is "%s"',
    (port) => {
      expect(() => validateEnvironment({ PORT: port })).toThrow(/PORT/);
    },
  );

  it('names NODE_ENV when its value is unknown', () => {
    expect(() => validateEnvironment({ NODE_ENV: 'prod' })).toThrow(/NODE_ENV/);
  });

  it('does not print the invalid value', () => {
    expect(() => validateEnvironment({ PORT: 'sk-secret' })).toThrow(
      expect.objectContaining({
        message: expect.not.stringContaining('sk-secret'),
      }),
    );
  });
});
