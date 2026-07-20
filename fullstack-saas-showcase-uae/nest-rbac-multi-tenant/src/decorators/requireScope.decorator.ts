import {
  PUBLIC_ROUTE_KEY,
  REQUIRE_SCOPE_KEY,
  ScopeRequirement,
} from '../domain/member.types';

/** Metadata decorator — attach scope/role requirements to route handlers. */
export const RequireScope = (requirement: ScopeRequirement): MethodDecorator => {
  return (_target, _propertyKey, descriptor) => {
    Reflect.defineMetadata(REQUIRE_SCOPE_KEY, requirement, descriptor.value as object);
    return descriptor;
  };
};

export { REQUIRE_SCOPE_KEY, PUBLIC_ROUTE_KEY };

export const PublicRoute = (): MethodDecorator => {
  return (_target, _propertyKey, descriptor) => {
    Reflect.defineMetadata(PUBLIC_ROUTE_KEY, true, descriptor.value as object);
    return descriptor;
  };
};

export const getScopeRequirement = (
  handler: object,
): ScopeRequirement | undefined => {
  return Reflect.getMetadata(REQUIRE_SCOPE_KEY, handler) as ScopeRequirement | undefined;
};

export const isPublicRoute = (handler: object): boolean => {
  return Reflect.getMetadata(PUBLIC_ROUTE_KEY, handler) === true;
};
