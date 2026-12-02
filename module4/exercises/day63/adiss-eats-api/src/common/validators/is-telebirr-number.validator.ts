import {
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';

const TELEBIRR_REGEX = /^(\+251|0)9\d{8}$/;

export function IsTeleBirrNumber(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isTeleBirrNumber',
      target: object.constructor,
      propertyName,
      options: {
        message:
          'Enter a valid Ethiopian TeleBirr mobile number starting with 09 or +2519 (e.g. 0911223344).',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && TELEBIRR_REGEX.test(value);
        },
      },
    });
  };
}
