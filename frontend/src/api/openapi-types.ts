import type { operations } from "./generated/openapi";

type JsonBody<T> = T extends { content: { "application/json": infer Body } } ? Body : never;
type Responses<Operation extends keyof operations> = operations[Operation]["responses"];

export type ApiResponseBody<
  Operation extends keyof operations,
  Status extends keyof Responses<Operation>,
> = JsonBody<Responses<Operation>[Status]>;

export type ApiRequestBody<Operation extends keyof operations> = operations[Operation] extends {
  requestBody: { content: { "application/json": infer Body } };
}
  ? Body
  : never;
