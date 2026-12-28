import { plainToInstance } from 'class-transformer';
import { IsIn, IsInt, Max, Min, validateSync } from 'class-validator';

const nodeEnvironments = ['development', 'test', 'production'] as const;

export type NodeEnvironment = (typeof nodeEnvironments)[number];

export class Environment {
  @IsIn(nodeEnvironments)
  NODE_ENV: NodeEnvironment = 'development';

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): Environment {
  const environment = plainToInstance(Environment, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(environment);

  if (errors.length > 0) {
    // Only names and rules: a value can be a secret.
    const problems = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}),
    );
    throw new Error(`Invalid configuration: ${problems.join('; ')}`);
  }

  return environment;
}
