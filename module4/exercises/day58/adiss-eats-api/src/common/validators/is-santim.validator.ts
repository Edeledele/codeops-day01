import {
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';

export function IsSantim(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isSantim',
      target: object.constructor,
      propertyName,
      options: {
        message:
          'Amount must be a non-negative whole number in santim (e.g. 45000 for 450.00 ETB).',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown): boolean {
          return (
            typeof value === 'number' &&
            Number.isInteger(value) &&
            value >= 0
          );
        },
      },
    });
  };
}
